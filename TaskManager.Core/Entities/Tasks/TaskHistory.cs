namespace TaskManager.Core.Entities.Tasks;

public class TaskHistory
{
    public Guid Id { get; private set; }
    public Guid TaskId { get; private set; }
    public Guid UserId { get; private set; }
    public string Field { get; private set; } = string.Empty;
    public string? OldValue { get; private set; }
    public string? NewValue { get; private set; }
    public DateTime ChangedAt { get; private set; }

    private TaskHistory() { }

    public TaskHistory(Guid taskId, Guid userId, string field, string? oldValue, string? newValue)
    {
        Id = Guid.NewGuid();
        TaskId = taskId;
        UserId = userId;
        Field = field;
        OldValue = oldValue;
        NewValue = newValue;
        ChangedAt = DateTime.UtcNow;
    }
}
