import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';

/** Halaman Tim: anggota kelompok + pengguna yang sedang login. */
@Component({
  selector: 'app-tim',
  templateUrl: './tim.component.html',
  styleUrls: ['./tim.component.css']
})
export class TimComponent implements OnInit {
  pengguna: { username: string; namaLengkap: string; role: string } | null = null;

  anggota = [
    { nama: 'Anggota 1', peran: 'Frontend (Angular)', ikon: '🎨', warna: '#14b8a6', tugas: 'Antarmuka, routing, dashboard & diagram' },
    { nama: 'Anggota 2', peran: 'Backend (ASP.NET Core)', ikon: '⚙️', warna: '#6366f1', tugas: 'Web API, autentikasi JWT, validasi' },
    { nama: 'Anggota 3', peran: 'Database (EF Core + SQLite)', ikon: '🗄️', warna: '#f59e0b', tugas: 'Model data, relasi, seed data' },
    { nama: 'Anggota 4', peran: 'Dokumentasi & Testing', ikon: '📝', warna: '#f43f5e', tugas: 'README, slide presentasi, bukti pengujian' }
  ];

  constructor(private auth: AuthService) {}

  ngOnInit(): void { this.pengguna = this.auth.getUser(); }

  inisial(nama: string): string {
    return nama.split(' ').map(k => k.charAt(0)).slice(0, 2).join('').toUpperCase();
  }
}
