using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Auth;

public class RefreshInputModel
{
    public string RefreshToken { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(RefreshToken))
            throw new DomainException("Refresh token é obrigatório.");
    }
}
