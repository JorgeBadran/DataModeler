import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tabla } from './table.entity';
import { TablesRepository } from './tables.repository';
import { TablesService } from './tables.service';
import { TablesController } from './tables.controller';
import { ColumnsModule } from '../columns/columns.module';

@Module({
  imports: [TypeOrmModule.forFeature([Tabla]), ColumnsModule],
  providers: [TablesRepository, TablesService],
  controllers: [TablesController],
  exports: [TablesRepository],
})
export class TablesModule {}
