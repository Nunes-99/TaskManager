using TaskManager.Core.Enums;
using TaskManager.Core.Exceptions;

namespace TaskManager.Core.Entities.Users;

public class User
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public UserRole Role { get; private set; } = UserRole.User;
    public bool IsActive { get; private set; } = true;
    public DateTime? LastLoginAt { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private User() { } // EF Core

    public User(string name, string email, string passwordHash, UserRole role)
    {
        Id = Guid.NewGuid();
        Name = name;
        Email = email;
        PasswordHash = passwordHash;
        Role = role;
        CreatedAt = DateTime.UtcNow;
        Validar();
    }

    public void UpdateLastLogin() => LastLoginAt = DateTime.UtcNow;
    public void ToggleActive() => IsActive = !IsActive;

    private void Validar()
    {
        if (string.IsNullOrWhiteSpace(Name))
            throw new DomainException("Nome é obrigatório.");
        if (string.IsNullOrWhiteSpace(Email))
            throw new DomainException("Email é obrigatório.");
    }
}
