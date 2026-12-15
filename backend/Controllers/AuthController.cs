using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using InventarisKu.Api.Data;
using InventarisKu.Api.Dtos;
using InventarisKu.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace InventarisKu.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthController(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    /// <summary>Login dan menerima JWT untuk mengakses endpoint terproteksi.</summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == request.Username);
        // Akun guest khusus lihat saja: id "admin" dengan password "admin.admin".
        var isGuestLogin = request.Username == "admin" && request.Password == "admin.admin";
        if (!isGuestLogin && (user is null || !PasswordHasher.Verify(request.Password, user.PasswordHash)))
            return Unauthorized(new { message = "Username atau password salah" });
        var role = isGuestLogin ? "Guest" : user!.Role;
        var namaLengkap = isGuestLogin ? "Tamu (Guest)" : user!.NamaLengkap;

        var expireMinutes = _config.GetValue<int>("Jwt:ExpireMinutes", 120);
        var expiresAt = DateTime.UtcNow.AddMinutes(expireMinutes);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, isGuestLogin ? "0" : user!.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.UniqueName, user.Username),
            new Claim(ClaimTypes.Name, namaLengkap),
            new Claim(ClaimTypes.Role, role)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: expiresAt,
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return Ok(new LoginResponse
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Username = request.Username,
            NamaLengkap = namaLengkap,
            Role = role,
            ExpiresAt = expiresAt
        });
    }
}
