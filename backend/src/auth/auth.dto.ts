import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';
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
