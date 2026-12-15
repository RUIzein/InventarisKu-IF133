using InventarisKu.Api.Models;
using InventarisKu.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace InventarisKu.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Kategori> Kategori => Set<Kategori>();
    public DbSet<Produk> Produk => Set<Produk>();
    public DbSet<PermintaanProduk> PermintaanProduk => Set<PermintaanProduk>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Username unik, kode produk unik.
        modelBuilder.Entity<User>().HasIndex(u => u.Username).IsUnique();
        modelBuilder.Entity<Produk>().HasIndex(p => p.Kode).IsUnique();
        modelBuilder.Entity<Produk>().Property(p => p.Harga).HasColumnType("TEXT");
        modelBuilder.Entity<PermintaanProduk>().Property(p => p.Harga).HasColumnType("TEXT");

        // Relasi Kategori 1-N Produk; kategori tidak bisa dihapus selama masih dipakai.
        modelBuilder.Entity<Produk>()
            .HasOne(p => p.Kategori)
            .WithMany(k => k.Produk)
            .HasForeignKey(p => p.KategoriId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<PermintaanProduk>()
            .HasOne(p => p.Kategori)
            .WithMany()
            .HasForeignKey(p => p.KategoriId)
            .OnDelete(DeleteBehavior.Restrict);

        // Seed data untuk demo: user admin (password: admin123), kategori, dan produk contoh.
        modelBuilder.Entity<User>().HasData(new User
        {
            Id = 1,
            Username = "admin",
            PasswordHash = PasswordHasher.Hash("admin123"),
            NamaLengkap = "Administrator",
            Role = "Admin"
        }, new User
        {
            Id = 2,
            Username = "guest",
            PasswordHash = PasswordHasher.Hash("guest123"),
            NamaLengkap = "Tamu (Guest)",
            Role = "Guest"
        });

        modelBuilder.Entity<Kategori>().HasData(
            new Kategori { Id = 1, Nama = "Elektronik", Deskripsi = "Perangkat elektronik kantor" },
            new Kategori { Id = 2, Nama = "Alat Tulis", Deskripsi = "Perlengkapan tulis dan kertas" },
            new Kategori { Id = 3, Nama = "Furnitur", Deskripsi = "Meja, kursi, dan lemari" }
        );

        modelBuilder.Entity<Produk>().HasData(
            new Produk { Id = 1, Nama = "Laptop Lenovo ThinkPad", Kode = "ELK-001", Stok = 12, Harga = 8500000m, Deskripsi = "Laptop untuk staf", KategoriId = 1, DibuatPada = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Produk { Id = 2, Nama = "Mouse Wireless", Kode = "ELK-002", Stok = 40, Harga = 150000m, Deskripsi = "Mouse nirkabel 2.4GHz", KategoriId = 1, DibuatPada = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Produk { Id = 3, Nama = "Kertas A4 80gsm", Kode = "ATK-001", Stok = 100, Harga = 55000m, Deskripsi = "Kertas A4 per rim", KategoriId = 2, DibuatPada = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Produk { Id = 4, Nama = "Kursi Kantor", Kode = "FRN-001", Stok = 20, Harga = 750000m, Deskripsi = "Kursi ergonomis", KategoriId = 3, DibuatPada = new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
