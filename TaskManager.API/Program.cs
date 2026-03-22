using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TaskManager.API.Extensions;
using TaskManager.API.Middlewares;
using TaskManager.Infrastructure.Database.Context;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(
        new System.Text.Json.Serialization.JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Description = "JWT Authorization header. Example: 'Bearer {token}'",
        Name = "Authorization",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:SecretKey"]!))
        };
    });

builder.Services.AddAuthorization();

// CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Health Checks
builder.Services.AddHealthChecks();

// Project DI
builder.Services.AddProjectServices(builder.Configuration);

var app = builder.Build();

// Middleware
app.UseMiddleware<ErrorHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");

// Auto-migrate and seed
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    await SeedData.Initialize(db);
}

app.Run();

// Seed class
public static class SeedData
{
    public static async Task Initialize(AppDbContext context)
    {
        if (context.Users.Any()) return;

        var adminHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        var userHash = BCrypt.Net.BCrypt.HashPassword("User@123");

        var admin = new TaskManager.Core.Entities.Users.User(
            "Vitor Nunes", "admin@demo.com", adminHash, TaskManager.Core.Enums.UserRole.Admin);
        var user = new TaskManager.Core.Entities.Users.User(
            "Maria Silva", "user@demo.com", userHash, TaskManager.Core.Enums.UserRole.User);

        context.Users.AddRange(admin, user);
        await context.SaveChangesAsync();

        var random = new Random(42);

        // Tarefas do Admin (Vitor)
        var adminTasks = new[]
        {
            ("Configurar CI/CD no GitHub Actions", "Criar pipeline de build e deploy automatizado para o ambiente de staging", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.Done, 5),
            ("Implementar autenticação OAuth2", "Integrar login social com Google e GitHub usando OAuth2", TaskManager.Core.Enums.TaskPriority.Urgent, TaskManager.Core.Enums.TaskItemStatus.InProgress, -2),
            ("Refatorar módulo de relatórios", "Melhorar performance das queries e adicionar cache Redis", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.InProgress, 3),
            ("Revisar PR do frontend", "Revisar pull request #142 com as alterações no dashboard", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Todo, 1),
            ("Atualizar documentação da API", "Swagger precisa ser atualizado com os novos endpoints de exportação", TaskManager.Core.Enums.TaskPriority.Low, TaskManager.Core.Enums.TaskItemStatus.Todo, 7),
            ("Corrigir bug no upload de arquivos", "Arquivos acima de 5MB estão falhando silenciosamente no S3", TaskManager.Core.Enums.TaskPriority.Urgent, TaskManager.Core.Enums.TaskItemStatus.Done, -3),
            ("Criar testes unitários para UseCases", "Cobertura atual está em 45%, meta é 80%", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.Todo, 10),
            ("Reunião com cliente sobre escopo", "Alinhar novas funcionalidades do módulo financeiro", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Done, -1),
            ("Migrar banco para PostgreSQL", "Preparar scripts de migração e testar performance", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.Todo, 14),
            ("Deploy da versão 2.0 em produção", "Coordenar deploy com a equipe de infra no sábado", TaskManager.Core.Enums.TaskPriority.Urgent, TaskManager.Core.Enums.TaskItemStatus.Todo, 2),
            ("Otimizar consultas N+1 no EF Core", "Identificadas 3 queries com problema de N+1 no módulo de pedidos", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.InProgress, 4),
            ("Configurar monitoramento com Grafana", "Criar dashboards para CPU, memória e latência da API", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Todo, 12),
            ("Implementar rate limiting na API", "Limitar a 100 req/min por IP para evitar abuso", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Done, -4),
            ("Code review do módulo de notificações", "Revisar implementação de push notifications", TaskManager.Core.Enums.TaskPriority.Low, TaskManager.Core.Enums.TaskItemStatus.Todo, 6),
            ("Preparar apresentação técnica", "Apresentar arquitetura do sistema para o time na sexta", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.InProgress, 1),
        };

        for (int i = 0; i < adminTasks.Length; i++)
        {
            var (title, desc, priority, status, dueDays) = adminTasks[i];
            var task = new TaskManager.Core.Entities.Tasks.TaskItem(title, desc, priority, DateTime.UtcNow.AddDays(dueDays), admin.Id);
            task.UpdateStatus(status);
            task.UpdateSortOrder(i + 1);
            context.Tasks.Add(task);
        }

        // Tarefas da Maria
        var userTasks = new[]
        {
            ("Criar wireframes da tela de cadastro", "Usar Figma para criar os protótipos de alta fidelidade", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.Done, -2),
            ("Desenvolver componente de tabela", "Componente reutilizável com paginação, filtros e ordenação", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.InProgress, 3),
            ("Corrigir responsividade do menu", "Menu lateral quebra em telas menores que 768px", TaskManager.Core.Enums.TaskPriority.Urgent, TaskManager.Core.Enums.TaskItemStatus.InProgress, 1),
            ("Implementar dark mode", "Criar toggle de tema e salvar preferência no localStorage", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Done, -5),
            ("Escrever testes E2E com Cypress", "Cobrir fluxos de login, cadastro e CRUD principal", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Todo, 8),
            ("Integrar API de CEP nos formulários", "Usar ViaCEP para preenchimento automático de endereço", TaskManager.Core.Enums.TaskPriority.Low, TaskManager.Core.Enums.TaskItemStatus.Todo, 12),
            ("Otimizar bundle size do Angular", "Lazy loading nos módulos e tree shaking", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Todo, 5),
            ("Criar componente de gráficos", "Integrar Chart.js com dados dinâmicos da API", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.InProgress, 4),
            ("Configurar Storybook", "Documentar componentes visuais com Storybook", TaskManager.Core.Enums.TaskPriority.Low, TaskManager.Core.Enums.TaskItemStatus.Todo, 15),
            ("Ajustar acessibilidade (WCAG)", "Adicionar aria-labels e melhorar contraste", TaskManager.Core.Enums.TaskPriority.Medium, TaskManager.Core.Enums.TaskItemStatus.Todo, 10),
            ("Redesign da página de login", "Novo layout com ilustração e gradiente", TaskManager.Core.Enums.TaskPriority.Low, TaskManager.Core.Enums.TaskItemStatus.Done, -7),
            ("Implementar drag and drop no Kanban", "Usar Angular CDK para arrastar cards entre colunas", TaskManager.Core.Enums.TaskPriority.High, TaskManager.Core.Enums.TaskItemStatus.Done, -1),
        };

        for (int i = 0; i < userTasks.Length; i++)
        {
            var (title, desc, priority, status, dueDays) = userTasks[i];
            var task = new TaskManager.Core.Entities.Tasks.TaskItem(title, desc, priority, DateTime.UtcNow.AddDays(dueDays), user.Id);
            task.UpdateStatus(status);
            task.UpdateSortOrder(i + 1);
            context.Tasks.Add(task);
        }

        await context.SaveChangesAsync();
    }
}
