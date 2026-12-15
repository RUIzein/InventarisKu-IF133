namespace InventarisKu.Api.Dtos;

public class PermintaanResponse
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string Kode { get; set; } = string.Empty;
    public int Stok { get; set; }
    public decimal Harga { get; set; }
    public string? Deskripsi { get; set; }
    public int KategoriId { get; set; }
    public string KategoriNama { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string DiajukanOleh { get; set; } = string.Empty;
    public DateTime DibuatPada { get; set; }
}
