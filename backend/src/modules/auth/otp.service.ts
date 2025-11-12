import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';
import * as AfricasTalking from 'africastalking';
import { Twilio } from 'twilio';
import * as nodemailer from 'nodemailer';

@Injectable()
export class OtpService {
  private africasTalking: any;
  private twilio: Twilio;
  private emailTransporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    // Initialize Africa's Talking
    const atConfig = this.configService.get('app.otp.africastalking');
    if (atConfig.username && atConfig.apiKey) {
      this.africasTalking = AfricasTalking({
        username: atConfig.username,
        apiKey: atConfig.apiKey,
      });
    }

    // Initialize Twilio
    const twilioConfig = this.configService.get('app.otp.twilio');
    if (twilioConfig.accountSid && twilioConfig.authToken) {
      this.twilio = new Twilio(twilioConfig.accountSid, twilioConfig.authToken);
    }

    // Initialize Email transporter
    const emailConfig = this.configService.get('app.email');
    if (emailConfig.host && emailConfig.user) {
      this.emailTransporter = nodemailer.createTransport({
        host: emailConfig.host,
        port: emailConfig.port,
        secure: emailConfig.port === 465,
        auth: {
          user: emailConfig.user,
          pass: emailConfig.pass,
        },
      });
    }
  }

  async sendOtp(identifier: string, user: User): Promise<void> {
    const otpCode = this.generateOtp();
    const expiresIn = parseInt(
      this.configService.get<string>('OTP_EXPIRES_IN', '300'),
    );
    const otpExpiresAt = new Date(Date.now() + expiresIn * 1000);

    user.otpCode = otpCode;
    user.otpExpiresAt = otpExpiresAt;
    await this.userRepository.save(user);

    const message = `Your Upcycle Africa verification code is: ${otpCode}. Valid for ${Math.floor(expiresIn / 60)} minutes.`;

    if (this.isPhoneNumber(identifier)) {
      await this.sendSmsOtp(identifier, message);
    } else {
      await this.sendEmailOtp(identifier, otpCode);
    }
  }

  private async sendSmsOtp(phoneNumber: string, message: string): Promise<void> {
    try {
      if (this.africasTalking) {
        const sms = this.africasTalking.SMS;
        await sms.send({
          to: [phoneNumber],
          message,
          from: 'UpcycleAfrica',
        });
      } else if (this.twilio) {
        const twilioConfig = this.configService.get('app.otp.twilio');
        await this.twilio.messages.create({
          body: message,
          from: twilioConfig.phoneNumber,
          to: phoneNumber,
        });
      } else {
        console.log(`SMS OTP for ${phoneNumber}: ${message}`);
      }
    } catch (error) {
      console.error('Failed to send SMS OTP:', error);
      throw new Error('Failed to send OTP via SMS');
    }
  }

  private async sendEmailOtp(email: string, otpCode: string): Promise<void> {
    try {
      if (this.emailTransporter) {
        await this.emailTransporter.sendMail({
          from: this.configService.get('app.email.user'),
          to: email,
          subject: 'Upcycle Africa - Verification Code',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2c3e50;">Verification Code</h2>
              <p>Your Upcycle Africa verification code is:</p>
              <div style="background: #f8f9fa; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; color: #2c3e50; border-radius: 5px; margin: 20px 0;">
                ${otpCode}
              </div>
              <p>This code will expire in 5 minutes.</p>
              <p>If you didn't request this code, please ignore this email.</p>
            </div>
          `,
        });
      } else {
        console.log(`Email OTP for ${email}: ${otpCode}`);
      }
    } catch (error) {
      console.error('Failed to send email OTP:', error);
      throw new Error('Failed to send OTP via email');
    }
  }

  private isPhoneNumber(identifier: string): boolean {
    return /^\+?[1-9]\d{1,14}$/.test(identifier.replace(/\s/g, ''));
  }

  generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}

