using TaskManager.Application.ViewModels.Users;

namespace TaskManager.Application.ViewModels.Auth;

public class AuthResponseViewModel
{
    public string AccessToken { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public UserViewModel User { get; set; } = null!;
}
