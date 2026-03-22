namespace TaskManager.Application.ViewModels.Tasks;

public class TaskHistoryViewModel
{
    public Guid Id { get; set; }
    public Guid TaskId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Field { get; set; } = string.Empty;
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTime ChangedAt { get; set; }
}
