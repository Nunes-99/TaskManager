namespace TaskManager.Core.Interfaces.Database;

public interface IUnitOfWork : IDisposable
{
    Task BeginTransactionAsync();
    Task SaveChangesAsync();
    Task CommitAsync();
}
