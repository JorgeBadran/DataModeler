import { Injectable } from '@nestjs/common';
import { TablesRepository } from './tables.repository';
import { ColumnsRepository } from '../columns/columns.repository';
import { CreateTableDto } from './dto/create-table.dto';
import { NotFoundException } from '../../common/exceptions';

@Injectable()
export class TablesService {
  constructor(
    private repo: TablesRepository,
    private columnsRepo: ColumnsRepository,
  ) {}

  findByProject(projectId: string) {
    return this.repo.findByProjectId(projectId);
  }

  create(dto: CreateTableDto, projectId: string) {
    return this.repo.createTable({ name: dto.name, posX: dto.posX, posY: dto.posY, color: dto.color, projectId });
  }

  async update(id: string, data: Partial<CreateTableDto>) {
    const table = await this.repo.findById(id);
    if (!table) throw new NotFoundException('Table', id);
    if (data.name !== undefined) table.name = data.name;
    if (data.posX !== undefined) table.posX = data.posX;
    if (data.posY !== undefined) table.posY = data.posY;
    if (data.color !== undefined) table.color = data.color;
    return this.repo.save(table);
  }

  async remove(id: string) {
    const table = await this.repo.findById(id);
    if (!table) throw new NotFoundException('Table', id);
    const columns = await this.columnsRepo.findByTableId(id);
    if (columns.length) await this.columnsRepo.remove(columns);
    await this.repo.remove(table);
  }
}
