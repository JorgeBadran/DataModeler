import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Tabla } from './table.entity';

@Injectable()
export class TablesRepository extends Repository<Tabla> {
  constructor(dataSource: DataSource) {
    super(Tabla, dataSource.createEntityManager());
  }

  findById(id: string) {
    return this.findOne({ where: { id } });
  }

  findByProjectId(projectId: string) {
    return this.find({ where: { projectId } });
  }

  createTable(data: {
    name: string;
    posX?: number;
    posY?: number;
    color?: string;
    projectId: string;
  }) {
    const table = this.create(data);
    return this.save(table);
  }
}
