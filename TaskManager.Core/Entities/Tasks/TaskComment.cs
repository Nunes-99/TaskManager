using TaskManager.Core.Exceptions;

namespace TaskManager.Core.Entities.Tasks;

public class TaskComment
{
    public Guid Id { get; private set; }
    public Guid TaskId { get; private set; }
    public Guid UserId { get; private set; }
    public string Content { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }

    private TaskComment() { }

    public TaskComment(Guid taskId, Guid userId, string content)
    {
        if (string.IsNullOrWhiteSpace(content) || content.Length > 2000)
            throw new DomainException("Comentário inválido (1-2000 caracteres).");

        Id = Guid.NewGuid();
        TaskId = taskId;
        UserId = userId;
        Content = content;
        CreatedAt = DateTime.UtcNow;
    }
}
