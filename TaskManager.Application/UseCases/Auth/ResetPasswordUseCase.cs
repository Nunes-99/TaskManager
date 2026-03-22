using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class ResetPasswordUseCase : IResetPasswordUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ResetPasswordUseCase(IUserRepository userRepository, IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(ResetPasswordInputModel inputModel)
    {
        inputModel.Validar();

        var user = await _userRepository.GetByPasswordResetToken(inputModel.Token)
            ?? throw new DomainException("Token inválido ou expirado.");

        if (!user.ValidatePasswordResetToken(inputModel.Token))
            throw new DomainException("Token inválido ou expirado.");

        var newHash = BCrypt.Net.BCrypt.HashPassword(inputModel.NewPassword);
        user.ResetPassword(newHash);

        _userRepository.Update(user);
        await _unitOfWork.SaveChangesAsync();
    }
}
