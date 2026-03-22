using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.Repositories.Tasks;

public class TaskHistoryRepository : ITaskHistoryRepository
{
    private readonly AppDbContext _context;

    public TaskHistoryRepository(AppDbContext context)
    {
        _context = context;
    }

    public void CreateRange(IEnumerable<TaskHistory> histories)
    {
        _context.TaskHistories.AddRange(histories);
    }
}
