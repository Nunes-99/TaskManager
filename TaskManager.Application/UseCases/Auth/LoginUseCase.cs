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

public class LoginUseCase : ILoginUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public LoginUseCase(
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository,
        ITokenService tokenService,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _tokenService = tokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthResponseViewModel> Execute(LoginInputModel inputModel)
    {
        inputModel.Validar();

        var user = await _userRepository.GetByEmail(inputModel.Email)
            ?? throw new DomainException("Email ou senha inválidos.");

        if (!user.IsActive)
            throw new DomainException("Usuário desativado.");

        if (!BCrypt.Net.BCrypt.Verify(inputModel.Password, user.PasswordHash))
            throw new DomainException("Email ou senha inválidos.");

        user.UpdateLastLogin();
        _userRepository.Update(user);

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshTokenValue = _tokenService.GenerateRefreshToken();
        var refreshToken = new RefreshToken(user.Id, refreshTokenValue, DateTime.UtcNow.AddDays(7));
        _refreshTokenRepository.Create(refreshToken);

        await _unitOfWork.SaveChangesAsync();

        return new AuthResponseViewModel
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenValue,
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
