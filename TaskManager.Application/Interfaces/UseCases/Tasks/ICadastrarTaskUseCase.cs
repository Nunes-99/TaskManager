using TaskManager.Application.InputModels.Tasks;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface ICadastrarTaskUseCase
{
    Task<Guid> Execute(TaskInputModel inputModel, Guid userId, bool isAdmin);
}
