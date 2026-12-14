namespace InventarisKu.Api.Models;

/// <summary>Kategori barang, misalnya Elektronik atau Alat Tulis.</summary>
public class Kategori
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string? Deskripsi { get; set; }

    public ICollection<Produk> Produk { get; set; } = new List<Produk>();
}
