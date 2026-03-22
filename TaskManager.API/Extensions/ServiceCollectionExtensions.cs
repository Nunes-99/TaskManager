using Microsoft.EntityFrameworkCore;
using TaskManager.Application.Interfaces.Services;
using TaskManager.Core.Interfaces.Services;
using TaskManager.Application.Interfaces.UseCases.Admin;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Application.Services.Auth;
using TaskManager.Application.UseCases.Admin;
using TaskManager.Application.UseCases.Auth;
using TaskManager.Application.UseCases.Tasks;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;
using TaskManager.Core.Interfaces.Database.Operations.Users;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;
using TaskManager.Core.Interfaces.Database.Repositories.Users;
using TaskManager.Infrastructure.BackgroundServices;
using TaskManager.Infrastructure.Database.Context;
using TaskManager.Infrastructure.Database.Operations.Tasks;
using TaskManager.Infrastructure.Database.Operations.Users;
using TaskManager.Infrastructure.Database.Repositories.Tasks;
using TaskManager.Infrastructure.Database.Repositories.Users;
using TaskManager.Infrastructure.Database.UnitOfWork;

namespace TaskManager.API.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddProjectServices(this IServiceCollection services,
        IConfiguration configuration)
    {
        // DbContext
        services.AddDbContext<AppDbContext>(options =>
            options.UseSqlite(configuration.GetConnectionString("DefaultConnection")));

        // DbSession
        services.AddScoped<DbSession>();

        // UnitOfWork
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // Repositories
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<ITaskRepository, TaskRepository>();
        services.AddScoped<ITaskHistoryRepository, TaskHistoryRepository>();
        services.AddScoped<ITaskCommentRepository, TaskCommentRepository>();

        // Operations
        services.AddScoped<ITaskOperation, TaskOperation>();
        services.AddScoped<IUserOperation, UserOperation>();
        services.AddScoped<ITaskHistoryOperation, TaskHistoryOperation>();
        services.AddScoped<ITaskCommentOperation, TaskCommentOperation>();

        // Services
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<IEmailService, TaskManager.Infrastructure.Services.EmailService>();

        // UseCases - Auth
        services.AddScoped<ILoginUseCase, LoginUseCase>();
        services.AddScoped<IRegisterUseCase, RegisterUseCase>();
        services.AddScoped<IRefreshTokenUseCase, RefreshTokenUseCase>();
        services.AddScoped<ILogoutUseCase, LogoutUseCase>();
        services.AddScoped<IGetMeUseCase, GetMeUseCase>();
        services.AddScoped<IForgotPasswordUseCase, ForgotPasswordUseCase>();
        services.AddScoped<IResetPasswordUseCase, ResetPasswordUseCase>();

        // UseCases - Tasks
        services.AddScoped<ICadastrarTaskUseCase, CadastrarTaskUseCase>();
        services.AddScoped<IAtualizarTaskUseCase, AtualizarTaskUseCase>();
        services.AddScoped<IConsultarListaTasksUseCase, ConsultarListaTasksUseCase>();
        services.AddScoped<IAtualizarStatusTaskUseCase, AtualizarStatusTaskUseCase>();
        services.AddScoped<IReorderTasksUseCase, ReorderTasksUseCase>();
        services.AddScoped<IExcluirTaskUseCase, ExcluirTaskUseCase>();
        services.AddScoped<IConsultarHistoricoTaskUseCase, ConsultarHistoricoTaskUseCase>();
        services.AddScoped<IAdicionarComentarioUseCase, AdicionarComentarioUseCase>();
        services.AddScoped<IConsultarComentariosTaskUseCase, ConsultarComentariosTaskUseCase>();

        // UseCases - Admin
        services.AddScoped<IConsultarListaUsersUseCase, ConsultarListaUsersUseCase>();
        services.AddScoped<IToggleUserActiveUseCase, ToggleUserActiveUseCase>();

        // Background Services
        services.AddHostedService<TokenCleanupService>();

        return services;
    }
}
