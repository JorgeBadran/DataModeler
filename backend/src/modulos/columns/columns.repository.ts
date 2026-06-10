import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Columna } from './column.entity';

@Injectable()
export class ColumnsRepository extends Repository<Columna> {
  constructor(dataSource: DataSource) {
    super(Columna, dataSource.createEntityManager());
  }

  findById(id: string) {
    return this.findOne({ where: { id } });
  }

  findByTableId(tableId: string) {
    return this.find({ where: { tableId } });
  }

  createColumn(data: {
    name: string;
    dataType: string;
    nullable?: boolean;
    isPrimaryKey?: boolean;
    isUnique?: boolean;
    defaultValue?: string | null;
    length?: number | null;
    isIndex?: boolean;
    orderPosition?: number;
    tableId: string;
  }) {
    const col = this.create(data);
    return this.save(col);
  }
}
