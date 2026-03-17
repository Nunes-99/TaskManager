namespace TaskManager.Application.Interfaces.UseCases.Admin;

public interface IToggleUserActiveUseCase
{
    Task Execute(Guid userId, Guid currentUserId);
}
