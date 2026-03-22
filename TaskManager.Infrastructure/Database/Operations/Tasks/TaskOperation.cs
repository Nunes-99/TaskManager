using Dapper;
using TaskManager.Core.DTOs.Shared;
using TaskManager.Core.DTOs.Tasks;
using TaskManager.Core.Enums;
using TaskManager.Core.Interfaces.Database.Operations.Tasks;
using TaskManager.Infrastructure.Database.UnitOfWork;

namespace TaskManager.Infrastructure.Database.Operations.Tasks;

public class TaskOperation : ITaskOperation
{
    private readonly DbSession _session;

    public TaskOperation(DbSession session)
    {
        _session = session;
    }

    public async Task<PagedResultDTO<TaskDTO>> GetAll(Guid userId, bool isAdmin,
        int page, int pageSize, TaskItemStatus? status, TaskPriority? priority,
        string? search = null, Guid? filterUserId = null)
    {
        var where = "WHERE t.IsDeleted = 0";
        if (!isAdmin)
            where += " AND t.UserId = @userId";
        if (status.HasValue)
            where += " AND t.Status = @status";
        if (priority.HasValue)
            where += " AND t.Priority = @priority";
        if (!string.IsNullOrWhiteSpace(search))
            where += " AND (t.Title LIKE @search OR t.Description LIKE @search)";
        if (isAdmin && filterUserId.HasValue)
            where += " AND t.UserId = @filterUserId";

        var searchParam = !string.IsNullOrWhiteSpace(search) ? $"%{search}%" : null;

        var countSql = $"SELECT COUNT(*) FROM Tasks t {where}";
        var totalCount = await _session.Connection.ExecuteScalarAsync<int>(
            countSql,
            new { userId, status = status?.ToString(), priority = priority?.ToString(), search = searchParam, filterUserId },
            _session.Transaction);

        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

        var sql = $@"
            SELECT t.Id, t.Title, t.Description, t.Status, t.Priority,
                   t.DueDate, t.SortOrder, t.UserId, u.Name as UserName, t.CreatedAt
            FROM Tasks t
            INNER JOIN Users u ON u.Id = t.UserId
            {where}
            ORDER BY t.SortOrder, t.CreatedAt DESC
            LIMIT @pageSize OFFSET @offset";

        var items = await _session.Connection.QueryAsync<TaskDTO>(
            sql,
            new
            {
                userId,
                status = status?.ToString(),
                priority = priority?.ToString(),
                search = searchParam,
                filterUserId,
                offset = (page - 1) * pageSize,
                pageSize
            },
            _session.Transaction);

        return new PagedResultDTO<TaskDTO>
        {
            Items = items.ToList(),
            TotalCount = totalCount,
            CurrentPage = page,
            TotalPages = totalPages
        };
    }
}
