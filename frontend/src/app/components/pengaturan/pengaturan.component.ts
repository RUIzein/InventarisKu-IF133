import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';

/** Halaman Pengaturan: info aplikasi/API, toggle tampilan, logout. */
@Component({
  selector: 'app-pengaturan',
  templateUrl: './pengaturan.component.html',
  styleUrls: ['./pengaturan.component.css']
})
export class PengaturanComponent implements OnInit {
  apiUrl = environment.apiUrl;
  swaggerUrl = environment.apiUrl.replace(/\/api$/, '') + '/swagger';
  versi = '1.0.0';
  pengguna: { username: string; namaLengkap: string; role: string } | null = null;

  animasi = true;
  ringkas = false;
  tersimpan = false;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.pengguna = this.auth.getUser();
    this.animasi = localStorage.getItem('inventarisku_animasi') !== 'off';
    this.ringkas = localStorage.getItem('inventarisku_ringkas') === 'on';
  }

  ubahAnimasi(): void {
    localStorage.setItem('inventarisku_animasi', this.animasi ? 'on' : 'off');
    document.body.classList.toggle('no-anim', !this.animasi);
    this.tandaiTersimpan();
  }

  ubahRingkas(): void {
    localStorage.setItem('inventarisku_ringkas', this.ringkas ? 'on' : 'off');
    document.body.classList.toggle('compact', this.ringkas);
    this.tandaiTersimpan();
  }

  private tandaiTersimpan(): void {
    this.tersimpan = true;
    setTimeout(() => (this.tersimpan = false), 2000);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
