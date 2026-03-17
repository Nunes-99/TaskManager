using TaskManager.Core.Enums;

namespace TaskManager.Application.Interfaces.UseCases.Tasks;

public interface IExcluirTaskUseCase
{
    Task Execute(Guid id, Guid userId, UserRole role);
}
