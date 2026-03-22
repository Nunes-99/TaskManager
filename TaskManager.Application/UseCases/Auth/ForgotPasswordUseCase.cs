using Microsoft.Extensions.Logging;
using TaskManager.Application.InputModels.Auth;
using TaskManager.Core.Interfaces.Services;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class ForgotPasswordUseCase : IForgotPasswordUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEmailService _emailService;
    private readonly ILogger<ForgotPasswordUseCase> _logger;

    public ForgotPasswordUseCase(IUserRepository userRepository,
        IUnitOfWork unitOfWork, IEmailService emailService,
        ILogger<ForgotPasswordUseCase> logger)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task<string> Execute(ForgotPasswordInputModel inputModel)
    {
        inputModel.Validar();

        var user = await _userRepository.GetByEmail(inputModel.Email);

        if (user == null)
            return "Se o email existir, um link de recuperação será enviado.";

        var token = user.GeneratePasswordResetToken();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync();

        var resetLink = $"http://localhost:4200/reset-password?token={Uri.EscapeDataString(token)}";

        _logger.LogWarning("=== PASSWORD RESET LINK ===");
        _logger.LogWarning("User: {Email}", user.Email);
        _logger.LogWarning("Link: {Link}", resetLink);
        _logger.LogWarning("===========================");

        var htmlBody = $@"
<!DOCTYPE html>
<html>
<head><meta charset=""utf-8""></head>
<body style=""font-family: Arial, sans-serif; background: #f0f4f8; padding: 40px 0;"">
  <div style=""max-width: 500px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);"">
    <h2 style=""color: #1B2A4A; margin-top: 0;"">TaskManager</h2>
    <p>Olá <strong>{user.Name}</strong>,</p>
    <p>Recebemos uma solicitação para redefinir sua senha. Clique no botão abaixo para criar uma nova senha:</p>
    <div style=""text-align: center; margin: 32px 0;"">
      <a href=""{resetLink}"" style=""background: #2563eb; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;"">
        Redefinir Senha
      </a>
    </div>
    <p style=""font-size: 13px; color: #666;"">Este link expira em <strong>1 hora</strong>.</p>
    <p style=""font-size: 13px; color: #666;"">Se você não solicitou essa redefinição, ignore este email.</p>
    <hr style=""border: none; border-top: 1px solid #eee; margin: 24px 0;"">
    <p style=""font-size: 12px; color: #999; text-align: center;"">TaskManager - Gerenciador de Tarefas</p>
  </div>
</body>
</html>";

        try
        {
            await _emailService.SendAsync(user.Email, "Recuperação de Senha - TaskManager", htmlBody);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Falha ao enviar email de reset para {Email}", user.Email);
        }

        return "Se o email existir, um link de recuperação será enviado.";
    }
}
