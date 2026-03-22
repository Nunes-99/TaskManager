using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Application.ViewModels.Shared;
using TaskManager.Application.ViewModels.Tasks;
using TaskManager.Core.Enums;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class ConsultarListaTasksUseCase : IConsultarListaTasksUseCase
{
    private readonly ITaskOperation _taskOperation;

    public ConsultarListaTasksUseCase(ITaskOperation taskOperation)
    {
        _taskOperation = taskOperation;
    }

    public async Task<PagedResultViewModel<TaskViewModel>> Execute(
        Guid userId, bool isAdmin, int page, int pageSize,
        TaskItemStatus? status, TaskPriority? priority,
        string? search = null, Guid? filterUserId = null)
    {
        var result = await _taskOperation.GetAll(userId, isAdmin, page, pageSize, status, priority, search, filterUserId);

        return new PagedResultViewModel<TaskViewModel>
        {
            Items = result.Items.Select(t => new TaskViewModel
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                Status = t.Status,
                Priority = t.Priority,
                DueDate = t.DueDate,
                SortOrder = t.SortOrder,
                UserId = t.UserId,
                UserName = t.UserName,
                CreatedAt = t.CreatedAt
            }).ToList(),
            TotalCount = result.TotalCount,
            CurrentPage = result.CurrentPage,
            TotalPages = result.TotalPages
        };
    }
}
