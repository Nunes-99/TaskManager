using System.Security.Claims;
using TaskManager.Core.Entities.Users;

namespace TaskManager.Application.Interfaces.Services;

public interface ITokenService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
    ClaimsPrincipal? ValidateExpiredToken(string token);
}
