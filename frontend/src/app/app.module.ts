import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localeId from '@angular/common/locales/id';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { LoginComponent } from './components/login/login.component';
import { ProdukListComponent } from './components/produk-list/produk-list.component';
import { ProdukFormComponent } from './components/produk-form/produk-form.component';
import { ShellComponent } from './components/shell/shell.component';
import { ProdukPageComponent } from './components/produk-page/produk-page.component';
import { KategoriComponent } from './components/kategori/kategori.component';
import { LaporanComponent } from './components/laporan/laporan.component';
import { TimComponent } from './components/tim/tim.component';
import { ModulComponent } from './components/modul/modul.component';
import { ToolsComponent } from './components/tools/tools.component';
import { PengaturanComponent } from './components/pengaturan/pengaturan.component';
import { PersetujuanComponent } from './components/persetujuan/persetujuan.component';
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Locale Indonesia untuk format mata uang Rupiah pada daftar produk.
registerLocaleData(localeId);

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    ProdukListComponent,
    ProdukFormComponent,
    ShellComponent,
    ProdukPageComponent,
    KategoriComponent,
    LaporanComponent,
    TimComponent,
    ModulComponent,
    ToolsComponent,
    PengaturanComponent,
    PersetujuanComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    HttpClientModule,
    AppRoutingModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
