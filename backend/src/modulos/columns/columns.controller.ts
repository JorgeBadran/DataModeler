import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ColumnsService } from './columns.service';
import { CreateColumnDto } from './dto/create-column.dto';
import { UpdateColumnDto } from './dto/update-column.dto';

@ApiTags('Columns')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller()
export class ColumnsController {
  constructor(private service: ColumnsService) {}

  @ApiOperation({ summary: 'Obtener columnas de una tabla' })
  @ApiResponse({ status: 200, description: 'Lista de columnas' })
  @Get('tables/:tableId/columns')
  findByTable(@Param('tableId') tableId: string) {
    return this.service.findByTable(tableId);
  }

  @ApiOperation({ summary: 'Crear columna en una tabla' })
  @ApiResponse({ status: 201, description: 'Columna creada' })
  @HttpCode(201)
  @Post('tables/:tableId/columns')
  create(@Param('tableId') tableId: string, @Body() dto: CreateColumnDto) {
    return this.service.create(dto, tableId);
  }

  @ApiOperation({ summary: 'Actualizar columna' })
  @Patch('columns/:id')
  update(@Param('id') id: string, @Body() dto: UpdateColumnDto) {
    return this.service.update(id, dto);
  }

  @ApiOperation({ summary: 'Eliminar columna' })
  @ApiResponse({ status: 204, description: 'Columna eliminada' })
  @HttpCode(204)
  @Delete('columns/:id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
