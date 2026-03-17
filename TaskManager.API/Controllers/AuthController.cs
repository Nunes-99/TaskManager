using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManager.Application.InputModels.Auth;
using TaskManager.Application.Interfaces.UseCases.Auth;

namespace TaskManager.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [HttpPost("login")]
    public async Task<IActionResult> Login(
        [FromBody] LoginInputModel inputModel,
        [FromServices] ILoginUseCase useCase)
        => Ok(await useCase.Execute(inputModel));

    [HttpPost("register")]
    public async Task<IActionResult> Register(
        [FromBody] RegisterInputModel inputModel,
        [FromServices] IRegisterUseCase useCase)
        => Created("", await useCase.Execute(inputModel));

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(
        [FromBody] RefreshInputModel inputModel,
        [FromServices] IRefreshTokenUseCase useCase)
        => Ok(await useCase.Execute(inputModel));

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshInputModel inputModel,
        [FromServices] ILogoutUseCase useCase)
    {
        await useCase.Execute(inputModel);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMe(
        [FromServices] IGetMeUseCase useCase)
    {
        var userId = Guid.Parse(User.FindFirst("userId")!.Value);
        return Ok(await useCase.Execute(userId));
    }
}
