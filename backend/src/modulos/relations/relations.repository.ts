import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Relacion, TipoRelacion } from './relation.entity';

@Injectable()
export class RelationsRepository extends Repository<Relacion> {
  constructor(dataSource: DataSource) {
    super(Relacion, dataSource.createEntityManager());
  }

  findById(id: string) {
    return this.findOne({ where: { id } });
  }

  createRelation(data: {
    projectId: string;
    relationType: TipoRelacion;
    sourceTableId: string;
    targetTableId: string;
    sourceFieldId?: string | null;
    targetFieldId?: string | null;
    label?: string | null;
  }) {
    const relation = this.create(data);
    return this.save(relation);
  }
}
