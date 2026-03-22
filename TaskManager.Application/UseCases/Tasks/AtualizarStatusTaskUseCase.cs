using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class AtualizarStatusTaskUseCase : IAtualizarStatusTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskHistoryRepository _taskHistoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AtualizarStatusTaskUseCase(ITaskRepository taskRepository,
        ITaskHistoryRepository taskHistoryRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _taskHistoryRepository = taskHistoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid id, UpdateStatusInputModel inputModel, Guid userId, bool isAdmin)
    {
        inputModel.Validar();

        var task = await _taskRepository.GetById(id)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId && !isAdmin)
            throw new DomainException("Acesso negado.");

        var oldStatus = task.Status.ToString();
        task.UpdateStatus(inputModel.Status);

        _taskRepository.Update(task);

        var history = new TaskHistory(id, userId, "Status", oldStatus, inputModel.Status.ToString());
        _taskHistoryRepository.CreateRange(new[] { history });

        await _unitOfWork.SaveChangesAsync();
    }
}
