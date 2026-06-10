import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Usuario } from './user.entity';

@Injectable()
export class UsersRepository extends Repository<Usuario> {
  constructor(dataSource: DataSource) {
    super(Usuario, dataSource.createEntityManager());
  }

  findByEmail(correo: string) {
    return this.findOne({ where: { correo } });
  }

  findById(id: string) {
    return this.findOne({ where: { id } });
  }

  createUser(data: { name: string; email: string; passwordHash: string }) {
    const usuario = this.create({
      nombre: data.name,
      correo: data.email,
      hashContrasena: data.passwordHash,
    });
    return this.save(usuario);
  }
}
