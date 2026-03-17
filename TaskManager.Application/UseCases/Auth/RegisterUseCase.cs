using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.Interfaces.Services;
using TaskManager.Application.Interfaces.UseCases.Auth;
using TaskManager.Application.ViewModels.Auth;
using TaskManager.Application.ViewModels.Users;
using TaskManager.Core.Entities.Users;
using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Users;

namespace TaskManager.Application.UseCases.Auth;

public class RegisterUseCase : IRegisterUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public RegisterUseCase(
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

    public async Task<AuthResponseViewModel> Execute(RegisterInputModel inputModel)
    {
        inputModel.Validar();

        var existing = await _userRepository.GetByEmail(inputModel.Email);
        if (existing != null)
            throw new DomainException("Email já cadastrado.");

        var passwordHash = BCrypt.Net.BCrypt.HashPassword(inputModel.Password);
        var user = new User(inputModel.Name, inputModel.Email, passwordHash, UserRole.User);

        _userRepository.Create(user);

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
