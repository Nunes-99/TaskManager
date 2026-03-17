using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.ViewModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface ILoginUseCase
{
    Task<AuthResponseViewModel> Execute(LoginInputModel inputModel);
}
