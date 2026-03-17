using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class LogoutUseCase : ILogoutUseCase
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUnitOfWork _unitOfWork;

    public LogoutUseCase(IRefreshTokenRepository refreshTokenRepository, IUnitOfWork unitOfWork)
    {
        _refreshTokenRepository = refreshTokenRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(RefreshInputModel inputModel)
    {
        inputModel.Validar();

        var token = await _refreshTokenRepository.GetByToken(inputModel.RefreshToken);
        if (token != null && token.IsValid)
        {
            token.Revoke();
            _refreshTokenRepository.Update(token);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}
