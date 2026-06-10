import { Injectable } from '@nestjs/common';
import { ColumnsRepository } from './columns.repository';
import { CreateColumnDto } from './dto/create-column.dto';
import { NotFoundException } from '../../common/exceptions';

@Injectable()
export class ColumnsService {
  constructor(private repo: ColumnsRepository) {}

  findByTable(tableId: string) {
    return this.repo.findByTableId(tableId);
  }

  create(dto: CreateColumnDto, tableId: string) {
    return this.repo.createColumn({
      name: dto.name,
      dataType: dto.dataType,
      nullable: dto.nullable,
      isPrimaryKey: dto.isPrimaryKey,
      isUnique: dto.isUnique,
      defaultValue: dto.defaultValue ?? null,
      length: dto.length ?? null,
      isIndex: dto.isIndex ?? false,
      orderPosition: dto.orderPosition ?? 0,
      tableId,
    });
  }

  async update(id: string, data: Partial<CreateColumnDto>) {
    const col = await this.repo.findById(id);
    if (!col) throw new NotFoundException('Column', id);
    if (data.name !== undefined) col.name = data.name;
    if (data.dataType !== undefined) col.dataType = data.dataType;
    if (data.nullable !== undefined) col.nullable = data.nullable;
    if (data.isPrimaryKey !== undefined) col.isPrimaryKey = data.isPrimaryKey;
    if (data.isUnique !== undefined) col.isUnique = data.isUnique;
    if (data.defaultValue !== undefined) col.defaultValue = data.defaultValue;
    if (data.length !== undefined) col.length = data.length;
    if (data.isIndex !== undefined) col.isIndex = data.isIndex;
    if (data.orderPosition !== undefined) col.orderPosition = data.orderPosition;
    return this.repo.save(col);
  }

  async remove(id: string) {
    const col = await this.repo.findById(id);
    if (!col) throw new NotFoundException('Column', id);
    await this.repo.remove(col);
  }
}
