import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  NotFoundException,
  Post,
} from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { normalizeRwandaPhone } from '../common/phone.js';
import { AppConfig } from '../config/app-config.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { toUserDto } from '../users/users.dto.js';
import {
  FirebaseSignInDto,
  RefreshDto,
  RequestOtpDto,
  RequestOtpResponseDto,
  SessionDto,
  SignInMethodsDto,
  TokensDto,
  VerifyOtpDto,
} from './auth.dto.js';
import { Public } from './decorators.js';
import { FirebaseTokenVerifier } from './firebase-token.verifier.js';
import { OtpService } from './otp.service.js';
import { TokenService } from './token.service.js';

@ApiTags('auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly otp: OtpService,
    private readonly tokens: TokenService,
    private readonly prisma: PrismaService,
    private readonly config: AppConfig,
    private readonly firebase: FirebaseTokenVerifier,
  ) {}

  /** Which sign-in the website and apps should show. */
  @Get('methods')
  @ApiOkResponse({ type: SignInMethodsDto })
  methods(): SignInMethodsDto {
    const signIn = this.config.get('SIGN_IN');
    return {
      signIn,
      firebaseProjectId:
        signIn === 'firebase'
          ? (this.config.get('FIREBASE_PROJECT_ID') ?? null)
          : null,
    };
  }

  /** Sends a 6-digit sign-in code by SMS. Works for new and existing customers. */
  @Post('otp/request')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOkResponse({ type: RequestOtpResponseDto })
  async requestOtp(@Body() dto: RequestOtpDto): Promise<RequestOtpResponseDto> {
    this.only('sms');
    const phone = parsePhone(dto.phone);
    const result = await this.otp.request(phone);
    return { phone, ...result };
  }

  /** Checks the code. Creates the account on first sign-in, then starts a session. */
  @Post('otp/verify')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOkResponse({ type: SessionDto })
  async verifyOtp(
    @Body() dto: VerifyOtpDto,
    @Headers('user-agent') userAgent?: string,
  ): Promise<SessionDto> {
    this.only('sms');
    const phone = parsePhone(dto.phone);
    await this.otp.verify(phone, dto.code);
    return this.startSession(phone, userAgent);
  }

  /**
   * SIGN_IN=firebase: Firebase sent and checked the code. Swaps its ID token
   * for an ORELAXER session, creating the account on first sign-in.
   */
  @Post('firebase')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOkResponse({ type: SessionDto })
  async firebaseSignIn(
    @Body() dto: FirebaseSignInDto,
    @Headers('user-agent') userAgent?: string,
  ): Promise<SessionDto> {
    this.only('firebase');
    const phone = parsePhone(await this.firebase.phoneOf(dto.idToken));
    return this.startSession(phone, userAgent);
  }

  private only(method: 'sms' | 'firebase'): void {
    if (this.config.get('SIGN_IN') !== method) {
      throw new NotFoundException(
        'This way of signing in is turned off. Update the app or reload the page.',
      );
    }
  }

  private async startSession(
    phone: string,
    userAgent?: string,
  ): Promise<SessionDto> {
    const user = await this.prisma.user.upsert({
      where: { phone },
      create: { phone },
      update: {},
    });
    const tokens = await this.tokens.issue(user, userAgent);
    return {
      ...tokens,
      user: toUserDto(user),
      needsOnboarding: user.onboardedAt === null,
    };
  }

  /** Swaps a refresh token for a new pair. Each refresh token works once. */
  @Post('refresh')
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOkResponse({ type: TokensDto })
  @ApiConflictResponse({
    description:
      'The token was rotated moments ago by another request. Keep the newer pair; do not sign out.',
  })
  @ApiUnauthorizedResponse({ description: 'The session has ended.' })
  refresh(
    @Body() dto: RefreshDto,
    @Headers('user-agent') userAgent?: string,
  ): Promise<TokensDto> {
    return this.tokens.rotate(dto.refreshToken, userAgent);
  }

  /** Ends this session. */
  @Post('logout')
  @HttpCode(204)
  async logout(@Body() dto: RefreshDto): Promise<void> {
    await this.tokens.revoke(dto.refreshToken);
  }
}

function parsePhone(input: string): string {
  const phone = normalizeRwandaPhone(input);
  if (!phone) {
    throw new BadRequestException(
      'Enter a Rwandan mobile number, for example 078 812 3456.',
    );
  }
  return phone;
}
