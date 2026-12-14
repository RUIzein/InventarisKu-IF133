using System.ComponentModel.DataAnnotations;

namespace InventarisKu.Api.Dtos;

public class ProdukRequest
{
    [Required(ErrorMessage = "Nama produk wajib diisi")]
    [StringLength(150, MinimumLength = 2, ErrorMessage = "Nama produk 2-150 karakter")]
    public string Nama { get; set; } = string.Empty;

    [Required(ErrorMessage = "Kode produk wajib diisi")]
    [StringLength(30, MinimumLength = 2, ErrorMessage = "Kode produk 2-30 karakter")]
    public string Kode { get; set; } = string.Empty;

    [Range(0, 100000, ErrorMessage = "Stok tidak boleh negatif")]
    public int Stok { get; set; }

    [Range(0, 1000000000, ErrorMessage = "Harga tidak boleh negatif")]
    public decimal Harga { get; set; }

    [StringLength(500)]
    public string? Deskripsi { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Kategori wajib dipilih")]
    public int KategoriId { get; set; }
}

public class ProdukResponse
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string Kode { get; set; } = string.Empty;
    public int Stok { get; set; }
    public decimal Harga { get; set; }
    public string? Deskripsi { get; set; }
    public int KategoriId { get; set; }
    public string KategoriNama { get; set; } = string.Empty;
    public DateTime DibuatPada { get; set; }
}
