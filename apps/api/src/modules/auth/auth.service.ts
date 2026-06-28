import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { JwtUserPayload } from './jwt-payload';

export interface LoginResult {
  accessToken: string;
  user: JwtUserPayload;
}

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  login(email: string, password: string): LoginResult {
    if (email !== 'admin@prodio.ai' || password.length < 8) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user: JwtUserPayload = {
      sub: 'seed-admin-user',
      email,
      companyId: 'seed-company',
      roles: ['platform_admin']
    };

    return {
      accessToken: this.jwtService.sign(user),
      user
    };
  }
}
