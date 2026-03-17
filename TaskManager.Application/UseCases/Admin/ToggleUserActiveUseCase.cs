using TaskManager.Application.Interfaces.UseCases.Admin;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Admin;

public class ToggleUserActiveUseCase : IToggleUserActiveUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ToggleUserActiveUseCase(IUserRepository userRepository, IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid userId, Guid currentUserId)
    {
        if (userId == currentUserId)
            throw new DomainException("Não é possível desativar o próprio usuário.");

        var user = await _userRepository.GetById(userId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        user.ToggleActive();
        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync();
    }
}
