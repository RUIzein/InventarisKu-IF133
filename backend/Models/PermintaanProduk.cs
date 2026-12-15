namespace InventarisKu.Api.Models;

/// <summary>Permintaan penambahan produk dari guest, menunggu persetujuan (ACC) administrator.</summary>
public class PermintaanProduk
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string Kode { get; set; } = string.Empty;
    public int Stok { get; set; }
    public decimal Harga { get; set; }
    public string? Deskripsi { get; set; }
    public string Status { get; set; } = "Menunggu"; // Menunggu | Disetujui | Ditolak
    public string DiajukanOleh { get; set; } = string.Empty;
    public DateTime DibuatPada { get; set; } = DateTime.UtcNow;

    public int KategoriId { get; set; }
    public Kategori? Kategori { get; set; }
}
