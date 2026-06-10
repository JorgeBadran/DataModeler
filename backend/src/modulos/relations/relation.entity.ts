import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Tabla } from '../tables/table.entity';
import { Columna } from '../columns/column.entity';
import { Proyecto } from '../projects/project.entity';

export enum TipoRelacion {
  UNO_A_UNO = 'ONE_TO_ONE',
  UNO_A_MUCHOS = 'ONE_TO_MANY',
  MUCHOS_A_MUCHOS = 'MANY_TO_MANY',
}

@Entity('relaciones')
export class Relacion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'proyecto_id' })
  projectId: string;

  @ManyToOne(() => Proyecto, { onDelete: 'CASCADE' })
  project: Proyecto;

  @Column({ type: 'varchar', name: 'tipo' })
  relationType: TipoRelacion;

  @Column({ name: 'tabla_origen_id' })
  sourceTableId: string;

  @ManyToOne(() => Tabla, (t) => t.relationsFrom, { onDelete: 'CASCADE' })
  sourceTable: Tabla;

  @Column({ name: 'tabla_destino_id' })
  targetTableId: string;

  @ManyToOne(() => Tabla, (t) => t.relationsTo, { onDelete: 'CASCADE' })
  targetTable: Tabla;

  @Column({ name: 'columna_origen_id', nullable: true, type: 'varchar' })
  sourceFieldId: string | null;

  @ManyToOne(() => Columna, (c) => c.relationsFrom, { onDelete: 'SET NULL', nullable: true })
  sourceField: Columna;

  @Column({ name: 'columna_destino_id', nullable: true, type: 'varchar' })
  targetFieldId: string | null;

  @ManyToOne(() => Columna, (c) => c.relationsTo, { onDelete: 'SET NULL', nullable: true })
  targetField: Columna;

  @Column({ name: 'etiqueta', nullable: true, type: 'varchar' })
  label: string | null;
}
