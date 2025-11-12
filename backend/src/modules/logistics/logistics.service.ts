import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Order } from '../../entities/order.entity';
import { v4 as uuidv4 } from 'uuid';

export interface Shipment {
  trackingNumber: string;
  carrier: string;
  estimatedDelivery: Date;
  labelUrl?: string;
}

@Injectable()
export class LogisticsService {
  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  async createShipment(order: Order, carrier: string = 'tship'): Promise<Shipment> {
    switch (carrier.toLowerCase()) {
      case 'tship':
        return this.createTShipShipment(order);
      case 'leta':
        return this.createLetaShipment(order);
      case 'dhl':
        return this.createDHLShipment(order);
      case 'fedex':
        return this.createFedExShipment(order);
      default:
        return this.createTShipShipment(order);
    }
  }

  private async createTShipShipment(order: Order): Promise<Shipment> {
    const config = this.configService.get('app.logistics.tship');
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${config.baseUrl}/shipments`,
          {
            pickup_address: 'Default Address', // order.seller.address,
            delivery_address: order.shippingAddress,
            package_details: {
              weight: 1, // order.totalWeight || 1,
              dimensions: { length: 10, width: 10, height: 10 }, // order.dimensions || { length: 10, width: 10, height: 10 },
            },
            service_type: 'standard',
          },
          {
            headers: {
              'Authorization': `Bearer ${config.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return {
        trackingNumber: response.data.tracking_number,
        carrier: 'T-Ship',
        estimatedDelivery: new Date(response.data.estimated_delivery),
        labelUrl: response.data.label_url,
      };
    } catch (error) {
      console.error('T-Ship API error:', error);
      return this.createMockShipment('T-Ship');
    }
  }

  private async createLetaShipment(order: Order): Promise<Shipment> {
    const config = this.configService.get('app.logistics.leta');
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${config.baseUrl}/deliveries`,
          {
            pickup_location: 'Default Address', // order.seller.address,
            drop_off_location: order.shippingAddress,
            package_size: 'medium',
            delivery_type: 'standard',
          },
          {
            headers: {
              'Authorization': `Bearer ${config.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return {
        trackingNumber: response.data.delivery_id,
        carrier: 'Leta',
        estimatedDelivery: new Date(response.data.estimated_delivery_time),
        labelUrl: response.data.receipt_url,
      };
    } catch (error) {
      console.error('Leta API error:', error);
      return this.createMockShipment('Leta');
    }
  }

  private async createDHLShipment(order: Order): Promise<Shipment> {
    const config = this.configService.get('app.logistics.dhl');
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${config.baseUrl}/shipments`,
          {
            plannedShippingDateAndTime: new Date().toISOString(),
            pickup: {
              isRequested: true,
              pickupDetails: {
                postalAddress: 'Default Address', // order.seller.address,
              },
            },
            productAndServices: [
              {
                productCode: 'P',
                localProductCode: 'P',
              },
            ],
            accounts: [
              {
                typeCode: 'shipper',
                number: config.accountNumber,
              },
            ],
            customerDetails: {
              shipperDetails: {
                postalAddress: 'Default Address', // order.seller.address,
              },
              receiverDetails: {
                postalAddress: order.shippingAddress,
              },
            },
            content: {
              packages: [
                {
                  weight: 1, // order.totalWeight || 1,
                  dimensions: { length: 10, width: 10, height: 10 }, // order.dimensions || { length: 10, width: 10, height: 10 },
                },
              ],
            },
          },
          {
            headers: {
              'DHL-API-Key': config.apiKey,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return {
        trackingNumber: response.data.shipmentTrackingNumber,
        carrier: 'DHL',
        estimatedDelivery: new Date(response.data.estimatedDeliveryDate.date),
        labelUrl: response.data.documents[0]?.imageBase64,
      };
    } catch (error) {
      console.error('DHL API error:', error);
      return this.createMockShipment('DHL');
    }
  }

  private async createFedExShipment(order: Order): Promise<Shipment> {
    const config = this.configService.get('app.logistics.fedex');
    
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${config.baseUrl}/ship/v1/shipments`,
          {
            labelResponseOptions: 'URL_ONLY',
            requestedShipment: {
              shipper: {
                contact: {
                  personName: order.seller.name,
                  phoneNumber: order.seller.phone,
                },
                address: 'Default Address', // order.seller.address,
              },
              recipients: [
                {
                  contact: {
                    personName: order.buyer.name,
                    phoneNumber: order.buyer.phone,
                  },
                  address: order.shippingAddress,
                },
              ],
              serviceType: 'FEDEX_GROUND',
              packagingType: 'YOUR_PACKAGING',
              requestedPackageLineItems: [
                {
                  weight: {
                    units: 'KG',
                    value: 1, // order.totalWeight || 1,
                  },
                  dimensions: { length: 10, width: 10, height: 10 }, // order.dimensions || { length: 10, width: 10, height: 10 },
                },
              ],
            },
          },
          {
            headers: {
              'Authorization': `Bearer ${config.apiKey}`,
              'Content-Type': 'application/json',
            },
          },
        ),
      );

      return {
        trackingNumber: response.data.output.transactionShipments[0].masterTrackingId,
        carrier: 'FedEx',
        estimatedDelivery: new Date(response.data.output.transactionShipments[0].estimatedDeliveryTimestamp),
        labelUrl: response.data.output.transactionShipments[0].pieceResponses[0].packageDocuments[0].url,
      };
    } catch (error) {
      console.error('FedEx API error:', error);
      return this.createMockShipment('FedEx');
    }
  }

  private createMockShipment(carrier: string): Shipment {
    const trackingNumber = `TRK-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);

    return {
      trackingNumber,
      carrier,
      estimatedDelivery,
      labelUrl: `https://mock-api.com/labels/${trackingNumber}`,
    };
  }

  async getTrackingInfo(trackingNumber: string): Promise<any> {
    // TODO: Integrate with logistics API to get real tracking info
    return {
      trackingNumber,
      status: 'in_transit',
      currentLocation: 'Nairobi, Kenya',
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      history: [
        {
          status: 'picked_up',
          location: 'Nairobi, Kenya',
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          status: 'in_transit',
          location: 'Nairobi, Kenya',
          timestamp: new Date(),
        },
      ],
    };
  }

  async calculateShippingRate(
    origin: string,
    destination: string,
    weight: number,
    dimensions: { length: number; width: number; height: number },
  ): Promise<{ carrier: string; rate: number; currency: string; estimatedDays: number }[]> {
    // TODO: Integrate with logistics APIs to calculate real rates
    // For now, return mock rates

    return [
      {
        carrier: 'T-Ship',
        rate: 500,
        currency: 'KES',
        estimatedDays: 5,
      },
      {
        carrier: 'Leta',
        rate: 600,
        currency: 'KES',
        estimatedDays: 4,
      },
      {
        carrier: 'DHL',
        rate: 1500,
        currency: 'KES',
        estimatedDays: 3,
      },
      {
        carrier: 'FedEx',
        rate: 1200,
        currency: 'KES',
        estimatedDays: 3,
      },
    ];
  }

  async generateShippingLabel(order: Order): Promise<string> {
    // TODO: Integrate with logistics API to generate real label
    const trackingNumber = await this.createShipment(order);
    return trackingNumber.labelUrl || '';
  }
}

