using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Tasks;

public class TaskInputModel
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }
    public Guid? AssignedUserId { get; set; }

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Title) || Title.Length > 200)
            throw new DomainException("Título inválido (1-200 caracteres).");
    }
}
