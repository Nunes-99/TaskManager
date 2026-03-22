using TaskManager.Application.InputModels.Auth;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface IForgotPasswordUseCase
{
    Task<string> Execute(ForgotPasswordInputModel inputModel);
}
