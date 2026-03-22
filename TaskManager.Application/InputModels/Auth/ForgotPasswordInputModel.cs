using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Auth;

public class ForgotPasswordInputModel
{
    public string Email { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Email))
            throw new DomainException("Email é obrigatório.");
    }
}
