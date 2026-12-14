import { Component, OnInit } from '@angular/core';
import { ProdukService } from '../../services/produk.service';
import { Kategori, Produk } from '../../models/models';

/** Halaman Laporan: ringkasan nilai inventaris, stok rendah, export CSV & cetak. */
@Component({
  selector: 'app-laporan',
  templateUrl: './laporan.component.html',
  styleUrls: ['./laporan.component.css']
})
export class LaporanComponent implements OnInit {
  produk: Produk[] = [];
  kategori: Kategori[] = [];
  loading = false;
  errorMessage = '';
  tanggal = new Date();

  private warna = ['#14b8a6', '#6366f1', '#f59e0b', '#f43f5e', '#0ea5e9', '#a855f7', '#22c55e', '#eab308'];

  constructor(private produkService: ProdukService) {}

  ngOnInit(): void {
    this.loading = true;
    this.produkService.getKategori().subscribe({
      next: data => (this.kategori = data),
      error: () => (this.errorMessage = 'Gagal memuat kategori dari API.')
    });
    this.produkService.getProduk().subscribe({
      next: data => { this.produk = data; this.loading = false; },
      error: () => { this.loading = false; this.errorMessage = 'Gagal memuat produk dari API.'; }
    });
  }

  get totalProduk(): number { return this.produk.length; }
  get totalStok(): number { return this.produk.reduce((s, p) => s + p.stok, 0); }
  get totalNilai(): number { return this.produk.reduce((s, p) => s + p.stok * p.harga, 0); }
  get stokRendah(): Produk[] { return this.produk.filter(p => p.stok <= 15).sort((a, b) => a.stok - b.stok); }

  get perKategori() {
    const totalNilai = this.totalNilai || 1;
    return this.kategori.map((k, i) => {
      const items = this.produk.filter(p => p.kategoriId === k.id);
      const stok = items.reduce((s, p) => s + p.stok, 0);
      const nilai = items.reduce((s, p) => s + p.stok * p.harga, 0);
      return {
        nama: k.nama, jumlah: items.length, stok, nilai,
        persen: Math.round((nilai / totalNilai) * 1000) / 10,
        warna: this.warna[i % this.warna.length]
      };
    }).sort((a, b) => b.nilai - a.nilai);
  }

  exportExcel(): void { this.produkService.exportExcel(this.produk); }
  cetak(): void { window.print(); }
}
