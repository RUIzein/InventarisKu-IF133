import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdukService } from '../../services/produk.service';
import { AuthService } from '../../services/auth.service';
import { Kategori, Produk } from '../../models/models';

/** Halaman Produk: tabel lengkap + pencarian + filter + modal detail. */
@Component({
  selector: 'app-produk-page',
  templateUrl: './produk-page.component.html',
  styleUrls: ['./produk-page.component.css']
})
export class ProdukPageComponent implements OnInit {
  get isAdmin(): boolean { const u = localStorage.getItem('inventarisku_user'); return !!u && JSON.parse(u).role === 'Admin'; }

  produk: Produk[] = [];
  kategori: Kategori[] = [];
  search = '';
  kategoriId: number | undefined;
  loading = false;
  errorMessage = '';
  detail: Produk | null = null;

  constructor(
    private produkService: ProdukService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    this.produkService.getKategori().subscribe({
      next: data => (this.kategori = data),
      error: () => (this.errorMessage = 'Gagal memuat kategori dari API.')
    });
    // Kata kunci bisa datang dari kotak pencarian di topbar (?search=...).
    this.route.queryParams.subscribe(params => {
      this.search = params['search'] ?? '';
      this.muatProduk();
    });
  }

  muatProduk(): void {
    this.loading = true;
    this.errorMessage = '';
    this.produkService.getProduk(this.search || undefined, this.kategoriId).subscribe({
      next: data => { this.produk = data; this.loading = false; },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Gagal memuat produk. Pastikan backend berjalan dan Anda sudah login.';
      }
    });
  }

  get totalStok(): number { return this.produk.reduce((s, p) => s + p.stok, 0); }
  get totalNilai(): number { return this.produk.reduce((s, p) => s + p.stok * p.harga, 0); }
  get stokMaks(): number { return Math.max(1, ...this.produk.map(p => p.stok)); }
  persenBar(stok: number): number { return Math.round((stok / this.stokMaks) * 100); }

  ikonKategori(nama: string): string {
    const n = (nama || '').toLowerCase();
    if (n.includes('elektronik')) return '💻';
    if (n.includes('tulis') || n.includes('atk')) return '✏️';
    if (n.includes('furnitur') || n.includes('mebel')) return '🪑';
    return '📦';
  }

  bukaDetail(item: Produk): void { this.detail = item; }
  tutupDetail(): void { this.detail = null; }
  get nilaiDetail(): number { return this.detail ? this.detail.stok * this.detail.harga : 0; }
  get persenStokDetail(): number { return this.detail ? this.persenBar(this.detail.stok) : 0; }

  tambah(): void {
    if (this.isAdmin) { this.router.navigate(['/produk/tambah']); return; }
    const izin = prompt('Tambah barang perlu izin administrator. Masukkan password administrator:');
    if (!izin) return;
    this.auth.login({ username: 'admin', password: izin }).subscribe({
      next: () => this.router.navigate(['/produk/tambah']),
      error: () => { this.errorMessage = 'Izin ditolak: password administrator salah.'; }
    });
  }
  ubah(id: number): void { this.router.navigate(['/produk/ubah', id]); }

  hapus(item: Produk): void {
    if (!confirm(`Hapus produk "${item.nama}"?`)) return;
    this.produkService.deleteProduk(item.id).subscribe({
      next: () => this.muatProduk(),
      error: err => (this.errorMessage = err?.error?.message ?? 'Gagal menghapus produk.')
    });
  }
}
