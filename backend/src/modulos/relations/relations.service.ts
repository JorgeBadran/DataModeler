import { Injectable } from '@nestjs/common';
import { RelationsRepository } from './relations.repository';
import { CreateRelationDto } from './dto/create-relation.dto';
import { NotFoundException } from '../../common/exceptions';

@Injectable()
export class RelationsService {
  constructor(private repo: RelationsRepository) {}

  create(dto: CreateRelationDto) {
    return this.repo.createRelation({
      projectId: dto.projectId,
      relationType: dto.relationType,
      sourceTableId: dto.sourceTableId,
      targetTableId: dto.targetTableId,
      sourceFieldId: dto.sourceFieldId ?? null,
      targetFieldId: dto.targetFieldId ?? null,
      label: dto.label ?? null,
    });
  }

  async remove(id: string) {
    const relation = await this.repo.findById(id);
    if (!relation) throw new NotFoundException('Relation', id);
    await this.repo.remove(relation);
  }
}
