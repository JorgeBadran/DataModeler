import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

const logger = new Logger('DatabaseConfig');

export const databaseConfig = (config: ConfigService): TypeOrmModuleOptions => {
  const url = config.get<string>('DATABASE_URL');
  const safeUrl = url?.replace(/:([^:@]+)@/, ':***@');

  logger.log(`Connecting to: ${safeUrl}`);

  return {
    type: 'postgres',
    url,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    synchronize: true,
    ssl: { rejectUnauthorized: false },
    logger: 'advanced-console',
    logging: ['error', 'warn'],
  };
};
