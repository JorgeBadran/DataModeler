import { Injectable } from '@nestjs/common';
import { ProjectsRepository } from './projects.repository';
import { TablesRepository } from '../tables/tables.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { NotFoundException, ForbiddenException } from '../../common/exceptions';

@Injectable()
export class ProjectsService {
  constructor(
    private repo: ProjectsRepository,
    private tablesRepo: TablesRepository,
  ) {}

  findAll(userId: string) {
    return this.repo.findAllByUser(userId);
  }

  findOne(id: string) {
    return this.repo.findByIdWithDetails(id);
  }

  create(dto: CreateProjectDto, userId: string) {
    return this.repo.createProject(dto.name, userId, dto.description);
  }

  async update(id: string, userId: string, data: Partial<CreateProjectDto>) {
    const project = await this.repo.findById(id);
    if (!project) throw new NotFoundException('Project', id);
    if (project.userId !== userId) throw new ForbiddenException('project');
    if (data.name !== undefined) project.name = data.name;
    if (data.description !== undefined) project.description = data.description;
    return this.repo.save(project);
  }

  async remove(id: string, userId: string) {
    const project = await this.repo.findById(id);
    if (!project) throw new NotFoundException('Project', id);
    if (project.userId !== userId) throw new ForbiddenException('project');
    const tables = await this.tablesRepo.findByProjectId(id);
    if (tables.length) await this.tablesRepo.remove(tables);
    await this.repo.remove(project);
  }

  async exportSql(id: string, userId: string): Promise<string> {
    const project = await this.repo.findByIdWithDetails(id);
    if (!project) throw new NotFoundException('Project', id);
    if (project.userId !== userId) throw new ForbiddenException('project');
    return this.repo.generateSql(project);
  }
}
