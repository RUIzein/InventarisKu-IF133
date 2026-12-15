using System.Text;
using InventarisKu.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Cloud (Render/Railway) memberi port lewat environment variable PORT.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
{
    builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
}

// Database: EF Core + SQLite (file lokal, cocok untuk demo milestone).
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// Authentication: JWT Bearer.
var jwtKey = Environment.GetEnvironmentVariable("Jwt__Key")
    ?? builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException("Jwt:Key belum diatur (env Jwt__Key atau appsettings.json)");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
        };
    });
builder.Services.AddAuthorization();

// CORS: hanya origin frontend Angular saat development (http://localhost:4200).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:4200" };
builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "InventarisKu API", Version = "v1" });
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Masukkan token JWT dari POST /api/auth/login"
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Buat database + seed data otomatis saat pertama kali dijalankan (tanpa migration manual).
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    // Tabel permintaan persetujuan untuk database lama (EnsureCreated tidak menambah tabel baru).
    db.Database.ExecuteSqlRaw(@"
        CREATE TABLE IF NOT EXISTS PermintaanProduk (
            Id INTEGER NOT NULL CONSTRAINT PK_PermintaanProduk PRIMARY KEY AUTOINCREMENT,
            Nama TEXT NOT NULL,
            Kode TEXT NOT NULL,
            Stok INTEGER NOT NULL,
            Harga TEXT NOT NULL,
            Deskripsi TEXT NULL,
            Status TEXT NOT NULL,
            DiajukanOleh TEXT NOT NULL,
            DibuatPada TEXT NOT NULL,
            KategoriId INTEGER NOT NULL,
            CONSTRAINT FK_PermintaanProduk_Kategori_KategoriId FOREIGN KEY (KategoriId) REFERENCES Kategori (Id) ON DELETE RESTRICT
        );");
    // Pastikan akun guest (read-only) ada juga di database lama.
    if (!db.Users.Any(u => u.Username == "guest"))
    {
        db.Users.Add(new InventarisKu.Api.Models.User
        {
            Username = "guest",
            PasswordHash = InventarisKu.Api.Services.PasswordHasher.Hash("guest123"),
            NamaLengkap = "Tamu (Guest)",
            Role = "Guest"
        });
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Sajikan frontend Angular hasil build dari wwwroot (satu port dengan API).
app.UseDefaultFiles();
app.UseStaticFiles();

// Endpoint cek kesehatan sederhana untuk memastikan API hidup.
app.MapGet("/api/health", () => Results.Ok(new { aplikasi = "InventarisKu API", status = "berjalan" }));

// Route frontend (SPA) yang tidak dikenal API diarahkan ke index.html.
app.MapFallbackToFile("index.html");

app.Run();
