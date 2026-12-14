# InventarisKu — Tugas 5 IF133 Pemrograman .NET

**Institut Teknologi Tangerang Selatan — Fakultas Ilmu Komputer**
Presentasi Milestone Integrasi Full-Stack (Minggu 10, bobot 15%)

| Keterangan | Isi |
|---|---|
| Kelas | [Kelas] |
| Kelompok | [Nama Kelompok] |
| Anggota | [Anggota 1], [Anggota 2], [Anggota 3], [Anggota 4] |
| Repository | [tautan repository kelompok] |

## Project Overview

**InventarisKu** adalah aplikasi manajemen inventaris barang untuk membantu staf mencatat stok barang secara terpusat, menggantikan pencatatan manual yang rawan selisih. Pengguna utama adalah admin/staf gudang atau kantor.

Fitur milestone saat ini:

- Login dengan JWT; halaman aplikasi terproteksi (tanpa login diarahkan ke halaman login, API menolak request tanpa token dengan 401).
- CRUD produk end-to-end dari UI Angular sampai database SQLite, termasuk modal detail produk.
- CRUD kategori dari UI dan API (hapus kategori ditolak bila masih dipakai produk).
- Dashboard modern ala HelpDesk (sidebar navy + topbar pencarian): kartu statistik dengan sparkline dan persentase, diagram garis nilai inventaris per kategori, diagram donat distribusi stok, filter chips (Semua/Aman/Stok Rendah).
- Halaman terpisah untuk tiap menu: Dashboard, Produk, Kategori, Laporan, Tim, Modul, Tools, dan Pengaturan.
- Laporan dengan export Excel `.xlsx` dua sheet (Produk dan Ringkasan per kategori + persentase) dan cetak laporan.
- Tools: kalkulator nilai stok, cek kesehatan stok, export Excel.
- Pengaturan: info aplikasi/API serta toggle animasi dan mode ringkas tabel yang tersimpan di `localStorage`.
- Pencarian produk berdasarkan nama/kode dan filter per kategori.
- Validasi input di frontend dan backend (nama wajib, stok/harga tidak boleh negatif, kode produk unik).

## Architecture

```
[Browser] --HTTP/JSON + JWT--> [ASP.NET Core 8 Web API :5080] --EF Core--> [SQLite]
                                  |-- menyajikan frontend Angular (wwwroot)
                                  |-- API /api/... dan Swagger /swagger
   http://localhost:5080                                      inventarisku.db
```

- **Frontend**: Angular 17 + TypeScript, hasil build disalin ke `backend/wwwroot` dan disajikan backend pada port yang sama (satu port untuk UI + API). `AuthService` menyimpan token, `AuthInterceptor` menambahkan header `Authorization: Bearer`, `AuthGuard` melindungi route, `ProdukService` memanggil API dengan `HttpClient`. Export Excel memakai library `xlsx` (SheetJS).
- **Backend**: ASP.NET Core Web API dengan controller `AuthController`, `KategoriController`, `ProdukController`. DTO memisahkan kontrak API dari entity database.
- **Database**: SQLite melalui Entity Framework Core. Database dan seed data dibuat otomatis saat backend pertama kali dijalankan (`EnsureCreated`).
- **Authentication**: `POST /api/auth/login` memverifikasi username/password (hash SHA-256 untuk demo) lalu menerbitkan JWT (HMAC-SHA256, berlaku 120 menit). Endpoint kategori dan produk memakai `[Authorize]`.
- **CORS**: hanya origin `http://localhost:4200` (frontend development terpisah) yang diizinkan; pada pemakaian normal UI dan API satu origin di port 5080.

## Prerequisites

- .NET SDK 8.0
- Node.js 18+ dan npm (hanya bila ingin mengubah/membangun ulang frontend; hasil build terakhir sudah ada di `backend/wwwroot`)
- Browser modern; opsional Postman untuk pengujian API

## Run Backend (sekaligus Frontend)

```bash
cd backend
ASPNETCORE_ENVIRONMENT=Development dotnet run
```

Lalu buka **http://localhost:5080** dan login dengan akun demo di bawah. Frontend Angular hasil build disajikan backend dari `backend/wwwroot`, jadi tidak perlu menjalankan server frontend terpisah. Swagger UI tersedia di `http://localhost:5080/swagger` (mode Development). Database `inventarisku.db` beserta seed data (3 kategori, 4 produk, 1 user admin) dibuat otomatis pada run pertama.

Catatan port: backend sengaja memakai **5080** (`Urls` di `backend/appsettings.json`), karena port 5000 di macOS dipakai AirPlay Receiver dan membalas 403. `apiUrl` frontend (`frontend/src/environments/environment.ts`) juga menunjuk ke `http://localhost:5080/api`.

Catatan restore offline: `backend/nuget.config` mengarahkan restore hanya ke folder lokal `backend/local-nuget` (berisi file `.nupkg`), karena restore dari nuget.org pernah gagal timeout (NU1301) di jaringan tim. Pastikan folder `local-nuget` ada di dalam `backend/` sebelum `dotnet run` pertama; bila jaringan normal dan folder itu tidak ada, hapus `backend/nuget.config` agar restore kembali mengambil dari nuget.org.

> **Penting:** ganti `Jwt:Key` di `backend/appsettings.json` dengan kunci rahasia kelompok sendiri (minimal 32 karakter) dan jangan commit secret asli ke repository.

Akun demo (seed): username `admin`, password `admin123`.

## Run Frontend (opsional, untuk pengembangan)

Hasil build terakhir sudah disajikan backend, jadi bagian ini hanya perlu bila mengubah kode frontend:

```bash
cd frontend
npm install
npm start
```

Buka `http://localhost:4200` (backend tetap harus jalan di port 5080), lalu login dengan akun demo di atas. Setelah mengubah frontend, jalankan `npx ng build` dan salin isi `frontend/dist/inventarisku-frontend/browser/` ke `backend/wwwroot/` agar versi terbaru ikut disajikan backend.

Halaman frontend (semua kecuali `/login` terproteksi AuthGuard):

| Route | Halaman |
|---|---|
| `/dashboard` | Statistik, sparkline, diagram garis nilai per kategori, donat distribusi stok + persentase, filter chips, modal detail produk |
| `/produk` | Tabel produk lengkap, pencarian, filter kategori, tambah/ubah/hapus, modal detail |
| `/kategori` | Kartu kategori + persentase, tambah/ubah/hapus kategori via API |
| `/laporan` | Ringkasan nilai per kategori, daftar stok rendah, export Excel `.xlsx` (sheet Produk + Ringkasan), cetak |
| `/tim` | Pengguna yang login dan kartu anggota tim |
| `/modul` | Grid modul fitur aplikasi |
| `/tools` | Kalkulator nilai stok, kesehatan stok, export Excel |
| `/pengaturan` | Info aplikasi/API, toggle animasi & mode ringkas (localStorage), logout |

## API / Auth

Ringkasan endpoint (detail lengkap di [docs/API-CONTRACT.md](docs/API-CONTRACT.md)):

| Method | Endpoint | Auth | Keterangan |
|---|---|---|---|
| POST | `/api/auth/login` | - | Login, menerima JWT |
| GET | `/api/kategori` | JWT | Daftar kategori |
| POST | `/api/kategori` | JWT | Tambah kategori |
| PUT | `/api/kategori/{id}` | JWT | Ubah kategori |
| DELETE | `/api/kategori/{id}` | JWT | Hapus kategori (ditolak bila masih dipakai produk) |
| GET | `/api/produk?search=&kategoriId=` | JWT | Daftar produk + pencarian/filter |
| GET | `/api/produk/{id}` | JWT | Detail produk |
| POST | `/api/produk` | JWT | Tambah produk |
| PUT | `/api/produk/{id}` | JWT | Ubah produk |
| DELETE | `/api/produk/{id}` | JWT | Hapus produk |

Alur login: frontend mengirim username/password → backend memverifikasi → backend mengembalikan JWT → frontend menyimpan token dan melampirkannya pada setiap request → backend memvalidasi token pada endpoint terproteksi. Request tanpa token atau token tidak valid ditolak **401**.

## Testing

Skenario uji milestone (happy path dan negative path), dijalankan manual melalui UI, Swagger, dan/atau Postman:

| No | Skenario | Expected Result | Status |
|---|---|---|---|
| 1 | Buka aplikasi | Frontend tampil tanpa error kritis | [x] |
| 2 | Login kredensial valid (admin/admin123) | Masuk ke dashboard/daftar produk, token tersimpan | [x] |
| 3 | Login password salah | Ditolak, pesan "Username atau password salah" (401) | [ ] |
| 4 | Akses `/produk` tanpa login | Diarahkan ke halaman login (guard) | [ ] |
| 5 | GET `/api/produk` tanpa token (Swagger/Postman) | 401 Unauthorized | [ ] |
| 6 | Lihat daftar produk | Data seed tampil dari database | [x] |
| 7 | Tambah produk valid | Tersimpan (201), tampil di daftar | [x] |
| 8 | Tambah produk kode duplikat | Ditolak 400, pesan kode sudah dipakai | [ ] |
| 9 | Tambah produk stok negatif / nama kosong | Ditolak validasi (400) | [ ] |
| 10 | Ubah produk | Perubahan tersimpan (204) dan terlihat | [ ] |
| 11 | Hapus produk | Data hilang dari UI dan server (204) | [ ] |
| 12 | GET produk id tidak ada | 404 dengan pesan jelas | [ ] |
| 13 | Build backend `dotnet build` | Berhasil tanpa error | [x] |
| 14 | Build frontend `npm run build` | Berhasil tanpa error | [x] |
| 15 | Tambah/ubah/hapus kategori dari UI | Tersimpan via API; hapus ditolak bila masih dipakai | [ ] |
| 16 | Export Excel dari halaman Laporan | File `.xlsx` terunduh, sheet Produk + Ringkasan terisi | [ ] |

Bukti yang sudah terverifikasi di localhost laptop tim (14 Desember 2026, data terbaru): aplikasi jalan di `http://localhost:5080`, Swagger UI tampil di `/swagger`, login demo berhasil, dashboard menampilkan 5 produk (bertambah dari 4 produk seed, membuktikan tambah produk via UI tersimpan), total stok 173 unit, nilai inventaris Rp133.500.000, stok aman 3 produk (60%) dan stok rendah 2 produk (40%), distribusi stok Alat Tulis 100 (57,8%), Elektronik 53 (30,6%), Furnitur 20 (11,6%) — screenshot dashboard terbaru ada di slide Testing & Build presentasi. Skenario lain tetap dijalankan manual saat demo/pengujian berikutnya.

## Known Issues

- Hash password masih SHA-256 tanpa salt (cukup untuk demo; produksi harus BCrypt/Argon2).
- Belum ada registrasi user dan manajemen role dari UI (halaman Tim masih menampilkan anggota secara statis).
- Belum ada pagination; daftar produk dimuat sekaligus.
- Database memakai `EnsureCreated`, belum EF Core Migrations formal.
- Token disimpan di `localStorage`; belum ada refresh token dan logout di sisi server.
- Belum ada automated test (unit/integration); pengujian masih manual.

Kendala yang sudah teratasi saat integrasi: port 5000 bentrok dengan AirPlay macOS (backend dipindah ke 5080 dan frontend disajikan dari `wwwroot`), serta restore NuGet dari nuget.org yang timeout (NU1301) diatasi dengan folder `local-nuget` + `nuget.config` untuk restore offline.

## Next Milestone (menuju UAS)

1. Manajemen user + role (Admin/Staf) dan registrasi untuk authorization yang lebih nyata.
2. EF Core Migrations, hash password BCrypt, dan refresh token.
3. Pagination, sorting, dan notifikasi stok menipis.
4. Automated test API (integration test) dan bukti CI/build.
5. Deployment sederhana (backend + frontend) agar dapat diakses di luar localhost.

## Bukti Kontribusi Anggota

| Anggota | Tanggung Jawab | Bukti Commit/PR | Bagian Demo |
|---|---|---|---|
| [Anggota 1] | [mis. Backend API] | [tautan/ID commit] | [mis. API contract] |
| [Anggota 2] | [mis. Database & auth] | [tautan/ID commit] | [mis. Login & keamanan] |
| [Anggota 3] | [mis. Frontend Angular] | [tautan/ID commit] | [mis. Live demo UI] |
| [Anggota 4] | [mis. Testing & dokumentasi] | [tautan/ID commit] | [mis. Testing/build] |
