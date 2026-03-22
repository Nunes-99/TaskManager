using TaskManager.Core.DTOs.Shared;
using TaskManager.Core.DTOs.Tasks;
using TaskManager.Core.Enums;

namespace TaskManager.Core.Interfaces.Database.Operations.Tasks;

public interface ITaskOperation
{
    Task<PagedResultDTO<TaskDTO>> GetAll(Guid userId, bool isAdmin,
        int page, int pageSize,
        TaskItemStatus? status, TaskPriority? priority,
        string? search = null, Guid? filterUserId = null);
}
