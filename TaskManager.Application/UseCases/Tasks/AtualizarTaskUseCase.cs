using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class AtualizarTaskUseCase : IAtualizarTaskUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AtualizarTaskUseCase(ITaskRepository taskRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid id, TaskInputModel inputModel, Guid userId)
    {
        inputModel.Validar();

        var task = await _taskRepository.GetById(id)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId)
            throw new DomainException("Acesso negado.");

        task.SetProperties(inputModel.Title, inputModel.Description,
            inputModel.Priority, inputModel.DueDate);

        _taskRepository.Update(task);
        await _unitOfWork.SaveChangesAsync();
    }
}
