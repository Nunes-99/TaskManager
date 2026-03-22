using TaskManager.Core.Entities.Tasks;

namespace TaskManager.Core.Interfaces.Database.Repositories.Tasks;

public interface ITaskCommentRepository
{
    void Create(TaskComment comment);
}
