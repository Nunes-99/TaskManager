using Dapper;
using TaskManager.Core.DTOs.Tasks;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;
using TaskManager.Infrastructure.Database.UnitOfWork;

namespace TaskManager.Infrastructure.Database.Operations.Tasks;

public class TaskHistoryOperation : ITaskHistoryOperation
{
    private readonly DbSession _session;

    public TaskHistoryOperation(DbSession session)
    {
        _session = session;
    }

    public async Task<List<TaskHistoryDTO>> GetByTaskId(Guid taskId)
    {
        var sql = @"
            SELECT h.Id, h.TaskId, h.UserId, u.Name as UserName,
                   h.Field, h.OldValue, h.NewValue, h.ChangedAt
            FROM TaskHistories h
            INNER JOIN Users u ON u.Id = h.UserId
            WHERE h.TaskId = @taskId
            ORDER BY h.ChangedAt DESC";

        var items = await _session.Connection.QueryAsync<TaskHistoryDTO>(
            sql, new { taskId }, _session.Transaction);

        return items.ToList();
    }
}
