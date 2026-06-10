import { IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({ example: 'Mi base de datos' })
  @IsString({ message: 'El nombre debe ser texto' })
  @MinLength(1, { message: 'El nombre no puede estar vacío' })
  name: string;

  @ApiPropertyOptional({ example: 'Descripción del proyecto' })
  @IsString()
  @IsOptional()
  description?: string;
}
