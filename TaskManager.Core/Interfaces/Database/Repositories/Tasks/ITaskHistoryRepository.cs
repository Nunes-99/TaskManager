using TaskManager.Core.Entities.Tasks;

namespace TaskManager.Core.Interfaces.Database.Repositories.Tasks;

public interface ITaskHistoryRepository
{
    void CreateRange(IEnumerable<TaskHistory> histories);
}
