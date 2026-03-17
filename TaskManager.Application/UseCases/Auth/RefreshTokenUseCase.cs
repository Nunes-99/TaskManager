using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.Interfaces.Services;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Application.ViewModels.Auth;
using TaskManager.Application.ViewModels.Users;
using TaskManager.Core.Entities.Users;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class RefreshTokenUseCase : IRefreshTokenUseCase
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public RefreshTokenUseCase(
        IRefreshTokenRepository refreshTokenRepository,
        IUserRepository userRepository,
        ITokenService tokenService,
        IUnitOfWork unitOfWork)
    {
        _refreshTokenRepository = refreshTokenRepository;
        _userRepository = userRepository;
        _tokenService = tokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthResponseViewModel> Execute(RefreshInputModel inputModel)
    {
        inputModel.Validar();

        var storedToken = await _refreshTokenRepository.GetByToken(inputModel.RefreshToken)
            ?? throw new NotFoundException("Token inválido.");

        if (!storedToken.IsValid)
            throw new NotFoundException("Token expirado ou revogado.");

        storedToken.Revoke();
        _refreshTokenRepository.Update(storedToken);

        var user = await _userRepository.GetById(storedToken.UserId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        if (!user.IsActive)
            throw new DomainException("Usuário desativado.");

        var accessToken = _tokenService.GenerateAccessToken(user);
        var newRefreshTokenValue = _tokenService.GenerateRefreshToken();
        var newRefreshToken = new RefreshToken(user.Id, newRefreshTokenValue, DateTime.UtcNow.AddDays(7));
        _refreshTokenRepository.Create(newRefreshToken);

        await _unitOfWork.SaveChangesAsync();

        return new AuthResponseViewModel
        {
            AccessToken = accessToken,
            RefreshToken = newRefreshTokenValue,
            User = new UserViewModel
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role.ToString(),
                IsActive = user.IsActive,
                LastLoginAt = user.LastLoginAt
            }
        };
    }
}
