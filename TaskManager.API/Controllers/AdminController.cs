using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManager.Application.Interfaces.UseCases.Admin;

namespace TaskManager.API.Controllers;

[Authorize(Roles = "Admin")]
[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private Guid GetUserId() => Guid.Parse(User.FindFirst("userId")!.Value);

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromServices] IConsultarListaUsersUseCase useCase = null!)
        => Ok(await useCase.Execute(page, pageSize));

    [HttpPut("users/{id}/toggle-active")]
    public async Task<IActionResult> ToggleActive(
        Guid id,
        [FromServices] IToggleUserActiveUseCase useCase)
    {
        await useCase.Execute(id, GetUserId());
        return NoContent();
    }
}
