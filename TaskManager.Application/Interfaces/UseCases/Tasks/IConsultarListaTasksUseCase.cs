using TaskManager.Application.ViewModels.Shared;
using TaskManager.Application.ViewModels.Tasks;
using TaskManager.Core.Enums;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IConsultarListaTasksUseCase
{
    Task<PagedResultViewModel<TaskViewModel>> Execute(
        Guid userId, bool isAdmin, int page, int pageSize,
        TaskItemStatus? status, TaskPriority? priority,
        string? search = null, Guid? filterUserId = null);
}
