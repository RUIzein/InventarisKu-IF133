import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProdukService } from '../../services/produk.service';

/** Layout bersama: sidebar + topbar untuk semua halaman setelah login. */
@Component({
  selector: 'app-shell',
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.css']
})
export class ShellComponent implements OnInit, OnDestroy {
  namaPengguna = '';
  jumlahProduk = 0;
  kataKunci = '';
  jumlahMenunggu = 0;
  private timerMenunggu: ReturnType<typeof setInterval> | null = null;

  constructor(
    private auth: AuthService,
    private produkService: ProdukService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.namaPengguna = this.auth.getNamaLengkap();
    // Terapkan preferensi tampilan dari halaman Pengaturan.
    document.body.classList.toggle('no-anim', localStorage.getItem('inventarisku_animasi') === 'off');
    document.body.classList.toggle('compact', localStorage.getItem('inventarisku_ringkas') === 'on');
    this.produkService.getProduk().subscribe({
      next: data => (this.jumlahProduk = data.length),
      error: () => (this.jumlahProduk = 0)
    });
    // Badge notifikasi permintaan guest yang menunggu ACC (khusus administrator).
    if (this.isAdmin) {
      this.muatJumlahMenunggu();
      this.timerMenunggu = setInterval(() => this.muatJumlahMenunggu(), 15000);
    }
  }

  ngOnDestroy(): void {
    if (this.timerMenunggu) clearInterval(this.timerMenunggu);
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  private muatJumlahMenunggu(): void {
    this.produkService.getJumlahMenunggu().subscribe({
      next: data => (this.jumlahMenunggu = data.jumlah),
      error: () => (this.jumlahMenunggu = 0)
    });
  }

  get inisial(): string {
    return (this.namaPengguna || '?').trim().charAt(0).toUpperCase();
  }

  cari(): void {
    this.router.navigate(['/produk'], { queryParams: { search: this.kataKunci || undefined } });
  }

  tambah(): void {
    this.router.navigate(['/produk/tambah']);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
