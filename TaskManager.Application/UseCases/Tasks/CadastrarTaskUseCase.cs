using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class CadastrarTaskUseCase : ICadastrarTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskHistoryRepository _taskHistoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CadastrarTaskUseCase(ITaskRepository taskRepository,
        ITaskHistoryRepository taskHistoryRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _taskHistoryRepository = taskHistoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Execute(TaskInputModel inputModel, Guid userId, bool isAdmin)
    {
        inputModel.Validar();

        var targetUserId = userId;
        if (isAdmin && inputModel.AssignedUserId.HasValue)
            targetUserId = inputModel.AssignedUserId.Value;

        var task = new TaskItem(inputModel.Title, inputModel.Description,
            inputModel.Priority, inputModel.DueDate, targetUserId);

        _taskRepository.Create(task);

        var history = new TaskHistory(task.Id, userId, "Criação", null, "Tarefa criada");
        _taskHistoryRepository.CreateRange(new[] { history });

        await _unitOfWork.SaveChangesAsync();

        return task.Id;
    }
}
