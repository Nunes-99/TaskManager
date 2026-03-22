using Microsoft.EntityFrameworkCore;
using TaskManager.Core.Entities.Users;
using TaskManager.Core.Interfaces.Database.Repositories.Users;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.Repositories.Users;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _context;

    public UserRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetById(Guid id)
        => await _context.Users.FirstOrDefaultAsync(u => u.Id == id);

    public async Task<User?> GetByEmail(string email)
        => await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

    public async Task<User?> GetByPasswordResetToken(string token)
        => await _context.Users.FirstOrDefaultAsync(u => u.PasswordResetToken == token);

    public void Create(User user)
        => _context.Users.Add(user);

    public void Update(User user)
        => _context.Users.Update(user);
}
