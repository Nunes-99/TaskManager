using TaskManager.Application.ViewModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IConsultarHistoricoTaskUseCase
{
    Task<List<TaskHistoryViewModel>> Execute(Guid taskId);
}
