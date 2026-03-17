using TaskManager.Application.Interfaces.UseCases.Admin;
using TaskManager.Application.ViewModels.Shared;
using TaskManager.Application.ViewModels.Users;
using TaskManager.Core.Interfaces.Database.Operations.Users;

namespace TaskManager.Application.UseCases.Admin;

public class ConsultarListaUsersUseCase : IConsultarListaUsersUseCase
{
    private readonly IUserOperation _userOperation;

    public ConsultarListaUsersUseCase(IUserOperation userOperation)
    {
        _userOperation = userOperation;
    }

    public async Task<PagedResultViewModel<UserViewModel>> Execute(int page, int pageSize)
    {
        var result = await _userOperation.GetAll(page, pageSize);

        return new PagedResultViewModel<UserViewModel>
        {
            Items = result.Items.Select(u => new UserViewModel
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Role = u.Role,
                IsActive = u.IsActive,
                LastLoginAt = u.LastLoginAt
            }).ToList(),
            TotalCount = result.TotalCount,
            CurrentPage = result.CurrentPage,
            TotalPages = result.TotalPages
        };
    }
}
