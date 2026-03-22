using TaskManager.Application.InputModels.Tasks;
using TaskManager.Application.Interfaces.UseCases.Tasks;
using TaskManager.Core.Entities.Tasks;
using TaskManager.Core.Exceptions;
using TaskManager.Core.Interfaces.Database;
using TaskManager.Core.Interfaces.Database.Repositories.Tasks;

namespace TaskManager.Application.UseCases.Tasks;

public class AdicionarComentarioUseCase : IAdicionarComentarioUseCase
{
    private readonly ITaskRepository _taskRepository;
    private readonly ITaskCommentRepository _taskCommentRepository;
    private readonly IUnitOfWork _unitOfWork;

    public AdicionarComentarioUseCase(ITaskRepository taskRepository,
        ITaskCommentRepository taskCommentRepository, IUnitOfWork unitOfWork)
    {
        _taskRepository = taskRepository;
        _taskCommentRepository = taskCommentRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(Guid taskId, TaskCommentInputModel inputModel, Guid userId, bool isAdmin)
    {
        inputModel.Validar();

        var task = await _taskRepository.GetById(taskId)
            ?? throw new NotFoundException("Tarefa não encontrada.");

        if (task.UserId != userId && !isAdmin)
            throw new DomainException("Acesso negado.");

        var comment = new TaskComment(taskId, userId, inputModel.Content);
        _taskCommentRepository.Create(comment);
        await _unitOfWork.SaveChangesAsync();
    }
}
