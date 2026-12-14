namespace InventarisKu.Api.Models;

/// <summary>Barang inventaris. Setiap produk wajib termasuk satu kategori.</summary>
public class Produk
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string Kode { get; set; } = string.Empty;
    public int Stok { get; set; }
    public decimal Harga { get; set; }
    public string? Deskripsi { get; set; }
    public DateTime DibuatPada { get; set; } = DateTime.UtcNow;

    public int KategoriId { get; set; }
    public Kategori? Kategori { get; set; }
}
