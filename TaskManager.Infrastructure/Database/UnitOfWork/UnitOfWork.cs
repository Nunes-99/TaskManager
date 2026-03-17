using TaskManager.Core.Interfaces.Database;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.UnitOfWork;

public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
    private readonly DbSession _session;

    public UnitOfWork(AppDbContext context, DbSession session)
    {
        _context = context;
        _session = session;
    }

    public async Task BeginTransactionAsync()
    {
        _session.Transaction = _session.Connection.BeginTransaction();
        await _context.Database.BeginTransactionAsync();
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }

    public async Task CommitAsync()
    {
        _session.Transaction?.Commit();
        await _context.Database.CommitTransactionAsync();
    }

    public void Dispose()
    {
        _session?.Dispose();
        _context?.Dispose();
    }
}
