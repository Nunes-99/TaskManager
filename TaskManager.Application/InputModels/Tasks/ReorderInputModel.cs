using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Tasks;

public class ReorderInputModel
{
    public List<Guid> TaskIds { get; set; } = [];

    public void Validar()
    {
        if (TaskIds == null || TaskIds.Count == 0)
            throw new DomainException("Lista de tarefas é obrigatória.");
    }
}
