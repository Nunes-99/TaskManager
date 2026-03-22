using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class AtualizarTaskUseCase : IAtualizarTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskHistoryRepository _taskHistoryRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AtualizarTaskUseCase(ITaskRepository taskRepository,
        ITaskHistoryRepository taskHistoryRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _taskHistoryRepository = taskHistoryRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid id, TaskInputModel inputModel, Guid userId, bool isAdmin)
    {
        inputModel.Validar();

        var task = await _taskRepository.GetById(id)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId && !isAdmin)
            throw new DomainException("Acesso negado.");

        var changes = new List<TaskHistory>();

        if (task.Title != inputModel.Title)
            changes.Add(new TaskHistory(id, userId, "Título", task.Title, inputModel.Title));
        if (task.Description != inputModel.Description)
            changes.Add(new TaskHistory(id, userId, "Descrição", task.Description, inputModel.Description));
        if (task.Priority != inputModel.Priority)
            changes.Add(new TaskHistory(id, userId, "Prioridade", task.Priority.ToString(), inputModel.Priority.ToString()));
        if (task.DueDate != inputModel.DueDate)
            changes.Add(new TaskHistory(id, userId, "Data de Vencimento",
                task.DueDate?.ToString("dd/MM/yyyy"), inputModel.DueDate?.ToString("dd/MM/yyyy")));

        if (isAdmin && inputModel.AssignedUserId.HasValue && task.UserId != inputModel.AssignedUserId.Value)
        {
            changes.Add(new TaskHistory(id, userId, "Responsável",
                task.UserId.ToString(), inputModel.AssignedUserId.Value.ToString()));
            task.Reassign(inputModel.AssignedUserId.Value);
        }

        task.SetProperties(inputModel.Title, inputModel.Description,
            inputModel.Priority, inputModel.DueDate);

        _taskRepository.Update(task);

        if (changes.Count > 0)
            _taskHistoryRepository.CreateRange(changes);

        await _unitOfWork.SaveChangesAsync();
    }
}
