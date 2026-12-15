import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ProdukService } from '../../services/produk.service';
import { AuthService } from '../../services/auth.service';
import { Kategori, ProdukRequest } from '../../models/models';

@Component({
  selector: 'app-produk-form',
  templateUrl: './produk-form.component.html',
  styleUrls: ['./produk-form.component.css']
})
export class ProdukFormComponent implements OnInit {
  form: ProdukRequest = { nama: '', kode: '', stok: 0, harga: 0, deskripsi: '', kategoriId: 0 };
  kategori: Kategori[] = [];
  editId: number | null = null;
  errorMessage = '';
  suksesMessage = '';
  loading = false;

  constructor(
    private produkService: ProdukService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.produkService.getKategori().subscribe({
      next: data => (this.kategori = data),
      error: () => (this.errorMessage = 'Gagal memuat kategori dari API.')
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.editId = Number(idParam);
      this.produkService.getProdukById(this.editId).subscribe({
        next: p => {
          this.form = {
            nama: p.nama, kode: p.kode, stok: p.stok, harga: p.harga,
            deskripsi: p.deskripsi ?? '', kategoriId: p.kategoriId
          };
        },
        error: () => (this.errorMessage = 'Produk tidak ditemukan.')
      });
    }
  }

  /** Guest hanya bisa mengajukan; produk masuk inventaris setelah di-ACC administrator. */
  get isGuest(): boolean {
    return !this.auth.isAdmin();
  }

  get judul(): string {
    if (this.editId) return 'Ubah Produk';
    return this.isGuest ? 'Tambah Produk (Perlu Persetujuan Admin)' : 'Tambah Produk';
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.loading = true;
    const request$: Observable<unknown> = this.editId
      ? this.produkService.updateProduk(this.editId, this.form)
      : this.isGuest
        ? this.produkService.createPermintaan(this.form)
        : this.produkService.createProduk(this.form);

    request$.subscribe({
      next: () => {
        this.loading = false;
        if (!this.editId && this.isGuest) {
          this.suksesMessage = 'Permintaan terkirim, menunggu persetujuan administrator.';
          setTimeout(() => this.router.navigate(['/dashboard']), 1800);
        } else {
          this.router.navigate(['/produk']);
        }
      },
      error: (err: any) => {
        this.loading = false;
        // Tampilkan pesan validasi dari backend (400) bila ada.
        this.errorMessage = err?.error?.message
          ?? 'Gagal menyimpan. Periksa kembali isian form.';
      }
    });
  }

  batal(): void {
    this.router.navigate(['/produk']);
  }
}
