using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.ViewModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface IRefreshTokenUseCase
{
    Task<AuthResponseViewModel> Execute(RefreshInputModel inputModel);
}
