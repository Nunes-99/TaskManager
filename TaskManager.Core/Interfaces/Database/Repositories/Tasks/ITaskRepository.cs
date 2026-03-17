using TaskManager.Core.Entities.Tasks;

namespace TaskManager.Core.Interfaces.Database.Repositories.Tasks;

public interface ITaskRepository
{
    Task<TaskItem?> GetById(Guid id);
    void Create(TaskItem task);
    void Update(TaskItem task);
    void Delete(TaskItem task);
}
