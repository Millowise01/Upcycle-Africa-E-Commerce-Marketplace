import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ModeratorService } from './moderator.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../entities/user.entity';

@ApiTags('Moderator')
@Controller('moderator')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MODERATOR)
@ApiBearerAuth()
export class ModeratorController {
  constructor(private readonly moderatorService: ModeratorService) {}

  @Get('analytics')
  @ApiOperation({ summary: 'Get platform analytics' })
  async getAnalytics() {
    return this.moderatorService.getAnalytics();
  }

  @Get('pending-products')
  @ApiOperation({ summary: 'Get pending products' })
  async getPendingProducts() {
    return this.moderatorService.getPendingProducts();
  }

  @Get('pending-sellers')
  @ApiOperation({ summary: 'Get pending sellers' })
  async getPendingSellers() {
    return this.moderatorService.getPendingSellers();
  }

  @Post('sellers/:sellerId/verify')
  @ApiOperation({ summary: 'Verify seller' })
  async verifySeller(@Param('sellerId') sellerId: string) {
    return this.moderatorService.verifySeller(sellerId);
  }

  @Post('sellers/:sellerId/reject')
  @ApiOperation({ summary: 'Reject seller' })
  async rejectSeller(
    @Param('sellerId') sellerId: string,
    @Body() body: { reason: string },
  ) {
    return this.moderatorService.rejectSeller(sellerId, body.reason);
  }

  @Get('disputes')
  @ApiOperation({ summary: 'Get disputes' })
  async getDisputes() {
    return this.moderatorService.getDisputes();
  }

  @Post('disputes/:orderId/resolve')
  @ApiOperation({ summary: 'Resolve dispute' })
  async resolveDispute(
    @Param('orderId') orderId: string,
    @Body() body: { decision: string; notes: string },
  ) {
    return this.moderatorService.resolveDispute(orderId, body);
  }
}

