# TaskManager - Sistema de Gerenciamento de Tarefas

![Angular](https://img.shields.io/badge/Angular-17-DD0031?logo=angular&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?logo=jsonwebtokens&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?logo=chartdotjs&logoColor=white)

Aplicacao fullstack de gerenciamento de tarefas com autenticacao JWT, controle de acesso por roles, board Kanban com drag & drop, dashboard com graficos, historico de alteracoes, comentarios, tema escuro e layout responsivo.

---

## Funcionalidades

### Autenticacao e Seguranca
- Login e registro com JWT (access token + refresh token com rotacao)
- Controle de acesso por roles (Admin / User)
- Recuperacao de senha por email com link temporario (1 hora)
- Sessao persistente no F5 (dados salvos no localStorage)
- Interceptor automatico de refresh token em requisicoes 401

### Gerenciamento de Tarefas
- CRUD completo de tarefas (criar, editar, excluir com soft delete)
- Campos: titulo, descricao, prioridade (Baixa/Media/Alta/Urgente), data de vencimento
- Filtros por status, prioridade, busca por texto e responsavel
- Drag & drop para reordenacao de tarefas
- Admin pode criar/editar tarefas de qualquer usuario
- Admin pode atribuir tarefas a outros usuarios

### Board Kanban
- Visualizacao em 3 colunas: A Fazer, Em Progresso, Concluida
- Drag & drop entre colunas para alterar status automaticamente
- Cards com prioridade colorida e data de vencimento

### Dashboard
- Cards de resumo: Total, A Fazer, Em Progresso, Concluidas, Atrasadas
- Grafico de rosca (Chart.js) - tarefas por status
- Grafico de barras - tarefas por prioridade
- Lista de tarefas vencendo em breve
- Graficos adaptam cores ao tema escuro/claro

### Historico e Comentarios
- Historico completo de alteracoes (quem, o que, quando)
- Registro automatico de mudancas em titulo, descricao, prioridade, status, data e responsavel
- Comentarios ilimitados por tarefa
- Timeline unificada mostrando alteracoes e comentarios juntos

### Interface
- Tema escuro / claro com toggle (persistido no localStorage)
- Layout responsivo para desktop, tablet e mobile (Android/iOS)
- Sidebar colapsavel com menu hamburger em telas pequenas
- Angular Material Design com paleta azul-marinho profissional
- Datepicker com locale pt-BR

### Admin
- Painel de gerenciamento de usuarios
- Ativar/desativar usuarios
- Visualizar todas as tarefas de todos os usuarios
- Filtrar tarefas por responsavel

### DevOps
- Docker e docker-compose prontos para deploy
- Health check endpoint (/health)
- Swagger UI para documentacao da API

---

## Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| **Frontend** | Angular 17 (standalone components) |
| **UI** | Angular Material + CDK Drag & Drop |
| **Graficos** | Chart.js |
| **Backend** | ASP.NET Core 8 Web API |
| **Arquitetura** | Clean Architecture (4 camadas) |
| **ORM** | Entity Framework Core 8 (escrita) |
| **Query** | Dapper (leitura com JOINs e paginacao) |
| **Banco** | SQLite (dev) / SQL Server (producao) |
| **Auth** | JWT + BCrypt + Refresh Token |
| **Email** | SMTP (Gmail configuravel) |
| **Container** | Docker + docker-compose |

---

## Arquitetura

```
TaskManager/
├── TaskManager.API/                 # Controllers, DI, Middlewares
├── TaskManager.Application/         # UseCases, InputModels, ViewModels
├── TaskManager.Core/                # Entities, Enums, DTOs, Interfaces
├── TaskManager.Infrastructure/      # EF Core, Dapper, Repositories, Services
├── client/                          # Angular 17 SPA
├── Dockerfile                       # Backend container
├── docker-compose.yml               # Orquestracao
└── TaskManager.sln
```

**Padrao**: Clean Architecture com UseCase por operacao

- **Repository (EF Core)** — operacoes de escrita (Create, Update, Delete)
- **Operation (Dapper)** — leituras complexas com JOINs, paginacao e filtros
- **UnitOfWork** — gerenciamento de transacoes
- **Rich Entities** — setters privados, validacao no dominio

---

## Como Rodar

### Pre-requisitos
- .NET 8 SDK
- Node.js 18+
- npm

### Backend
```bash
cd TaskManager
dotnet restore
dotnet run --project TaskManager.API
# API em http://localhost:5142
# Swagger em http://localhost:5142/swagger
```

### Frontend
```bash
cd TaskManager/client
npm install
npx ng serve
# App em http://localhost:4200
```

### Docker
```bash
cd TaskManager
docker-compose up --build
# Frontend em http://localhost
# Backend em http://localhost:5142
```

> O banco SQLite e criado automaticamente com dados de demonstracao.

---

## Credenciais de Demo

| Role | Email | Senha |
|------|-------|-------|
| Admin | admin@demo.com | Admin@123 |
| User | user@demo.com | User@123 |

---

## Endpoints da API

### Autenticacao
| Metodo | Rota | Auth | Descricao |
|--------|------|------|-----------|
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/register` | — | Registro |
| POST | `/api/auth/refresh` | — | Renovar token |
| POST | `/api/auth/logout` | — | Logout |
| GET | `/api/auth/me` | Bearer | Dados do usuario |
| POST | `/api/auth/forgot-password` | — | Solicitar reset de senha |
| POST | `/api/auth/reset-password` | — | Redefinir senha |

### Tarefas
| Metodo | Rota | Auth | Descricao |
|--------|------|------|-----------|
| GET | `/api/tasks` | Bearer | Listar (com filtros, busca, paginacao) |
| POST | `/api/tasks` | Bearer | Criar tarefa |
| PUT | `/api/tasks/{id}` | Bearer | Editar tarefa |
| PATCH | `/api/tasks/{id}/status` | Bearer | Alterar status |
| PATCH | `/api/tasks/reorder` | Bearer | Reordenar |
| DELETE | `/api/tasks/{id}` | Bearer | Excluir (soft delete) |
| GET | `/api/tasks/{id}/history` | Bearer | Historico de alteracoes |
| GET | `/api/tasks/{id}/comments` | Bearer | Listar comentarios |
| POST | `/api/tasks/{id}/comments` | Bearer | Adicionar comentario |

### Admin
| Metodo | Rota | Auth | Descricao |
|--------|------|------|-----------|
| GET | `/api/admin/users` | Admin | Listar usuarios |
| PUT | `/api/admin/users/{id}/toggle-active` | Admin | Ativar/desativar usuario |

### Monitoramento
| Metodo | Rota | Auth | Descricao |
|--------|------|------|-----------|
| GET | `/health` | — | Health check |

---

## Configuracao de Email (Opcional)

Para ativar o envio real de emails na recuperacao de senha, edite `appsettings.Development.json`:

```json
"Email": {
  "SmtpHost": "smtp.gmail.com",
  "SmtpPort": 587,
  "From": "seu-email@gmail.com",
  "FromName": "TaskManager",
  "Password": "sua-senha-de-app"
}
```

> Gere a senha de app em: https://myaccount.google.com/apppasswords

Sem configuracao, o link de reset e exibido no console do backend.

---

## Banco de Dados

| Tabela | Descricao |
|--------|-----------|
| Users | Usuarios do sistema |
| Tasks | Tarefas (soft delete) |
| TaskHistories | Historico de alteracoes |
| TaskComments | Comentarios nas tarefas |
| RefreshTokens | Tokens de refresh (limpeza automatica) |

---

## Autor

**Vitor Nunes** — Desenvolvedor Fullstack

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?logo=linkedin&logoColor=white)](https://linkedin.com/in/vitor-nunes-480442135)
