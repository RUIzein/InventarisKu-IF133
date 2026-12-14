import { Component, OnInit } from '@angular/core';
import { ProdukService } from '../../services/produk.service';
import { Produk } from '../../models/models';

/** Halaman Tools: kalkulator nilai stok, kesehatan stok, export CSV. */
@Component({
  selector: 'app-tools',
  templateUrl: './tools.component.html',
  styleUrls: ['./tools.component.css']
})
export class ToolsComponent implements OnInit {
  produk: Produk[] = [];
  loading = false;
  errorMessage = '';

  produkId: number | undefined;
  jumlah = 1;

  constructor(private produkService: ProdukService) {}

  ngOnInit(): void {
    this.loading = true;
    this.produkService.getProduk().subscribe({
      next: data => {
        this.produk = data;
        this.loading = false;
        if (data.length) this.produkId = data[0].id;
      },
      error: () => { this.loading = false; this.errorMessage = 'Gagal memuat produk dari API.'; }
    });
  }

  get terpilih(): Produk | undefined {
    return this.produk.find(p => p.id === this.produkId);
  }

  get nilaiHitung(): number {
    return this.terpilih ? this.terpilih.harga * Math.max(0, this.jumlah || 0) : 0;
  }

  get cukupStok(): boolean {
    return !!this.terpilih && this.jumlah <= this.terpilih.stok;
  }

  get stokRendah(): Produk[] { return this.produk.filter(p => p.stok <= 15); }
  get persenSehat(): number {
    return this.produk.length
      ? Math.round(((this.produk.length - this.stokRendah.length) / this.produk.length) * 100)
      : 0;
  }
  get totalNilai(): number { return this.produk.reduce((s, p) => s + p.stok * p.harga, 0); }

  exportExcel(): void { this.produkService.exportExcel(this.produk); }
}
