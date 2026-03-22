using TaskManager.Core.Entities.Users;

namespace TaskManager.Core.Interfaces.Database.Repositories.Users;

public interface IUserRepository
{
    Task<User?> GetById(Guid id);
    Task<User?> GetByEmail(string email);
    Task<User?> GetByPasswordResetToken(string token);
    void Create(User user);
    void Update(User user);
}
