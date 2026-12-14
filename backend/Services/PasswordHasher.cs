using System.Security.Cryptography;
using System.Text;

namespace InventarisKu.Api.Services;

/// <summary>
/// Hash password sederhana (SHA-256) untuk kebutuhan demo milestone.
/// Catatan technical debt: untuk produksi gunakan BCrypt/Argon2 dengan salt.
/// </summary>
public static class PasswordHasher
{
    public static string Hash(string password)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes).ToLowerInvariant();
    }

    public static bool Verify(string password, string hash) =>
        string.Equals(Hash(password), hash, StringComparison.OrdinalIgnoreCase);
}
