using System.Security.Claims;
using InventarisKu.Api.Data;
using InventarisKu.Api.Dtos;
using InventarisKu.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InventarisKu.Api.Controllers;

/// <summary>
/// Alur persetujuan: guest mengajukan penambahan produk, administrator menyetujui (ACC) atau menolak.
/// </summary>
[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PermintaanController : ControllerBase
{
    private readonly AppDbContext _db;

    public PermintaanController(AppDbContext db) => _db = db;

    private static PermintaanResponse ToResponse(PermintaanProduk p) => new()
    {
        Id = p.Id,
        Nama = p.Nama,
        Kode = p.Kode,
        Stok = p.Stok,
        Harga = p.Harga,
        Deskripsi = p.Deskripsi,
        KategoriId = p.KategoriId,
        KategoriNama = p.Kategori?.Nama ?? string.Empty,
        Status = p.Status,
        DiajukanOleh = p.DiajukanOleh,
        DibuatPada = p.DibuatPada
    };

    /// <summary>Guest (atau user login mana pun) mengajukan penambahan produk; status awal Menunggu.</summary>
    [HttpPost]
    public async Task<ActionResult<PermintaanResponse>> Create([FromBody] ProdukRequest request)
    {
        if (!await _db.Kategori.AnyAsync(k => k.Id == request.KategoriId))
            return BadRequest(new { message = "Kategori tidak ditemukan" });

        if (await _db.Produk.AnyAsync(p => p.Kode == request.Kode))
            return BadRequest(new { message = $"Kode produk {request.Kode} sudah dipakai" });

        var permintaan = new PermintaanProduk
        {
            Nama = request.Nama.Trim(),
            Kode = request.Kode.Trim(),
            Stok = request.Stok,
            Harga = request.Harga,
            Deskripsi = request.Deskripsi,
            KategoriId = request.KategoriId,
            Status = "Menunggu",
            DiajukanOleh = User.FindFirstValue(ClaimTypes.Name) ?? User.Identity?.Name ?? "Guest",
            DibuatPada = DateTime.UtcNow
        };

        _db.PermintaanProduk.Add(permintaan);
        await _db.SaveChangesAsync();
        await _db.Entry(permintaan).Reference(p => p.Kategori).LoadAsync();

        return CreatedAtAction(nameof(GetAll), new { id = permintaan.Id }, ToResponse(permintaan));
    }

    /// <summary>Daftar semua permintaan, terbaru dulu (khusus administrator).</summary>
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IEnumerable<PermintaanResponse>>> GetAll()
    {
        var data = await _db.PermintaanProduk
            .Include(p => p.Kategori)
            .OrderByDescending(p => p.DibuatPada)
            .ThenByDescending(p => p.Id)
            .ToListAsync();
        return Ok(data.Select(ToResponse));
    }

    /// <summary>Jumlah permintaan yang masih menunggu persetujuan, untuk badge notifikasi admin.</summary>
    [HttpGet("jumlah-menunggu")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> JumlahMenunggu()
    {
        var jumlah = await _db.PermintaanProduk.CountAsync(p => p.Status == "Menunggu");
        return Ok(new { jumlah });
    }

    /// <summary>Administrator menyetujui (ACC): produk asli dibuat dari permintaan ini.</summary>
    [HttpPost("{id:int}/setujui")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Setujui(int id)
    {
        var permintaan = await _db.PermintaanProduk.FindAsync(id);
        if (permintaan is null)
            return NotFound(new { message = $"Permintaan dengan id {id} tidak ditemukan" });

        if (permintaan.Status != "Menunggu")
            return BadRequest(new { message = $"Permintaan sudah {permintaan.Status.ToLowerInvariant()}" });

        if (await _db.Produk.AnyAsync(p => p.Kode == permintaan.Kode))
            return BadRequest(new { message = $"Kode produk {permintaan.Kode} sudah dipakai, permintaan tidak bisa disetujui" });

        _db.Produk.Add(new Produk
        {
            Nama = permintaan.Nama,
            Kode = permintaan.Kode,
            Stok = permintaan.Stok,
            Harga = permintaan.Harga,
            Deskripsi = permintaan.Deskripsi,
            KategoriId = permintaan.KategoriId,
            DibuatPada = DateTime.UtcNow
        });
        permintaan.Status = "Disetujui";
        await _db.SaveChangesAsync();

        return Ok(new { message = $"Produk {permintaan.Nama} disetujui dan ditambahkan ke inventaris" });
    }

    /// <summary>Administrator menolak permintaan.</summary>
    [HttpPost("{id:int}/tolak")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Tolak(int id)
    {
        var permintaan = await _db.PermintaanProduk.FindAsync(id);
        if (permintaan is null)
            return NotFound(new { message = $"Permintaan dengan id {id} tidak ditemukan" });

        if (permintaan.Status != "Menunggu")
            return BadRequest(new { message = $"Permintaan sudah {permintaan.Status.ToLowerInvariant()}" });

        permintaan.Status = "Ditolak";
        await _db.SaveChangesAsync();

        return Ok(new { message = $"Permintaan produk {permintaan.Nama} ditolak" });
    }
}
