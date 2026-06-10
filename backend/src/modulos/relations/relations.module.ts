import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Relacion } from './relation.entity';
import { RelationsRepository } from './relations.repository';
import { RelationsService } from './relations.service';
import { RelationsController } from './relations.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Relacion])],
  providers: [RelationsRepository, RelationsService],
  controllers: [RelationsController],
})
export class RelationsModule {}
