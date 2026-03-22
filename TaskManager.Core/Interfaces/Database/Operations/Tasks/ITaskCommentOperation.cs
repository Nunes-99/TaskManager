using TaskManager.Core.DTOs.Tasks;

namespace TaskManager.Core.Interfaces.Database.Operations.Tasks;

public interface ITaskCommentOperation
{
    Task<List<TaskCommentDTO>> GetByTaskId(Guid taskId);
}
