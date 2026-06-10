import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Usuario } from '../users/user.entity';
import { Tabla } from '../tables/table.entity';

@Entity('proyectos')
export class Proyecto {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'nombre' })
  name: string;

  @Column({ name: 'descripcion', nullable: true, type: 'text' })
  description: string | null;

  @Column({ name: 'usuario_id' })
  userId: string;

  @ManyToOne(() => Usuario, (u) => u.projects, { onDelete: 'CASCADE' })
  user: Usuario;

  @OneToMany(() => Tabla, (t) => t.project, { cascade: true })
  tables: Tabla[];

  @CreateDateColumn({ name: 'creado_en' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'actualizado_en' })
  updatedAt: Date;
}
