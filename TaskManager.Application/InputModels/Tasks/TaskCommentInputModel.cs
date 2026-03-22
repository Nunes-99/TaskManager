using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Tasks;

public class TaskCommentInputModel
{
    public string Content { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Content) || Content.Length > 2000)
            throw new DomainException("Comentário inválido (1-2000 caracteres).");
    }
}
