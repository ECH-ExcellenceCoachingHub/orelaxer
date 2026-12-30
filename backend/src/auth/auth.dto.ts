import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { UserDto } from '../users/users.dto.js';

export class RequestOtpDto {
  @ApiProperty({
    example: '0788123456',
    description: 'Rwandan mobile number, in any common format.',
  })
  @IsString()
  @Length(9, 20)
  phone!: string;
}

export class RequestOtpResponseDto {
  @ApiProperty({ example: '+250788123456' })
  phone!: string;
  @ApiProperty({ example: 300 })
  expiresInSeconds!: number;
  @ApiProperty({ example: 60 })
  resendInSeconds!: number;
}

export class VerifyOtpDto extends RequestOtpDto {
  @ApiProperty({ example: '123456' })
  @Matches(/^\d{6}$/, { message: 'The code is 6 digits.' })
  code!: string;
}

export class SignInMethodsDto {
  @ApiProperty({
    enum: ['sms', 'firebase'],
    description:
      'sms: POST otp/request then otp/verify. firebase: sign in with Firebase phone authentication, then POST /v1/auth/firebase.',
  })
  signIn!: 'sms' | 'firebase';
  @ApiProperty({ required: false, nullable: true, example: 'orelaxer' })
  firebaseProjectId!: string | null;
}

export class FirebaseSignInDto {
  @ApiProperty({ description: 'The Firebase ID token after phone sign-in.' })
  @IsString()
  @Length(20, 5000)
  idToken!: string;
}

export const SIGN_IN_STEPS = [
  'send-start',
  'code-sent',
  'auto-verified',
  'send-failed',
  'confirm-failed',
] as const;
export type SignInStep = (typeof SIGN_IN_STEPS)[number];

/** What the app saw while Firebase sent or checked a code, for the logs. */
export class SignInReportDto {
  @ApiProperty({ enum: SIGN_IN_STEPS })
  @IsIn(SIGN_IN_STEPS)
  step!: SignInStep;

  @ApiProperty({ required: false, example: '+250788123456' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiProperty({
    required: false,
    example: 'invalid-app-credential',
    description: "Firebase's error code.",
  })
  @IsOptional()
  @Matches(/^[\w.-]{1,80}$/)
  code?: string;

  @ApiProperty({ required: false, description: "Firebase's error message." })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  message?: string;

  @ApiProperty({ required: false, example: 'android' })
  @IsOptional()
  @Matches(/^[\w.-]{1,20}$/)
  platform?: string;
}

export class RefreshDto {
  @ApiProperty()
  @IsString()
  @Length(20, 200)
  refreshToken!: string;
}

export class TokensDto {
  @ApiProperty()
  accessToken!: string;
  @ApiProperty({ description: 'Seconds until the access token expires.' })
  accessTokenExpiresIn!: number;
  @ApiProperty({ description: 'Store securely; it is shown only once.' })
  refreshToken!: string;
  @ApiProperty()
  refreshTokenExpiresAt!: Date;
}

export class SessionDto extends TokensDto {
  @ApiProperty({ type: UserDto })
  user!: UserDto;
  @ApiProperty({
    description: 'True until the customer finishes sign-up (adds a name).',
  })
  needsOnboarding!: boolean;
}
