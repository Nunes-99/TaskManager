using TaskManager.Application.InputModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IReorderTasksUseCase
{
    Task Execute(ReorderInputModel inputModel, Guid userId);
}
