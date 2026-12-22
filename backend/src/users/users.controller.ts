import {
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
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
