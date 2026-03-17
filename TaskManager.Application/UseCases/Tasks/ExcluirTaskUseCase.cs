using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class ExcluirTaskUseCase : IExcluirTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ExcluirTaskUseCase(ITaskRepository taskRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid id, Guid userId, UserRole role)
    {
        var task = await _taskRepository.GetById(id)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId && role != UserRole.Admin)
            throw new DomainException("Acesso negado.");

        if (role == UserRole.Admin)
        {
            _taskRepository.Delete(task);
        }
        else
        {
            task.SoftDelete();
            _taskRepository.Update(task);
        }

        await _unitOfWork.SaveChangesAsync();
    }
}
