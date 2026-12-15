import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProdukService } from '../../services/produk.service';
import { AuthService } from '../../services/auth.service';
import { Kategori, Produk } from '../../models/models';

@Component({
  selector: 'app-produk-list',
  templateUrl: './produk-list.component.html',
  styleUrls: ['./produk-list.component.css']
})
export class ProdukListComponent implements OnInit {
  produk: Produk[] = [];
  kategori: Kategori[] = [];
  search = '';
  kategoriId: number | undefined;
  loading = false;
  errorMessage = '';
  namaPengguna = '';

  constructor(
    private produkService: ProdukService,
    private auth: AuthService,
    private router: Router
  ) {}

  get isAdmin(): boolean { const u = localStorage.getItem('inventarisku_user'); return !!u && JSON.parse(u).role === 'Admin'; }

  get inisial(): string {
    return (this.namaPengguna || '?').trim().charAt(0).toUpperCase();
  }

  get totalStok(): number {
    return this.produk.reduce((sum, p) => sum + p.stok, 0);
  }

  get totalNilai(): number {
    return this.produk.reduce((sum, p) => sum + p.stok * p.harga, 0);
  }


  private warna = ['#14b8a6', '#6366f1', '#f59e0b', '#f43f5e', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'];

  get perKategori() {
    const total = this.totalStok || 1;
    return this.kategori.map((k, i) => {
      const items = this.produk.filter(p => p.kategoriId === k.id);
      const stok = items.reduce((sum, p) => sum + p.stok, 0);
      const nilai = items.reduce((sum, p) => sum + p.stok * p.harga, 0);
      return {
        nama: k.nama, jumlah: items.length, stok, nilai,
        persen: Math.round((stok / total) * 1000) / 10,
        warna: this.warna[i % this.warna.length]
      };
    }).filter(k => k.jumlah > 0);
  }

  get donut() {
    const keliling = 2 * Math.PI * 70;
    let offset = 0;
    return this.perKategori.map(k => {
      const panjang = (k.persen / 100) * keliling;
      const segmen = { ...k, dash: `${panjang} ${keliling - panjang}`, offset: -offset };
      offset += panjang;
      return segmen;
    });
  }

  get stokTerbanyak() {
    return [...this.produk].sort((a, b) => b.stok - a.stok).slice(0, 5);
  }

  get stokMaks(): number {
    return Math.max(1, ...this.produk.map(p => p.stok));
  }

  persenBar(stok: number): number {
    return Math.round((stok / this.stokMaks) * 100);
  }

  get stokRendah(): number {
    return this.produk.filter(p => p.stok <= 15).length;
  }

  get persenStokSehat(): number {
    if (!this.produk.length) return 0;
    return Math.round(((this.produk.length - this.stokRendah) / this.produk.length) * 100);
  }


  filterMode: 'semua' | 'aman' | 'rendah' = 'semua';
  detail: Produk | null = null;

  bukaDetail(item: Produk): void { this.detail = item; }
  tutupDetail(): void { this.detail = null; }

  get persenStokDetail(): number {
    return this.detail ? this.persenBar(this.detail.stok) : 0;
  }

  get nilaiDetail(): number {
    return this.detail ? this.detail.stok * this.detail.harga : 0;
  }
  animProduk = 0;
  animStok = 0;
  animNilai = 0;

  ikonKategori(nama: string): string {
    const n = (nama || '').toLowerCase();
    if (n.includes('elektronik')) return '💻';
    if (n.includes('tulis') || n.includes('atk')) return '✏️';
    if (n.includes('furnitur') || n.includes('mebel')) return '🪑';
    return '📦';
  }

  private animasikan(): void {
    const target = { p: this.produk.length, s: this.totalStok, n: this.totalNilai };
    const mulai = performance.now();
    const durasi = 900;
    const langkah = (t: number) => {
      const k = Math.min(1, (t - mulai) / durasi);
      const e = 1 - Math.pow(1 - k, 3);
      this.animProduk = Math.round(target.p * e);
      this.animStok = Math.round(target.s * e);
      this.animNilai = Math.round(target.n * e);
      if (k < 1) requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  }

  get produkTampil(): Produk[] {
    if (this.filterMode === 'aman') return this.produk.filter(p => p.stok > 15);
    if (this.filterMode === 'rendah') return this.produk.filter(p => p.stok <= 15);
    return this.produk;
  }

  get jumlahAman(): number { return this.produk.filter(p => p.stok > 15).length; }

  private titik(values: number[], w: number, h: number, pad = 6): string {
    if (!values.length) return '';
    const maks = Math.max(...values, 1);
    const langkah = values.length > 1 ? (w - pad * 2) / (values.length - 1) : 0;
    return values.map((v, i) => `${pad + i * langkah},${h - pad - (v / maks) * (h - pad * 2)}`).join(' ');
  }

  sparkline(values: number[]): string { return this.titik(values, 90, 34); }

  get sparkStok(): string { return this.sparkline(this.produk.map(p => p.stok)); }
  get sparkNilai(): string { return this.sparkline(this.produk.map(p => p.stok * p.harga)); }
  get sparkProduk(): string { return this.sparkline(this.perKategori.map(k => k.jumlah)); }
  get sparkKategori(): string { return this.sparkline(this.perKategori.map(k => k.stok)); }

  get garisNilai(): string {
    return this.titik(this.perKategori.map(k => k.nilai), 560, 190, 14);
  }

  get areaNilai(): string {
    const pts = this.garisNilai;
    return pts ? `14,190 ${pts} 546,190` : '';
  }

  get nilaiMaksKategori(): number {
    return Math.max(1, ...this.perKategori.map(k => k.nilai));
  }

  ngOnInit(): void {
    this.namaPengguna = this.auth.getNamaLengkap();
    this.produkService.getKategori().subscribe({
      next: data => (this.kategori = data),
      error: () => (this.errorMessage = 'Gagal memuat kategori dari API.')
    });
    this.muatProduk();
  }

  muatProduk(): void {
    this.loading = true;
    this.errorMessage = '';
    this.produkService.getProduk(this.search || undefined, this.kategoriId).subscribe({
      next: data => {
        this.produk = data;
        this.loading = false;
        this.animasikan();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Gagal memuat produk. Pastikan backend berjalan dan Anda sudah login.';
      }
    });
  }

  tambah(): void {
    if (this.isAdmin) { this.router.navigate(['/produk/tambah']); return; }
    // Guest boleh menambah barang dengan izin administrator (password administrator).
    const izin = prompt('Tambah barang perlu izin administrator. Masukkan password administrator:');
    if (!izin) return;
    this.auth.login({ username: 'admin', password: izin }).subscribe({
      next: () => this.router.navigate(['/produk/tambah']),
      error: () => { this.errorMessage = 'Izin ditolak: password administrator salah.'; }
    });
  }

  ubah(id: number): void {
    this.router.navigate(['/produk/ubah', id]);
  }

  hapus(item: Produk): void {
    if (!confirm(`Hapus produk "${item.nama}"?`)) return;
    this.produkService.deleteProduk(item.id).subscribe({
      next: () => this.muatProduk(),
      error: () => (this.errorMessage = 'Gagal menghapus produk.')
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
