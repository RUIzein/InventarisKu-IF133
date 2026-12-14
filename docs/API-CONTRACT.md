# API Contract — InventarisKu

Base URL (development): `http://localhost:5000`
Format: JSON. Endpoint terproteksi membutuhkan header `Authorization: Bearer <token>`.

## Authentication

### POST /api/auth/login

Login dan menerima JWT. Tidak membutuhkan token.

Request:

```json
{ "username": "admin", "password": "admin123" }
```

Response 200:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "username": "admin",
  "namaLengkap": "Administrator",
  "role": "Admin",
  "expiresAt": "2026-01-01T02:00:00Z"
}
```

| Status | Kondisi |
|---|---|
| 200 | Login berhasil, token diterbitkan |
| 400 | Username/password kosong (validasi) |
| 401 | Username tidak ada atau password salah |

## Kategori (JWT wajib)

### GET /api/kategori

Response 200:

```json
[
  { "id": 1, "nama": "Elektronik", "deskripsi": "Perangkat elektronik kantor", "jumlahProduk": 2 }
]
```

### GET /api/kategori/{id}

200 bila ditemukan; 404 bila tidak ada: `{ "message": "Kategori dengan id 99 tidak ditemukan" }`.

### POST /api/kategori

Request: `{ "nama": "Peralatan Dapur", "deskripsi": "Alat masak" }`
Response 201 dengan objek kategori yang dibuat; 400 bila nama kosong/terlalu pendek.

### PUT /api/kategori/{id}

Request sama seperti POST. Response 204; 404 bila id tidak ada; 400 bila validasi gagal.

### DELETE /api/kategori/{id}

Response 204; 404 bila id tidak ada; 400 bila kategori masih dipakai produk.

## Produk (JWT wajib)

### GET /api/produk?search={kata}&kategoriId={id}

Parameter query opsional: `search` (nama/kode), `kategoriId` (filter kategori).

Response 200:

```json
[
  {
    "id": 1,
    "nama": "Laptop Lenovo ThinkPad",
    "kode": "ELK-001",
    "stok": 12,
    "harga": 8500000,
    "deskripsi": "Laptop untuk staf",
    "kategoriId": 1,
    "kategoriNama": "Elektronik",
    "dibuatPada": "2026-01-01T00:00:00Z"
  }
]
```

### GET /api/produk/{id}

200 bila ditemukan; 404 bila tidak ada.

### POST /api/produk

Request:

```json
{
  "nama": "Keyboard Mekanik",
  "kode": "ELK-003",
  "stok": 25,
  "harga": 450000,
  "deskripsi": "Keyboard switch biru",
  "kategoriId": 1
}
```

| Status | Kondisi |
|---|---|
| 201 | Produk dibuat, response berisi produk + `kategoriNama` |
| 400 | Validasi gagal (nama kosong, stok/harga negatif), kategori tidak ditemukan, atau kode duplikat |
| 401 | Token tidak ada/tidak valid |

### PUT /api/produk/{id}

Request sama seperti POST. Response 204; 400 validasi/kategori/kode duplikat; 404 id tidak ada; 401 tanpa token.

### DELETE /api/produk/{id}

Response 204; 404 id tidak ada; 401 tanpa token.

## Konvensi Status Code

| Kode | Arti di API ini |
|---|---|
| 200 | Berhasil membaca data / login |
| 201 | Resource baru dibuat (POST) |
| 204 | Berhasil mengubah/menghapus, tanpa body |
| 400 | Input tidak valid atau melanggar aturan bisnis |
| 401 | Belum login / token tidak valid |
| 404 | Resource tidak ditemukan |
