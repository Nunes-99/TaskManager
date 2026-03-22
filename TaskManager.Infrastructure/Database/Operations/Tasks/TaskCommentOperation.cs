using Dapper;
using TaskManager.Core.DTOs.Tasks;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;
using TaskManager.Infrastructure.Database.UnitOfWork;

namespace TaskManager.Infrastructure.Database.Operations.Tasks;

public class TaskCommentOperation : ITaskCommentOperation
{
    private readonly DbSession _session;

    public TaskCommentOperation(DbSession session)
    {
        _session = session;
    }

    public async Task<List<TaskCommentDTO>> GetByTaskId(Guid taskId)
    {
        var sql = @"
            SELECT c.Id, c.TaskId, c.UserId, u.Name as UserName,
                   c.Content, c.CreatedAt
            FROM TaskComments c
            INNER JOIN Users u ON u.Id = c.UserId
            WHERE c.TaskId = @taskId
            ORDER BY c.CreatedAt ASC";

        var items = await _session.Connection.QueryAsync<TaskCommentDTO>(
            sql, new { taskId }, _session.Transaction);

        return items.ToList();
    }
}
