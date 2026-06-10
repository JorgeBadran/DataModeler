import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Proyecto } from '../projects/project.entity';
import { Columna } from '../columns/column.entity';
import { Relacion } from '../relations/relation.entity';

@Entity('tablas')
export class Tabla {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'nombre' })
  name: string;

  @Column({ type: 'float', default: 0, name: 'pos_x' })
  posX: number;

  @Column({ type: 'float', default: 0, name: 'pos_y' })
  posY: number;

  @Column({ name: 'color', default: '#3b6bff' })
  color: string;

  @Column({ name: 'proyecto_id' })
  projectId: string;

  @ManyToOne(() => Proyecto, (p) => p.tables, { onDelete: 'CASCADE' })
  project: Proyecto;

  @OneToMany(() => Columna, (c) => c.table, { cascade: true })
  columns: Columna[];

  @OneToMany(() => Relacion, (r) => r.sourceTable)
  relationsFrom: Relacion[];

  @OneToMany(() => Relacion, (r) => r.targetTable)
  relationsTo: Relacion[];
}
