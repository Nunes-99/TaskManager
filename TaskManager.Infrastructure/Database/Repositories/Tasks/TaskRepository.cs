using Microsoft.EntityFrameworkCore;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.Repositories.Tasks;

public class TaskRepository : ITaskRepository
{
    private readonly AppDbContext _context;

    public TaskRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<TaskItem?> GetById(Guid id)
        => await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id);

    public void Create(TaskItem task)
        => _context.Tasks.Add(task);

    public void Update(TaskItem task)
        => _context.Tasks.Update(task);

    public void Delete(TaskItem task)
        => _context.Tasks.Remove(task);
}
