import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { Proyecto } from './project.entity';

@Injectable()
export class ProjectsRepository extends Repository<Proyecto> {
  constructor(dataSource: DataSource) {
    super(Proyecto, dataSource.createEntityManager());
  }

  findAllByUser(userId: string) {
    return this.find({
      where: { userId },
      relations: { tables: true },
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string) {
    return this.findOne({ where: { id } });
  }

  findByIdWithDetails(id: string) {
    return this.findOne({
      where: { id },
      relations: {
        tables: {
          columns: true,
          relationsFrom: {
            sourceField: true,
            targetTable: true,
            targetField: true,
          },
        },
      },
    });
  }

  createProject(name: string, userId: string, description?: string) {
    const project = this.create({
      name,
      userId,
      description: description ?? null,
    });
    return this.save(project);
  }

  generateSql(project: Proyecto): string {
    const lines: string[] = [];

    for (const tabla of project.tables) {
      const cols = tabla.columns.map((c) => {
        const typeStr = c.length ? `${c.dataType}(${c.length})` : c.dataType;
        const parts = [`  "${c.name}" ${typeStr}`];
        if (c.isPrimaryKey) parts.push('PRIMARY KEY');
        if (!c.nullable) parts.push('NOT NULL');
        if (c.isUnique) parts.push('UNIQUE');
        if (c.defaultValue) parts.push(`DEFAULT ${c.defaultValue}`);
        return parts.join(' ');
      });
      lines.push(
        `CREATE TABLE IF NOT EXISTS "${tabla.name}" (\n${cols.join(',\n')}\n);`,
      );
    }

    for (const tabla of project.tables) {
      for (const col of tabla.columns) {
        if (col.isIndex && !col.isPrimaryKey) {
          lines.push(
            `CREATE INDEX IF NOT EXISTS "idx_${tabla.name}_${col.name}" ON "${tabla.name}" ("${col.name}");`,
          );
        }
      }
    }

    for (const tabla of project.tables) {
      for (const rel of tabla.relationsFrom ?? []) {
        if (rel.sourceField && rel.targetTable && rel.targetField) {
          lines.push(
            `ALTER TABLE "${tabla.name}" ADD CONSTRAINT "fk_${tabla.name}_${rel.targetTable.name}" FOREIGN KEY ("${rel.sourceField.name}") REFERENCES "${rel.targetTable.name}" ("${rel.targetField.name}");`,
          );
        }
      }
    }

    return lines.join('\n\n');
  }
}
