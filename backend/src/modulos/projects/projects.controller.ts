import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@ApiTags('Projects')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private service: ProjectsService) {}

  @ApiOperation({ summary: 'Listar proyectos del usuario autenticado' })
  @Get()
  findAll(@Req() req: Request) {
    return this.service.findAll((req.user as any).id);
  }

  @ApiOperation({ summary: 'Crear nuevo proyecto' })
  @ApiResponse({ status: 201, description: 'Proyecto creado' })
  @HttpCode(201)
  @Post()
  create(@Body() dto: CreateProjectDto, @Req() req: Request) {
    return this.service.create(dto, (req.user as any).id);
  }

  @ApiOperation({ summary: 'Obtener proyecto con tablas, columnas y relaciones' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @ApiOperation({ summary: 'Actualizar proyecto' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto, @Req() req: Request) {
    return this.service.update(id, (req.user as any).id, dto);
  }

  @ApiOperation({ summary: 'Eliminar proyecto (cascade a tablas/columnas)' })
  @ApiResponse({ status: 204, description: 'Proyecto eliminado' })
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: Request) {
    return this.service.remove(id, (req.user as any).id);
  }

  @ApiOperation({ summary: 'Exportar proyecto como DDL SQL' })
  @Get(':id/export/sql')
  exportSql(@Param('id') id: string, @Req() req: Request) {
    return this.service.exportSql(id, (req.user as any).id).then((sql) => ({ sql }));
  }
}
