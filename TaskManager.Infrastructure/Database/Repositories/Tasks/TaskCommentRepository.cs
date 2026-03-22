using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.Repositories.Tasks;

public class TaskCommentRepository : ITaskCommentRepository
{
    private readonly AppDbContext _context;

    public TaskCommentRepository(AppDbContext context)
    {
        _context = context;
    }

    public void Create(TaskComment comment)
    {
        _context.TaskComments.Add(comment);
    }
}
