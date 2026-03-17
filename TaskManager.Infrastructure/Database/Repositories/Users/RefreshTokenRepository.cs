using Microsoft.EntityFrameworkCore;
using TaskManager.Core.Entities.Users;
using TaskManager.Core.Interfaces.Database.Repositories.Users;
using TaskManager.Infrastructure.Database.Context;

namespace TaskManager.Infrastructure.Database.Repositories.Users;

public class RefreshTokenRepository : IRefreshTokenRepository
{
    private readonly AppDbContext _context;

    public RefreshTokenRepository(AppDbContext context)
    {
        _context = context;
    }

    public async Task<RefreshToken?> GetByToken(string token)
        => await _context.RefreshTokens.FirstOrDefaultAsync(t => t.Token == token);

    public void Create(RefreshToken refreshToken)
        => _context.RefreshTokens.Add(refreshToken);

    public void Update(RefreshToken refreshToken)
        => _context.RefreshTokens.Update(refreshToken);

    public async Task DeleteExpiredAndRevokedAsync()
    {
        var tokens = await _context.RefreshTokens
            .Where(t => t.IsRevoked || t.ExpiresAt < DateTime.UtcNow)
            .ToListAsync();

        _context.RefreshTokens.RemoveRange(tokens);
        await _context.SaveChangesAsync();
    }
}
