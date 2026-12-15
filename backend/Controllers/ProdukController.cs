using InventarisKu.Api.Data;
using InventarisKu.Api.Dtos;
using InventarisKu.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InventarisKu.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProdukController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProdukController(AppDbContext db) => _db = db;

    private static ProdukResponse ToResponse(Produk p) => new()
    {
        Id = p.Id,
        Nama = p.Nama,
        Kode = p.Kode,
        Stok = p.Stok,
        Harga = p.Harga,
        Deskripsi = p.Deskripsi,
        KategoriId = p.KategoriId,
        KategoriNama = p.Kategori?.Nama ?? string.Empty,
        DibuatPada = p.DibuatPada
    };

    /// <summary>Daftar produk. Query opsional: ?search=kata&amp;kategoriId=1</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProdukResponse>>> GetAll(
        [FromQuery] string? search, [FromQuery] int? kategoriId)
    {
        var query = _db.Produk.Include(p => p.Kategori).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p => p.Nama.Contains(search) || p.Kode.Contains(search));

        if (kategoriId.HasValue)
            query = query.Where(p => p.KategoriId == kategoriId.Value);

        var data = await query.OrderBy(p => p.Nama).ToListAsync();
        return Ok(data.Select(ToResponse));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProdukResponse>> GetById(int id)
    {
        var produk = await _db.Produk.Include(p => p.Kategori).FirstOrDefaultAsync(p => p.Id == id);
        if (produk is null)
            return NotFound(new { message = $"Produk dengan id {id} tidak ditemukan" });

        return Ok(ToResponse(produk));
    }

    [Authorize(Roles = "Admin")]

    [HttpPost]
    public async Task<ActionResult<ProdukResponse>> Create([FromBody] ProdukRequest request)
    {
        if (!await _db.Kategori.AnyAsync(k => k.Id == request.KategoriId))
            return BadRequest(new { message = "Kategori tidak ditemukan" });

        if (await _db.Produk.AnyAsync(p => p.Kode == request.Kode))
            return BadRequest(new { message = $"Kode produk {request.Kode} sudah dipakai" });

        var produk = new Produk
        {
            Nama = request.Nama.Trim(),
            Kode = request.Kode.Trim(),
            Stok = request.Stok,
            Harga = request.Harga,
            Deskripsi = request.Deskripsi,
            KategoriId = request.KategoriId,
            DibuatPada = DateTime.UtcNow
        };

        _db.Produk.Add(produk);
        await _db.SaveChangesAsync();
        await _db.Entry(produk).Reference(p => p.Kategori).LoadAsync();

        return CreatedAtAction(nameof(GetById), new { id = produk.Id }, ToResponse(produk));
    }

    [Authorize(Roles = "Admin")]

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProdukRequest request)
    {
        var produk = await _db.Produk.FindAsync(id);
        if (produk is null)
            return NotFound(new { message = $"Produk dengan id {id} tidak ditemukan" });

        if (!await _db.Kategori.AnyAsync(k => k.Id == request.KategoriId))
            return BadRequest(new { message = "Kategori tidak ditemukan" });

        if (await _db.Produk.AnyAsync(p => p.Kode == request.Kode && p.Id != id))
            return BadRequest(new { message = $"Kode produk {request.Kode} sudah dipakai" });

        produk.Nama = request.Nama.Trim();
        produk.Kode = request.Kode.Trim();
        produk.Stok = request.Stok;
        produk.Harga = request.Harga;
        produk.Deskripsi = request.Deskripsi;
        produk.KategoriId = request.KategoriId;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var produk = await _db.Produk.FindAsync(id);
        if (produk is null)
            return NotFound(new { message = $"Produk dengan id {id} tidak ditemukan" });

        _db.Produk.Remove(produk);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
