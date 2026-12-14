# Skrip Live Demo & Persiapan Tanya Jawab — InventarisKu

## Sebelum presentasi
1. Jalankan backend: `cd backend` lalu `ASPNETCORE_ENVIRONMENT=Development dotnet run`
2. Buka http://localhost:5080 dan http://localhost:5080/swagger di tab terpisah.
3. Siapkan data demo: satu produk contoh untuk ditambah, diubah, lalu dihapus.

## Urutan demo (sesuai skenario minimum dosen)
1. **Aplikasi dibuka** — halaman login tampil tanpa error.
2. **Login** — admin/admin123, masuk dashboard, token JWT tersimpan.
3. **Read** — dashboard menampilkan data dari database (statistik, diagram, tabel).
4. **Create** — Tambah Produk, isi form, simpan; produk baru tampil dan statistik berubah.
5. **Update** — Ubah stok/harga produk tadi; perubahan terlihat.
6. **Delete** — Hapus produk tadi; hilang dari daftar.
7. **Invalid request** — tambah produk dengan kode yang sudah dipakai atau stok negatif; ditolak dengan pesan jelas (400).
8. **Protected feature** — logout, coba buka /produk langsung; diarahkan ke login. Di Swagger, GET /api/produk tanpa token menghasilkan 401.
9. **Bukti endpoint** — tunjukkan Swagger / tab Network: request Angular ke API dan status code-nya.

## Jawaban ringkas pertanyaan dosen
- **Kenapa dipisah frontend/backend/database?** Tanggung jawab jelas, bisa dikembangkan dan diuji terpisah, API bisa dipakai klien lain.
- **Alur request Angular ke ASP.NET Core?** HttpClient di service -> JWT interceptor menambah header Authorization -> controller -> EF Core -> SQLite -> response JSON -> UI diperbarui.
- **Entity utama?** User, Kategori, Produk; Kategori 1-N Produk; kode produk unik; kategori tidak bisa dihapus selama dipakai.
- **URL endpoint & konsistensi contract?** environment.ts menyimpan base URL; DTO dan docs/API-CONTRACT.md menjaga bentuk request/response.
- **Method & status code?** GET baca 200, POST buat 201, PUT ubah 204, DELETE hapus 204, input invalid 400, belum login 401, tidak ditemukan 404.
- **Validasi?** Frontend form validation untuk UX; backend DataAnnotations + cek bisnis (kode unik, stok) sebagai penjaga akhir.
- **Login/token?** POST /api/auth/login memeriksa hash password, menerbitkan JWT; endpoint produk/kategori memakai [Authorize]; tanpa token 401, guard Angular mengarahkan ke login.
- **CORS?** Hanya origin frontend dev http://localhost:4200 yang diizinkan; origin terlalu luas berisiko situs lain memanggil API atas nama pengguna.
- **Error handling?** Status code konsisten dengan pesan jelas; exception tak terduga dicatat log server.
- **Regression?** Checklist pengujian 16 skenario di README dijalankan ulang tiap perubahan besar; build backend & frontend harus bersih.
- **Technical debt terbesar?** Hash password SHA-256 tanpa salt, belum ada registrasi/role UI, belum pagination.
- **Tiga prioritas UAS?** Manajemen user & role, keamanan password (BCrypt), pagination/sorting + notifikasi stok menipis.
