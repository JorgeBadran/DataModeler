import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoRelacion } from '../relation.entity';

export class CreateRelationDto {
  @ApiProperty({ example: 'uuid-proyecto' })
  @IsUUID()
  projectId: string;

  @ApiProperty({ enum: TipoRelacion, example: TipoRelacion.UNO_A_MUCHOS })
  @IsEnum(TipoRelacion, { message: 'El tipo de relación no es válido' })
  relationType: TipoRelacion;

  @ApiProperty({ example: 'uuid-tabla-origen' })
  @IsUUID()
  sourceTableId: string;

  @ApiProperty({ example: 'uuid-tabla-destino' })
  @IsUUID()
  targetTableId: string;

  @ApiPropertyOptional({ example: 'uuid-campo-origen' })
  @IsUUID()
  @IsOptional()
  sourceFieldId?: string;

  @ApiPropertyOptional({ example: 'uuid-campo-destino' })
  @IsUUID()
  @IsOptional()
  targetFieldId?: string;

  @ApiPropertyOptional({ example: 'tiene muchos' })
  @IsString()
  @IsOptional()
  label?: string;
}
