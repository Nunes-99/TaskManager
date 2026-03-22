using TaskManager.Application.InputModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IAdicionarComentarioUseCase
{
    Task Execute(Guid taskId, TaskCommentInputModel inputModel, Guid userId, bool isAdmin);
}
