import { Body, Controller, Delete, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RelationsService } from './relations.service';
import { CreateRelationDto } from './dto/create-relation.dto';

@ApiTags('Relations')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('relations')
export class RelationsController {
  constructor(private service: RelationsService) {}

  @ApiOperation({ summary: 'Crear relación entre tablas' })
  @ApiResponse({ status: 201, description: 'Relación creada' })
  @HttpCode(201)
  @Post()
  create(@Body() dto: CreateRelationDto) {
    return this.service.create(dto);
  }

  @ApiOperation({ summary: 'Eliminar relación' })
  @ApiResponse({ status: 204, description: 'Relación eliminada' })
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
