using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Application.ViewModels.Users;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class GetMeUseCase : IGetMeUseCase
{
    private readonly IUserRepository _userRepository;

    public GetMeUseCase(IUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<UserViewModel> Execute(Guid userId)
    {
        var user = await _userRepository.GetById(userId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        return new UserViewModel
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            IsActive = user.IsActive,
            LastLoginAt = user.LastLoginAt
        };
    }
}
