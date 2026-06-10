import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tabla } from '../tables/table.entity';
import { Relacion } from '../relations/relation.entity';

@Entity('columnas')
export class Columna {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'nombre' })
  name: string;

  @Column({ name: 'tipo' })
  dataType: string;

  @Column({ default: true, name: 'nulable' })
  nullable: boolean;

  @Column({ default: false, name: 'primaria' })
  isPrimaryKey: boolean;

  @Column({ default: false, name: 'unico' })
  isUnique: boolean;

  @Column({ name: 'valor_defecto', nullable: true, type: 'varchar' })
  defaultValue: string | null;

  @Column({ name: 'longitud', nullable: true, type: 'int' })
  length: number | null;

  @Column({ default: false, name: 'es_indice' })
  isIndex: boolean;

  @Column({ default: 0, name: 'posicion', type: 'int' })
  orderPosition: number;

  @Column({ name: 'tabla_id' })
  tableId: string;

  @ManyToOne(() => Tabla, (t) => t.columns, { onDelete: 'CASCADE' })
  table: Tabla;

  @OneToMany(() => Relacion, (r) => r.sourceField)
  relationsFrom: Relacion[];

  @OneToMany(() => Relacion, (r) => r.targetField)
  relationsTo: Relacion[];
}
