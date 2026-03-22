using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Application.ViewModels.Tasks;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class ConsultarHistoricoTaskUseCase : IConsultarHistoricoTaskUseCase
{
    private readonly ITaskHistoryOperation _taskHistoryOperation;

    public ConsultarHistoricoTaskUseCase(ITaskHistoryOperation taskHistoryOperation)
    {
        _taskHistoryOperation = taskHistoryOperation;
    }

    public async Task<List<TaskHistoryViewModel>> Execute(Guid taskId)
    {
        var items = await _taskHistoryOperation.GetByTaskId(taskId);
        return items.Select(h => new TaskHistoryViewModel
        {
            Id = h.Id,
            TaskId = h.TaskId,
            UserName = h.UserName,
            Field = h.Field,
            OldValue = h.OldValue,
            NewValue = h.NewValue,
            ChangedAt = h.ChangedAt
        }).ToList();
    }
}
