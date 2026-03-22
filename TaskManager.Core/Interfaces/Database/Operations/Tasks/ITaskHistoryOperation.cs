using TaskManager.Core.DTOs.Tasks;

namespace TaskManager.Core.Interfaces.Database.Operations.Tasks;

public interface ITaskHistoryOperation
{
    Task<List<TaskHistoryDTO>> GetByTaskId(Guid taskId);
}
