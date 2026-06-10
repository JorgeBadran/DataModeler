import { Module } from '@nestjs/common';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { databaseConfig } from './config/database.config';
import { AuthModule } from './modulos/auth/auth.module';
import { UsersModule } from './modulos/users/users.module';
import { ProjectsModule } from './modulos/projects/projects.module';
import { TablesModule } from './modulos/tables/tables.module';
import { ColumnsModule } from './modulos/columns/columns.module';
import { RelationsModule } from './modulos/relations/relations.module';

@Module({
  providers: [LoggingInterceptor],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const isDev = config.get('NODE_ENV') !== 'production';
        const level = isDev ? 'debug' : 'info';
        return {
          pinoHttp: {
            level,
            autoLogging: false,
            redact: ['req.headers.authorization', 'req.headers.cookie'],
            transport: {
              targets: [
                ...(isDev
                  ? [{ target: 'pino-pretty', options: { colorize: true, singleLine: true }, level }]
                  : []),
                { target: 'pino/file', options: { destination: './logs.txt', append: true }, level },
              ],
            },
          },
        };
      },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    AuthModule,
    UsersModule,
    ProjectsModule,
    TablesModule,
    ColumnsModule,
    RelationsModule,
  ],
})
export class AppModule {}
