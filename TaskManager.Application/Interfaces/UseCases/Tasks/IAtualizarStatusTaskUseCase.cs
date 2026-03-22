using TaskManager.Application.InputModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IAtualizarStatusTaskUseCase
{
    Task Execute(Guid id, UpdateStatusInputModel inputModel, Guid userId, bool isAdmin);
}
