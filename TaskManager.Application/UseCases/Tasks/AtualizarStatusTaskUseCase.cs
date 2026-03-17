using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class AtualizarStatusTaskUseCase : IAtualizarStatusTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AtualizarStatusTaskUseCase(ITaskRepository taskRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid id, UpdateStatusInputModel inputModel, Guid userId)
    {
        inputModel.Validar();

        var task = await _taskRepository.GetById(id)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId)
            throw new DomainException("Acesso negado.");

        task.UpdateStatus(inputModel.Status);
        _taskRepository.Update(task);
        await _unitOfWork.SaveChangesAsync();
    }
}
