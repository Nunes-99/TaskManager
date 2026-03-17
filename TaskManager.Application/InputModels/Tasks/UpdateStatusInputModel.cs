using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;

namespace TaskManager.Application.InputModels.Tasks;

public class UpdateStatusInputModel
{
    public TaskItemStatus Status { get; set; }

    public void Validar()
    {
        if (!Enum.IsDefined(typeof(TaskItemStatus), Status))
            throw new DomainException("Status inválido.");
    }
}
