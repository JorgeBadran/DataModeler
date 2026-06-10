# DataModeler

Herramienta web para diseñar diagramas entidad-relación (ERD) de forma visual. Permite crear tablas, columnas, relaciones y exportar el esquema como SQL DDL.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Angular 19 |
| Backend | NestJS 11 + TypeScript |
| Base de datos | PostgreSQL (Supabase) |
| ORM | TypeORM |
| Auth | JWT (access token 15min + refresh token 3 días) |

## Estructura del monorepo

```
DataModeler/
├── backend/           # API REST con NestJS
└── frontend-angular/  # SPA con Angular
```

## Levantar el proyecto

### Backend
```bash
cd backend
npm install
cp .env.example .env   # completar variables
npm run start:dev      # http://localhost:8080
```

### Frontend
```bash
cd frontend-angular
npm install
ng serve               # http://localhost:4200
```

## Variables de entorno

Ver `backend/.env.example` para la configuración requerida (`DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`).
