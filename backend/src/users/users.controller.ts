import {
  Body,
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Patch,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthUser } from '../auth/auth-user.js';
import { CurrentUser } from '../auth/decorators.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toUserDto, UpdateMeDto, UserDto } from './users.dto.js';

@ApiTags('me')
@ApiBearerAuth()
@Controller('me')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiOkResponse({ type: UserDto })
  async me(@CurrentUser() auth: AuthUser): Promise<UserDto> {
    const user = await this.prisma.user.findUnique({ where: { id: auth.id } });
    if (!user) throw new NotFoundException('Account not found.');
    return toUserDto(user);
  }

  /**
   * Deletes the customer's account (Play Store and privacy requirement).
   * Orders are kept for the accounts, so the account is anonymised: the phone
   * number, name and email are removed, the basket is emptied, weekly baskets
   * are cancelled and every session ends. Signing in again with the same
   * number starts a new, empty account.
   */
  @Delete()
  @HttpCode(204)
  @ApiNoContentResponse()
  @ApiConflictResponse({
    description:
      'A payment is in progress or a paid order is not delivered yet.',
  })
  async remove(@CurrentUser() auth: AuthUser): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: auth.id } });
    if (!user) throw new NotFoundException('Account not found.');
    if (user.role !== 'customer') {
      throw new ForbiddenException(
        'Staff accounts are removed by an administrator.',
      );
    }
    const open = await this.prisma.order.count({
      where: {
        userId: user.id,
        status: { notIn: ['completed', 'cancelled'] },
        OR: [
          { paymentStatus: 'pending' },
          {
            paymentStatus: 'paid',
            deliveryStatus: { notIn: ['delivered', 'cancelled'] },
          },
        ],
      },
    });
    if (open > 0) {
      throw new ConflictException(
        'You have a payment in progress or an order on its way. You can delete your account once it has been delivered.',
      );
    }
    await this.prisma.$transaction([
      this.prisma.recurringBasket.updateMany({
        where: { userId: user.id, status: { not: 'cancelled' } },
        data: {
          status: 'cancelled',
          pausedUntil: null,
          cancelledAt: new Date(),
          cancelReason: 'Account deleted',
        },
      }),
      this.prisma.basketItem.deleteMany({ where: { userId: user.id } }),
      this.prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          phone: `deleted:${user.id}`,
          name: null,
          email: null,
          onboardedAt: null,
        },
      }),
    ]);
  }

  /** Updates the profile. Giving a name for the first time completes sign-up. */
  @Patch()
  @ApiOkResponse({ type: UserDto })
  async update(
    @CurrentUser() auth: AuthUser,
    @Body() dto: UpdateMeDto,
  ): Promise<UserDto> {
    const existing = await this.prisma.user.findUnique({
      where: { id: auth.id },
      select: { onboardedAt: true },
    });
    if (!existing) throw new NotFoundException('Account not found.');

    try {
      const user = await this.prisma.user.update({
        where: { id: auth.id },
        data: {
          name: dto.name?.trim(),
          email: dto.email?.trim().toLowerCase(),
          preferredLanguage: dto.preferredLanguage,
          onboardedAt:
            existing.onboardedAt === null && dto.name ? new Date() : undefined,
        },
      });
      return toUserDto(user);
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException(
          'That email is already used by another account.',
        );
      }
      throw e;
    }
  }
}
