import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { AppConfig } from '../config/app-config.service.js';
import { AuthController } from './auth.controller.js';
import { FirebaseTokenVerifier } from './firebase-token.verifier.js';
import { AccessTokenGuard, RolesGuard } from './guards.js';
import { OtpService } from './otp.service.js';
import { TokenService } from './token.service.js';

@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    OtpService,
    {
      provide: FirebaseTokenVerifier,
      inject: [AppConfig],
      useFactory: (config: AppConfig) => new FirebaseTokenVerifier(config),
    },
    TokenService,
    // Order matters: sign-in is checked before roles.
    { provide: APP_GUARD, useClass: AccessTokenGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [TokenService],
})
export class AuthModule {}
