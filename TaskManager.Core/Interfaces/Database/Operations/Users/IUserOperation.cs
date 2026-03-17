using TaskManager.Core.DTOs.Shared;
using TaskManager.Core.DTOs.Users;

namespace TaskManager.Core.Interfaces.Database.Operations.Users;

public interface IUserOperation
{
    Task<PagedResultDTO<UserDTO>> GetAll(int page, int pageSize);
}
