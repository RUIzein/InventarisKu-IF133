import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Halaman Modul: daftar fitur/modul aplikasi InventarisKu. */
@Component({
  selector: 'app-modul',
  templateUrl: './modul.component.html',
  styleUrls: ['./modul.component.css']
})
export class ModulComponent {
  swaggerUrl = environment.apiUrl.replace(/\/api$/, '') + '/swagger';

  modul = [
    { ikon: '🔐', nama: 'Autentikasi JWT', warna: '#f43f5e', deskripsi: 'Login aman dengan token JWT (HMAC-SHA256), route terlindungi AuthGuard dan interceptor.', link: '/pengaturan', linkLabel: 'Lihat Pengaturan' },
    { ikon: '🗂️', nama: 'Manajemen Produk', warna: '#14b8a6', deskripsi: 'CRUD produk lengkap: tambah, ubah, hapus, cari, filter kategori, dan modal detail.', link: '/produk', linkLabel: 'Buka Produk' },
    { ikon: '🏷️', nama: 'Manajemen Kategori', warna: '#f59e0b', deskripsi: 'CRUD kategori dengan jumlah produk, stok, nilai, dan persentase kontribusi.', link: '/kategori', linkLabel: 'Buka Kategori' },
    { ikon: '📊', nama: 'Dashboard & Diagram', warna: '#2563eb', deskripsi: 'Statistik, sparkline, diagram garis nilai per kategori, dan donat distribusi stok.', link: '/dashboard', linkLabel: 'Buka Dashboard' },
    { ikon: '🧾', nama: 'Laporan & Export', warna: '#6366f1', deskripsi: 'Ringkasan nilai inventaris, daftar stok rendah, export CSV, dan cetak laporan.', link: '/laporan', linkLabel: 'Buka Laporan' },
    { ikon: '🛠️', nama: 'Tools Inventaris', warna: '#0ea5e9', deskripsi: 'Kalkulator nilai stok, cek kesehatan stok, dan export data produk ke CSV.', link: '/tools', linkLabel: 'Buka Tools' },
    { ikon: '👥', nama: 'Tim Pengembang', warna: '#22c55e', deskripsi: 'Profil anggota kelompok dan pengguna yang sedang login.', link: '/tim', linkLabel: 'Buka Tim' },
    { ikon: '📚', nama: 'API Swagger', warna: '#a855f7', deskripsi: 'Dokumentasi REST API interaktif (OpenAPI) untuk menguji endpoint backend.', link: '', linkLabel: 'Buka Swagger' }
  ];
}
