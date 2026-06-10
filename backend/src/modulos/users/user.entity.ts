import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Proyecto } from '../projects/project.entity';
import { RefreshToken } from '../auth/refresh-token.entity';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, name: 'correo' })
  correo: string;

  @Column({ name: 'nombre' })
  nombre: string;

  @Column({ name: 'hash_contrasena' })
  hashContrasena: string;

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn: Date;

  @OneToMany(() => Proyecto, (proyecto) => proyecto.user)
  projects: Proyecto[];

  @OneToMany(() => RefreshToken, (rt) => rt.user)
  tokensRefresco: RefreshToken[];
}
