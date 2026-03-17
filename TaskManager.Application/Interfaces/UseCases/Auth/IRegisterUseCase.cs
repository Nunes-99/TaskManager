using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.ViewModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface IRegisterUseCase
{
    Task<AuthResponseViewModel> Execute(RegisterInputModel inputModel);
}
