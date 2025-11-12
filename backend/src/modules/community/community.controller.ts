import { Controller, Get, Post, Param, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Community')
@Controller('community')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get user community profile' })
  async getProfile(@Request() req) {
    return this.communityService.getUserProfile(req.user.id);
  }

  @Get('badges')
  @ApiOperation({ summary: 'Get user badges' })
  async getBadges(@Request() req) {
    return this.communityService.getUserBadges(req.user.id);
  }

  @Get('badges/:userId')
  @ApiOperation({ summary: 'Get user badges by ID' })
  async getUserBadges(@Param('userId') userId: string) {
    return this.communityService.getUserBadges(userId);
  }

  @Post('award-badge')
  @ApiOperation({ summary: 'Award badge to user' })
  async awardBadge(@Body() body: {
    userId: string;
    name: string;
    description: string;
    icon?: string;
    metadata?: Record<string, any>;
  }) {
    return this.communityService.awardBadge(body.userId, {
      name: body.name,
      description: body.description,
      icon: body.icon,
      metadata: body.metadata,
    });
  }

  @Post('check-badges')
  @ApiOperation({ summary: 'Check and award badges based on action' })
  async checkBadges(@Request() req, @Body() body: { action: string }) {
    return this.communityService.checkAndAwardBadges(req.user.id, body.action);
  }
}

