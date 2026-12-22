import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, Length } from 'class-validator';
import type { User } from '../generated/prisma/client.js';
import { Language, Role } from '../generated/prisma/enums.js';

export class UserDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;
  @ApiProperty({ example: '+250788123456' })
  phone!: string;
  @ApiProperty({ type: String, nullable: true })
  name!: string | null;
  @ApiProperty({ type: String, nullable: true })
  email!: string | null;
  @ApiProperty({ enum: Role, enumName: 'Role' })
  role!: Role;
  @ApiProperty({ enum: Language, enumName: 'Language' })
  preferredLanguage!: Language;
  @ApiProperty()
  createdAt!: Date;
}

export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    phone: user.phone,
    name: user.name,
    email: user.email,
    role: user.role,
    preferredLanguage: user.preferredLanguage,
    createdAt: user.createdAt,
  };
}

export class UpdateMeDto {
  @ApiPropertyOptional({ example: 'Aline Uwase' })
  @IsOptional()
  @IsString()
  @Length(2, 80)
  name?: string;

  @ApiPropertyOptional({ example: 'aline@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ enum: Language, enumName: 'Language' })
  @IsOptional()
  @IsEnum(Language)
  preferredLanguage?: Language;
}
