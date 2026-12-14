export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  namaLengkap: string;
  role: string;
  expiresAt: string;
}

export interface Kategori {
  id: number;
  nama: string;
  deskripsi?: string;
  jumlahProduk: number;
}

export interface Produk {
  id: number;
  nama: string;
  kode: string;
  stok: number;
  harga: number;
  deskripsi?: string;
  kategoriId: number;
  kategoriNama: string;
  dibuatPada: string;
}

export interface ProdukRequest {
  nama: string;
  kode: string;
  stok: number;
  harga: number;
  deskripsi?: string;
  kategoriId: number;
}

export interface KategoriRequest {
  nama: string;
  deskripsi?: string;
}
