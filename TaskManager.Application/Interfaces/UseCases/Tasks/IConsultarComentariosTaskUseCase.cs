using TaskManager.Application.ViewModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IConsultarComentariosTaskUseCase
{
    Task<List<TaskCommentViewModel>> Execute(Guid taskId);
}
