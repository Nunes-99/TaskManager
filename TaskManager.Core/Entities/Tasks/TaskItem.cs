using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;

namespace TaskManager.Core.Entities.Tasks;

public class TaskItem
{
    public Guid Id { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public TaskItemStatus Status { get; private set; } = TaskItemStatus.Todo;
    public TaskPriority Priority { get; private set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; private set; }
    public int SortOrder { get; private set; } = 0;
    public Guid UserId { get; private set; }
    public bool IsDeleted { get; private set; } = false;
    public DateTime CreatedAt { get; private set; }

    private TaskItem() { } // EF Core

    public TaskItem(string title, string? description, TaskPriority priority,
        DateTime? dueDate, Guid userId)
    {
        Id = Guid.NewGuid();
        Title = title;
        Description = description;
        Priority = priority;
        DueDate = dueDate;
        UserId = userId;
        CreatedAt = DateTime.UtcNow;
        Validar();
    }

    public void SetProperties(string title, string? description,
        TaskPriority priority, DateTime? dueDate)
    {
        Title = title;
        Description = description;
        Priority = priority;
        DueDate = dueDate;
        Validar();
    }

    public void UpdateStatus(TaskItemStatus status) => Status = status;
    public void UpdateSortOrder(int order) => SortOrder = order;
    public void Reassign(Guid newUserId) => UserId = newUserId;
    public void SoftDelete() => IsDeleted = true;

    private void Validar()
    {
        if (string.IsNullOrWhiteSpace(Title) || Title.Length > 200)
            throw new DomainException("Título inválido (1-200 caracteres).");
    }
}
