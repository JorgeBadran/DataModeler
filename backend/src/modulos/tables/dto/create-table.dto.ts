import { IsNumber, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTableDto {
  @ApiProperty({ example: 'usuarios' })
  @IsString({ message: 'El nombre debe ser texto' })
  @MinLength(1, { message: 'El nombre no puede estar vacío' })
  name: string;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber({}, { message: 'La posición X debe ser un número' })
  @IsOptional()
  posX?: number;

  @ApiPropertyOptional({ example: 200 })
  @IsNumber({}, { message: 'La posición Y debe ser un número' })
  @IsOptional()
  posY?: number;

  @ApiPropertyOptional({ example: '#3b6bff' })
  @IsString({ message: 'El color debe ser texto' })
  @IsOptional()
  color?: string;
}
