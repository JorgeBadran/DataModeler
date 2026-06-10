import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Columna } from './column.entity';
import { ColumnsRepository } from './columns.repository';
import { ColumnsService } from './columns.service';
import { ColumnsController } from './columns.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Columna])],
  providers: [ColumnsRepository, ColumnsService],
  controllers: [ColumnsController],
  exports: [ColumnsRepository],
})
export class ColumnsModule {}
