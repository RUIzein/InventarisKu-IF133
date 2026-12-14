namespace InventarisKu.Api.Models;

/// <summary>Pengguna aplikasi. Password disimpan sebagai hash SHA-256 (demo milestone).</summary>
public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string NamaLengkap { get; set; } = string.Empty;
    public string Role { get; set; } = "Admin";
}
