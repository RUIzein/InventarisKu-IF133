import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Kategori, KategoriRequest, PermintaanProduk, Produk, ProdukRequest } from '../models/models';
import * as XLSX from 'xlsx';

@Injectable({ providedIn: 'root' })
export class ProdukService {
  private readonly apiUrl = `${environment.apiUrl}/produk`;
  private readonly kategoriUrl = `${environment.apiUrl}/kategori`;
  private readonly permintaanUrl = `${environment.apiUrl}/permintaan`;

  constructor(private http: HttpClient) {}

  getProduk(search?: string, kategoriId?: number): Observable<Produk[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (kategoriId) params = params.set('kategoriId', kategoriId);
    return this.http.get<Produk[]>(this.apiUrl, { params });
  }

  getProdukById(id: number): Observable<Produk> {
    return this.http.get<Produk>(`${this.apiUrl}/${id}`);
  }

  createProduk(request: ProdukRequest): Observable<Produk> {
    return this.http.post<Produk>(this.apiUrl, request);
  }

  updateProduk(id: number, request: ProdukRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, request);
  }

  deleteProduk(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getKategori(): Observable<Kategori[]> {
    return this.http.get<Kategori[]>(this.kategoriUrl);
  }

  createKategori(request: KategoriRequest): Observable<Kategori> {
    return this.http.post<Kategori>(this.kategoriUrl, request);
  }

  updateKategori(id: number, request: KategoriRequest): Observable<void> {
    return this.http.put<void>(`${this.kategoriUrl}/${id}`, request);
  }

  deleteKategori(id: number): Observable<void> {
    return this.http.delete<void>(`${this.kategoriUrl}/${id}`);
  }

  // --- Permintaan persetujuan (guest mengajukan, administrator ACC/tolak) ---

  createPermintaan(request: ProdukRequest): Observable<PermintaanProduk> {
    return this.http.post<PermintaanProduk>(this.permintaanUrl, request);
  }

  getPermintaan(): Observable<PermintaanProduk[]> {
    return this.http.get<PermintaanProduk[]>(this.permintaanUrl);
  }

  getJumlahMenunggu(): Observable<{ jumlah: number }> {
    return this.http.get<{ jumlah: number }>(`${this.permintaanUrl}/jumlah-menunggu`);
  }

  setujuiPermintaan(id: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.permintaanUrl}/${id}/setujui`, {});
  }

  tolakPermintaan(id: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.permintaanUrl}/${id}/tolak`, {});
  }

  /** Unduh data produk sebagai file Excel (.xlsx) dengan dua sheet: Produk dan Ringkasan. */
  exportExcel(produk: Produk[]): void {
    const barisProduk = produk.map(p => ({
      'Kode': p.kode,
      'Nama Produk': p.nama,
      'Kategori': p.kategoriNama,
      'Stok': p.stok,
      'Harga (Rp)': p.harga,
      'Nilai Stok (Rp)': p.stok * p.harga,
      'Status': p.stok <= 15 ? 'Stok Rendah' : 'Aman',
      'Deskripsi': p.deskripsi ?? '',
      'Tanggal Dibuat': p.dibuatPada
    }));
    const wsProduk = XLSX.utils.json_to_sheet(barisProduk);
    wsProduk['!cols'] = [
      { wch: 12 }, { wch: 28 }, { wch: 16 }, { wch: 10 }, { wch: 16 },
      { wch: 18 }, { wch: 14 }, { wch: 30 }, { wch: 20 }
    ];
    wsProduk['!autofilter'] = { ref: wsProduk['!ref'] as string };

    const perKategori = new Map<string, { jumlah: number; stok: number; nilai: number }>();
    for (const p of produk) {
      const k = perKategori.get(p.kategoriNama) ?? { jumlah: 0, stok: 0, nilai: 0 };
      k.jumlah++; k.stok += p.stok; k.nilai += p.stok * p.harga;
      perKategori.set(p.kategoriNama, k);
    }
    const totalStok = produk.reduce((sum, p) => sum + p.stok, 0);
    const totalNilai = produk.reduce((sum, p) => sum + p.stok * p.harga, 0);
    const barisRingkasan = [...perKategori.entries()].map(([nama, k]) => ({
      'Kategori': nama,
      'Jumlah Produk': k.jumlah,
      'Total Stok': k.stok,
      'Persentase Stok (%)': totalStok ? Math.round((k.stok / totalStok) * 1000) / 10 : 0,
      'Nilai Inventaris (Rp)': k.nilai,
      'Persentase Nilai (%)': totalNilai ? Math.round((k.nilai / totalNilai) * 1000) / 10 : 0
    }));
    barisRingkasan.push({
      'Kategori': 'TOTAL', 'Jumlah Produk': produk.length, 'Total Stok': totalStok,
      'Persentase Stok (%)': 100, 'Nilai Inventaris (Rp)': totalNilai, 'Persentase Nilai (%)': 100
    });
    const wsRingkasan = XLSX.utils.json_to_sheet(barisRingkasan);
    wsRingkasan['!cols'] = [{ wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 20 }, { wch: 24 }, { wch: 20 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsProduk, 'Produk');
    XLSX.utils.book_append_sheet(wb, wsRingkasan, 'Ringkasan');
    const tanggal = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `inventarisku-produk-${tanggal}.xlsx`);
  }
}
