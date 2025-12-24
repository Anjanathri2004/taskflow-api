import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';

export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: 'f1a40c0b4765912269d61278296781f0927a0fe6b951c6ad56918e3ab11c61f0',
    });
  }

  async validate(payload) {
    return payload;
  }
}
