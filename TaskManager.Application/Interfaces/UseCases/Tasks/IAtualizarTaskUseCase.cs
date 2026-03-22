using TaskManager.Application.InputModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IAtualizarTaskUseCase
{
    Task Execute(Guid id, TaskInputModel inputModel, Guid userId, bool isAdmin);
}
