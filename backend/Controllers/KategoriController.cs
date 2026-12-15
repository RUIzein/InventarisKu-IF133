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
public class KategoriController : ControllerBase
{
    private readonly AppDbContext _db;

    public KategoriController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<KategoriResponse>>> GetAll()
    {
        var data = await _db.Kategori
            .OrderBy(k => k.Nama)
            .Select(k => new KategoriResponse
            {
                Id = k.Id,
                Nama = k.Nama,
                Deskripsi = k.Deskripsi,
                JumlahProduk = k.Produk.Count
            })
            .ToListAsync();
        return Ok(data);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<KategoriResponse>> GetById(int id)
    {
        var kategori = await _db.Kategori.Include(k => k.Produk).FirstOrDefaultAsync(k => k.Id == id);
        if (kategori is null)
            return NotFound(new { message = $"Kategori dengan id {id} tidak ditemukan" });

        return Ok(new KategoriResponse
        {
            Id = kategori.Id,
            Nama = kategori.Nama,
            Deskripsi = kategori.Deskripsi,
            JumlahProduk = kategori.Produk.Count
        });
    }

    [Authorize(Roles = "Admin")]

    [HttpPost]
    public async Task<ActionResult<KategoriResponse>> Create([FromBody] KategoriRequest request)
    {
        var kategori = new Kategori { Nama = request.Nama.Trim(), Deskripsi = request.Deskripsi };
        _db.Kategori.Add(kategori);
        await _db.SaveChangesAsync();

        var response = new KategoriResponse
        {
            Id = kategori.Id,
            Nama = kategori.Nama,
            Deskripsi = kategori.Deskripsi,
            JumlahProduk = 0
        };
        return CreatedAtAction(nameof(GetById), new { id = kategori.Id }, response);
    }

    [Authorize(Roles = "Admin")]

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] KategoriRequest request)
    {
        var kategori = await _db.Kategori.FindAsync(id);
        if (kategori is null)
            return NotFound(new { message = $"Kategori dengan id {id} tidak ditemukan" });

        kategori.Nama = request.Nama.Trim();
        kategori.Deskripsi = request.Deskripsi;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var kategori = await _db.Kategori.Include(k => k.Produk).FirstOrDefaultAsync(k => k.Id == id);
        if (kategori is null)
            return NotFound(new { message = $"Kategori dengan id {id} tidak ditemukan" });

        if (kategori.Produk.Count > 0)
            return BadRequest(new { message = "Kategori masih dipakai produk, hapus atau pindahkan produknya dulu" });

        _db.Kategori.Remove(kategori);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
