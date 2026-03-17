using Dapper;
using TaskManager.Core.DTOs.Shared;
using TaskManager.Core.DTOs.Users;
using TaskManager.Core.Interfaces.Database.Operations.Users;
using TaskManager.Infrastructure.Database.UnitOfWork;

namespace TaskManager.Infrastructure.Database.Operations.Users;

public class UserOperation : IUserOperation
{
    private readonly DbSession _session;

    public UserOperation(DbSession session)
    {
        _session = session;
    }

    public async Task<PagedResultDTO<UserDTO>> GetAll(int page, int pageSize)
    {
        var countSql = "SELECT COUNT(*) FROM Users";
        var totalCount = await _session.Connection.ExecuteScalarAsync<int>(
            countSql, transaction: _session.Transaction);

        var totalPages = (int)Math.Ceiling((double)totalCount / pageSize);

        var sql = @"
            SELECT Id, Name, Email, Role, IsActive, LastLoginAt, CreatedAt
            FROM Users
            ORDER BY CreatedAt DESC
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY";

        var items = await _session.Connection.QueryAsync<UserDTO>(
            sql,
            new { offset = (page - 1) * pageSize, pageSize },
            _session.Transaction);

        return new PagedResultDTO<UserDTO>
        {
            Items = items.ToList(),
            TotalCount = totalCount,
            CurrentPage = page,
            TotalPages = totalPages
        };
    }
}
