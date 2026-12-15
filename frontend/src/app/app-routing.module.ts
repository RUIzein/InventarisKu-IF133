import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { ShellComponent } from './components/shell/shell.component';
import { ProdukListComponent } from './components/produk-list/produk-list.component';
import { ProdukPageComponent } from './components/produk-page/produk-page.component';
import { ProdukFormComponent } from './components/produk-form/produk-form.component';
import { KategoriComponent } from './components/kategori/kategori.component';
import { LaporanComponent } from './components/laporan/laporan.component';
import { TimComponent } from './components/tim/tim.component';
import { ModulComponent } from './components/modul/modul.component';
import { ToolsComponent } from './components/tools/tools.component';
import { PengaturanComponent } from './components/pengaturan/pengaturan.component';
import { PersetujuanComponent } from './components/persetujuan/persetujuan.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: ProdukListComponent },
      { path: 'produk', component: ProdukPageComponent },
      { path: 'produk/tambah', component: ProdukFormComponent },
      { path: 'produk/ubah/:id', component: ProdukFormComponent },
      { path: 'kategori', component: KategoriComponent },
      { path: 'laporan', component: LaporanComponent },
      { path: 'tim', component: TimComponent },
      { path: 'modul', component: ModulComponent },
      { path: 'tools', component: ToolsComponent },
      { path: 'pengaturan', component: PengaturanComponent },
      { path: 'persetujuan', component: PersetujuanComponent }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
