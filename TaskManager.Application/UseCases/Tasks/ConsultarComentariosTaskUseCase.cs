using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Application.ViewModels.Tasks;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class ConsultarComentariosTaskUseCase : IConsultarComentariosTaskUseCase
{
    private readonly ITaskCommentOperation _taskCommentOperation;

    public ConsultarComentariosTaskUseCase(ITaskCommentOperation taskCommentOperation)
    {
        _taskCommentOperation = taskCommentOperation;
    }

    public async Task<List<TaskCommentViewModel>> Execute(Guid taskId)
    {
        var items = await _taskCommentOperation.GetByTaskId(taskId);
        return items.Select(c => new TaskCommentViewModel
        {
            Id = c.Id,
            UserName = c.UserName,
            Content = c.Content,
            CreatedAt = c.CreatedAt
        }).ToList();
    }
}
