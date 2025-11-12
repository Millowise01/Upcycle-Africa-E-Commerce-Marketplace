import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Badge } from '../../entities/badge.entity';
import { User } from '../../entities/user.entity';

@Injectable()
export class CommunityService {
  constructor(
    @InjectRepository(Badge)
    private badgeRepository: Repository<Badge>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async awardBadge(userId: string, badgeData: {
    name: string;
    description: string;
    icon?: string;
    metadata?: Record<string, any>;
  }): Promise<Badge> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const badge = this.badgeRepository.create({
      ...badgeData,
      userId,
    });

    return this.badgeRepository.save(badge);
  }

  async getUserBadges(userId: string): Promise<Badge[]> {
    return this.badgeRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async addPoints(userId: string, points: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.points += points;
    return this.userRepository.save(user);
  }

  async getUserProfile(userId: string): Promise<{ user: User; badges: Badge[]; totalPoints: number }> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const badges = await this.badgeRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    return {
      user,
      badges,
      totalPoints: user.points,
    };
  }

  async checkAndAwardBadges(userId: string, action: string): Promise<Badge[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const awardedBadges: Badge[] = [];

    // Check for badge conditions based on actions
    // Example: First purchase badge
    if (action === 'first_purchase' && user.points === 0) {
      const existingBadge = await this.badgeRepository.findOne({
        where: { userId, name: 'First Purchase' },
      });

      if (!existingBadge) {
        const badge = await this.awardBadge(userId, {
          name: 'First Purchase',
          description: 'Made your first purchase',
          icon: '🛒',
        });
        awardedBadges.push(badge);
        await this.addPoints(userId, 10);
      }
    }

    // Example: Eco Warrior badge (10+ purchases)
    if (action === 'purchase') {
      const purchaseCount = user.points / 10; // Assuming 10 points per purchase
      if (purchaseCount >= 10) {
        const existingBadge = await this.badgeRepository.findOne({
          where: { userId, name: 'Eco Warrior' },
        });

        if (!existingBadge) {
          const badge = await this.awardBadge(userId, {
            name: 'Eco Warrior',
            description: 'Made 10+ sustainable purchases',
            icon: '🌱',
          });
          awardedBadges.push(badge);
        }
      }
    }

    return awardedBadges;
  }
}

