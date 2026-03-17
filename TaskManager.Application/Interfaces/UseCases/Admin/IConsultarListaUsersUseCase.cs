using TaskManager.Application.ViewModels.Shared;
using TaskManager.Application.ViewModels.Users;

namespace TaskManager.Application.Interfaces.UseCases.Admin;

public interface IConsultarListaUsersUseCase
{
    Task<PagedResultViewModel<UserViewModel>> Execute(int page, int pageSize);
}
