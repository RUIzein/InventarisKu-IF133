import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { ProdukService } from '../../services/produk.service';
import { Kategori, KategoriRequest, Produk } from '../../models/models';

/** Halaman Kategori: CRUD kategori lewat API /api/Kategori. */
@Component({
  selector: 'app-kategori',
  templateUrl: './kategori.component.html',
  styleUrls: ['./kategori.component.css']
})
export class KategoriComponent implements OnInit {
  kategori: Kategori[] = [];
  produk: Produk[] = [];
  loading = false;
  errorMessage = '';
  suksesMessage = '';

  form: KategoriRequest = { nama: '', deskripsi: '' };
  editId: number | null = null;
  menyimpan = false;

  private warna = ['#14b8a6', '#6366f1', '#f59e0b', '#f43f5e', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'];

  constructor(private produkService: ProdukService) {}

  get isAdmin(): boolean { const u = localStorage.getItem('inventarisku_user'); return !!u && JSON.parse(u).role === 'Admin'; }

  ngOnInit(): void { this.muat(); }

  muat(): void {
    this.loading = true;
    this.produkService.getKategori().subscribe({
      next: data => { this.kategori = data; this.loading = false; },
      error: () => { this.loading = false; this.errorMessage = 'Gagal memuat kategori dari API.'; }
    });
    this.produkService.getProduk().subscribe({
      next: data => (this.produk = data),
      error: () => (this.produk = [])
    });
  }

  warnaKategori(index: number): string { return this.warna[index % this.warna.length]; }

  ikonKategori(nama: string): string {
    const n = (nama || '').toLowerCase();
    if (n.includes('elektronik')) return '💻';
    if (n.includes('tulis') || n.includes('atk')) return '✏️';
    if (n.includes('furnitur') || n.includes('mebel')) return '🪑';
    return '🏷️';
  }

  stokKategori(id: number): number {
    return this.produk.filter(p => p.kategoriId === id).reduce((s, p) => s + p.stok, 0);
  }

  nilaiKategori(id: number): number {
    return this.produk.filter(p => p.kategoriId === id).reduce((s, p) => s + p.stok * p.harga, 0);
  }

  get totalProduk(): number { return this.kategori.reduce((s, k) => s + k.jumlahProduk, 0); }

  persenProduk(k: Kategori): number {
    return this.totalProduk ? Math.round((k.jumlahProduk / this.totalProduk) * 1000) / 10 : 0;
  }

  mulaiUbah(k: Kategori): void {
    this.editId = k.id;
    this.form = { nama: k.nama, deskripsi: k.deskripsi ?? '' };
    this.errorMessage = '';
    this.suksesMessage = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  batalUbah(): void {
    this.editId = null;
    this.form = { nama: '', deskripsi: '' };
  }

  simpan(): void {
    this.errorMessage = '';
    this.suksesMessage = '';
    this.menyimpan = true;
    const request: KategoriRequest = { nama: this.form.nama.trim(), deskripsi: this.form.deskripsi?.trim() || undefined };
    const aksi: Observable<unknown> = this.editId
      ? this.produkService.updateKategori(this.editId, request)
      : this.produkService.createKategori(request);
    aksi.subscribe({
      next: () => {
        this.menyimpan = false;
        this.suksesMessage = this.editId ? 'Kategori berhasil diubah.' : 'Kategori berhasil ditambahkan.';
        this.batalUbah();
        this.muat();
      },
      error: (err: any) => {
        this.menyimpan = false;
        this.errorMessage = err?.error?.message ?? 'Gagal menyimpan kategori. Periksa isian form.';
      }
    });
  }

  hapus(k: Kategori): void {
    if (!confirm(`Hapus kategori "${k.nama}"?`)) return;
    this.errorMessage = '';
    this.suksesMessage = '';
    this.produkService.deleteKategori(k.id).subscribe({
      next: () => { this.suksesMessage = 'Kategori berhasil dihapus.'; this.muat(); },
      error: err => (this.errorMessage = err?.error?.message ?? 'Gagal menghapus kategori.')
    });
  }
}
