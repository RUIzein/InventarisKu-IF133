import { Component, OnInit } from '@angular/core';
import { ProdukService } from '../../services/produk.service';
import { PermintaanProduk } from '../../models/models';

/** Halaman Persetujuan: administrator menyetujui (ACC) atau menolak permintaan tambah produk dari guest. */
@Component({
  selector: 'app-persetujuan',
  templateUrl: './persetujuan.component.html',
  styleUrls: ['./persetujuan.component.css']
})
export class PersetujuanComponent implements OnInit {
  permintaan: PermintaanProduk[] = [];
  loading = false;
  errorMessage = '';
  suksesMessage = '';
  memprosesId: number | null = null;

  constructor(private produkService: ProdukService) {}

  ngOnInit(): void { this.muat(); }

  get menunggu(): PermintaanProduk[] {
    return this.permintaan.filter(p => p.status === 'Menunggu');
  }

  get riwayat(): PermintaanProduk[] {
    return this.permintaan.filter(p => p.status !== 'Menunggu');
  }

  muat(): void {
    this.loading = true;
    this.produkService.getPermintaan().subscribe({
      next: data => { this.permintaan = data; this.loading = false; },
      error: err => {
        this.loading = false;
        this.errorMessage = err?.error?.message ?? 'Gagal memuat permintaan dari API.';
      }
    });
  }

  setujui(p: PermintaanProduk): void {
    if (!confirm(`Setujui (ACC) penambahan produk "${p.nama}" ke inventaris?`)) return;
    this.memprosesId = p.id;
    this.errorMessage = '';
    this.suksesMessage = '';
    this.produkService.setujuiPermintaan(p.id).subscribe({
      next: res => { this.memprosesId = null; this.suksesMessage = res.message; this.muat(); },
      error: err => {
        this.memprosesId = null;
        this.errorMessage = err?.error?.message ?? 'Gagal menyetujui permintaan.';
      }
    });
  }

  tolak(p: PermintaanProduk): void {
    if (!confirm(`Tolak permintaan penambahan produk "${p.nama}"?`)) return;
    this.memprosesId = p.id;
    this.errorMessage = '';
    this.suksesMessage = '';
    this.produkService.tolakPermintaan(p.id).subscribe({
      next: res => { this.memprosesId = null; this.suksesMessage = res.message; this.muat(); },
      error: err => {
        this.memprosesId = null;
        this.errorMessage = err?.error?.message ?? 'Gagal menolak permintaan.';
      }
    });
  }
}
