import { IsBoolean, IsInt, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateColumnDto {
  @ApiProperty({ example: 'id' })
  @IsString({ message: 'El nombre debe ser texto' })
  @MinLength(1, { message: 'El nombre no puede estar vacío' })
  name: string;

  @ApiProperty({ example: 'VARCHAR' })
  @IsString({ message: 'El tipo de dato debe ser texto' })
  dataType: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  nullable?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isPrimaryKey?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isUnique?: boolean;

  @ApiPropertyOptional({ example: 'now()' })
  @IsString()
  @IsOptional()
  defaultValue?: string;

  @ApiPropertyOptional({ example: 255 })
  @IsInt()
  @IsOptional()
  length?: number;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isIndex?: boolean;

  @ApiPropertyOptional({ example: 0 })
  @IsInt()
  @IsOptional()
  orderPosition?: number;
}
