using TaskManager.Application.InputModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface ILogoutUseCase
{
    Task Execute(RefreshInputModel inputModel);
}
