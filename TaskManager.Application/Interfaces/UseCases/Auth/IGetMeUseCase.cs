using TaskManager.Application.ViewModels.Users;

namespace TaskManager.Application.Interfaces.UseCases.Auth;

public interface IGetMeUseCase
{
    Task<UserViewModel> Execute(Guid userId);
}
