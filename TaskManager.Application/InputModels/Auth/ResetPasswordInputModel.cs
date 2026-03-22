using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Auth;

public class ResetPasswordInputModel
{
    public string Token { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Token))
            throw new DomainException("Token é obrigatório.");
        if (string.IsNullOrWhiteSpace(NewPassword) || NewPassword.Length < 6)
            throw new DomainException("Nova senha deve ter no mínimo 6 caracteres.");
    }
}
