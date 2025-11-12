import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LogisticsService } from './logistics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Logistics')
@Controller('logistics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  @Get('tracking/:trackingNumber')
  @ApiOperation({ summary: 'Get tracking information' })
  async getTrackingInfo(@Param('trackingNumber') trackingNumber: string) {
    return this.logisticsService.getTrackingInfo(trackingNumber);
  }

  @Post('calculate-rate')
  @ApiOperation({ summary: 'Calculate shipping rate' })
  async calculateRate(@Body() body: {
    origin: string;
    destination: string;
    weight: number;
    dimensions: { length: number; width: number; height: number };
  }) {
    return this.logisticsService.calculateShippingRate(
      body.origin,
      body.destination,
      body.weight,
      body.dimensions,
    );
  }
}

