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
            "Admin", "admin@demo.com", adminHash, TaskManager.Core.Enums.UserRole.Admin);
        var user = new TaskManager.Core.Entities.Users.User(
            "User", "user@demo.com", userHash, TaskManager.Core.Enums.UserRole.User);

        context.Users.AddRange(admin, user);
        await context.SaveChangesAsync();

        var statuses = Enum.GetValues<TaskManager.Core.Enums.TaskItemStatus>();
        var priorities = Enum.GetValues<TaskManager.Core.Enums.TaskPriority>();
        var random = new Random(42);

        foreach (var owner in new[] { admin, user })
        {
            for (int i = 1; i <= 15; i++)
            {
                var task = new TaskManager.Core.Entities.Tasks.TaskItem(
                    $"Tarefa {i} de {owner.Name}",
                    $"Descrição detalhada da tarefa {i}",
                    priorities[random.Next(priorities.Length)],
                    DateTime.UtcNow.AddDays(random.Next(-5, 30)),
                    owner.Id);

                task.UpdateStatus(statuses[random.Next(statuses.Length)]);
                task.UpdateSortOrder(i);
                context.Tasks.Add(task);
            }
        }

        await context.SaveChangesAsync();
    }
}
