import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';

@ApiTags('Tables')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller()
export class TablesController {
  constructor(private service: TablesService) {}

  @ApiOperation({ summary: 'Obtener tablas de un proyecto' })
  @ApiResponse({ status: 200, description: 'Lista de tablas' })
  @Get('projects/:projectId/tables')
  findByProject(@Param('projectId') projectId: string) {
    return this.service.findByProject(projectId);
  }

  @ApiOperation({ summary: 'Crear tabla en un proyecto' })
  @ApiResponse({ status: 201, description: 'Tabla creada' })
  @HttpCode(201)
  @Post('projects/:projectId/tables')
  create(@Param('projectId') projectId: string, @Body() dto: CreateTableDto) {
    return this.service.create(dto, projectId);
  }

  @ApiOperation({ summary: 'Actualizar tabla (nombre o posición)' })
  @Patch('tables/:id')
  update(@Param('id') id: string, @Body() dto: UpdateTableDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar tabla' })
  @ApiResponse({ status: 204, description: 'Tabla eliminada' })
  @HttpCode(204)
  @Delete('tables/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
