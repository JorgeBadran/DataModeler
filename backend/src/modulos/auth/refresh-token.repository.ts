import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { RefreshToken } from './refresh-token.entity';

@Injectable()
export class RefreshTokenRepository extends Repository<RefreshToken> {
  constructor(dataSource: DataSource) {
    super(RefreshToken, dataSource.createEntityManager());
  }

  findToken(token: string) {
    return this.findOne({ where: { token }, relations: { user: true } });
  }

  saveToken(data: { token: string; userId: string; expiresAt: Date }) {
    return this.save(this.create(data));
  }

  deleteToken(token: string) {
    return this.delete({ token });
  }

  deleteTokenById(id: string) {
    return this.delete(id);
  }
}
