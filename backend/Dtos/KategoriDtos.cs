using System.ComponentModel.DataAnnotations;

namespace InventarisKu.Api.Dtos;

public class KategoriRequest
{
    [Required(ErrorMessage = "Nama kategori wajib diisi")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Nama kategori 2-100 karakter")]
    public string Nama { get; set; } = string.Empty;

    [StringLength(255)]
    public string? Deskripsi { get; set; }
}

public class KategoriResponse
{
    public int Id { get; set; }
    public string Nama { get; set; } = string.Empty;
    public string? Deskripsi { get; set; }
    public int JumlahProduk { get; set; }
}
