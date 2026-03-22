using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Enums;

namespace TaskManager.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private Guid GetUserId() => Guid.Parse(User.FindFirst("userId")!.Value);
    private bool IsAdmin() => User.IsInRole("Admin");
    private UserRole GetRole() => IsAdmin() ? UserRole.Admin : UserRole.User;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] TaskItemStatus? status = null,
        [FromQuery] TaskPriority? priority = null,
        [FromQuery] string? search = null,
        [FromQuery] Guid? userId = null,
        [FromServices] IConsultarListaTasksUseCase useCase = null!)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;
        return Ok(await useCase.Execute(GetUserId(), IsAdmin(), page, pageSize, status, priority, search, userId));
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] TaskInputModel inputModel,
        [FromServices] ICadastrarTaskUseCase useCase)
        => Created("", await useCase.Execute(inputModel, GetUserId(), IsAdmin()));

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] TaskInputModel inputModel,
        [FromServices] IAtualizarTaskUseCase useCase)
    {
        await useCase.Execute(id, inputModel, GetUserId(), IsAdmin());
        return NoContent();
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(
        Guid id,
        [FromBody] UpdateStatusInputModel inputModel,
        [FromServices] IAtualizarStatusTaskUseCase useCase)
    {
        await useCase.Execute(id, inputModel, GetUserId(), IsAdmin());
        return NoContent();
    }

    [HttpPatch("reorder")]
    public async Task<IActionResult> Reorder(
        [FromBody] ReorderInputModel inputModel,
        [FromServices] IReorderTasksUseCase useCase)
    {
        await useCase.Execute(inputModel, GetUserId());
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(
        Guid id,
        [FromServices] IExcluirTaskUseCase useCase)
    {
        await useCase.Execute(id, GetUserId(), GetRole());
        return NoContent();
    }

    [HttpGet("{id}/history")]
    public async Task<IActionResult> GetHistory(
        Guid id,
        [FromServices] IConsultarHistoricoTaskUseCase useCase)
        => Ok(await useCase.Execute(id));

    [HttpGet("{id}/comments")]
    public async Task<IActionResult> GetComments(
        Guid id,
        [FromServices] IConsultarComentariosTaskUseCase useCase)
        => Ok(await useCase.Execute(id));

    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(
        Guid id,
        [FromBody] TaskCommentInputModel inputModel,
        [FromServices] IAdicionarComentarioUseCase useCase)
    {
        await useCase.Execute(id, inputModel, GetUserId(), IsAdmin());
        return Created("", null);
    }
}
