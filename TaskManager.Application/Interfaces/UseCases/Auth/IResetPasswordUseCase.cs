using TaskManager.Application.InputModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface IResetPasswordUseCase
{
    Task Execute(ResetPasswordInputModel inputModel);
}
