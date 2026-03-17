using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class CadastrarTaskUseCase : ICadastrarTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CadastrarTaskUseCase(ITaskRepository taskRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Execute(TaskInputModel inputModel, Guid userId)
    {
        inputModel.Validar();

        var task = new TaskItem(inputModel.Title, inputModel.Description,
            inputModel.Priority, inputModel.DueDate, userId);

        _taskRepository.Create(task);
        await _unitOfWork.SaveChangesAsync();

        return task.Id;
    }
}
