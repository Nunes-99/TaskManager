# Task Manager — Angular 17 + .NET 8

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular) ![.NET](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet) ![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?logo=microsoftsqlserver) ![JWT](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens)

A full-stack task management application with JWT authentication, role-based access control, and drag-and-drop reordering.

## Features

- **JWT Authentication** with access + refresh token rotation
- **Role-Based Access** — Admin and User roles
- **Drag & Drop** task reordering with Angular CDK
- **Task CRUD** with status, priority, and due date
- **Admin Panel** — manage users and toggle active status
- **Background Service** — automatic cleanup of expired tokens

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Angular 17 (standalone) + Angular Material + CDK DragDrop |
| **Backend** | .NET 8 Web API + Clean Architecture |
| **ORM/Query** | EF Core (write) + Dapper (read) |
| **Auth** | JWT + BCrypt + Refresh Token |
| **Database** | SQL Server |

## Architecture

Clean Architecture with 4 layers: **API → Application → Core ← Infrastructure**

- **UseCase per operation** — one class per business action
- **Repository (EF Core)** — create, update, delete, getById
- **Operation (Dapper)** — complex reads with JOINs, pagination, filters
- **Rich Entities** — private setters, domain validation

## Getting Started

```bash
# Backend
cd TaskManager
dotnet run --project TaskManager.API
# API runs at http://localhost:5142 (Swagger UI included)

# Frontend
cd TaskManager/client
npm install
ng serve
# App runs at http://localhost:4200
```

> Requires SQL Server. Update connection string in `appsettings.json`.

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | Admin@123 |
| User | user@demo.com | User@123 |

## API Endpoints

| Method | Route | Auth |
|--------|-------|------|
| POST | `/api/auth/login` | — |
| POST | `/api/auth/register` | — |
| POST | `/api/auth/refresh` | — |
| GET | `/api/auth/me` | Bearer |
| GET | `/api/tasks` | Bearer |
| POST | `/api/tasks` | Bearer |
| PUT | `/api/tasks/{id}` | Bearer |
| PATCH | `/api/tasks/{id}/status` | Bearer |
| PATCH | `/api/tasks/reorder` | Bearer |
| DELETE | `/api/tasks/{id}` | Bearer |
| GET | `/api/admin/users` | Admin |
| PUT | `/api/admin/users/{id}/toggle-active` | Admin |

## Author

**Vitor Nunes** — Fullstack Developer
[LinkedIn](https://linkedin.com/in/vitor-nunes-480442135)
