using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class ReorderTasksUseCase : IReorderTasksUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUnitOfWork _unitOfWork;

    public ReorderTasksUseCase(ITaskRepository taskRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(ReorderInputModel inputModel, Guid userId)
    {
        inputModel.Validar();

        var tasks = new Dictionary<Guid, Core.Entities.Tasks.TaskItem>();
        foreach (var id in inputModel.TaskIds)
        {
            var task = await _taskRepository.GetById(id)
                ?? throw new NotFoundException($"Tarefa {id} não encontrada.");
            if (task.UserId != userId)
                throw new DomainException("Acesso negado.");
            tasks[id] = task;
        }

        for (int i = 0; i < inputModel.TaskIds.Count; i++)
        {
            tasks[inputModel.TaskIds[i]].UpdateSortOrder(i);
            _taskRepository.Update(tasks[inputModel.TaskIds[i]]);
        }

        await _unitOfWork.SaveChangesAsync();
    }
}
