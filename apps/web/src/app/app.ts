import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex min-h-screen flex-col bg-white">
      <header class="border-b border-slate-200 bg-white">
        <div
          class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6"
        >
          <a routerLink="/" class="flex items-center gap-2">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-bold text-white"
              >R</span
            >
            <span class="text-lg font-semibold text-slate-900">
              Refacciones <span class="text-brand-600">Del Valle</span>
            </span>
          </a>
          <nav class="flex items-center gap-6 text-sm font-medium">
            <a
              routerLink="/"
              routerLinkActive="text-brand-600"
              class="text-slate-600 hover:text-brand-600"
              >Inicio</a
            >
            <a
              routerLink="/catalogo"
              routerLinkActive="text-brand-600"
              class="text-slate-600 hover:text-brand-600"
              >Catálogo</a
            >
            <a
              routerLink="/contacto"
              routerLinkActive="text-brand-600"
              class="text-slate-600 hover:text-brand-600"
              >Contacto</a
            >
            @if (auth.isLoggedIn()) {
              <a
                routerLink="/admin"
                routerLinkActive="text-brand-600"
                class="rounded-lg bg-brand-50 px-3 py-1.5 text-brand-700 hover:bg-brand-100"
                >Admin</a
              >
            } @else {
              <a
                routerLink="/login"
                class="text-slate-400 hover:text-brand-600"
                >Entrar</a
              >
            }
          </nav>
        </div>
      </header>

      <main class="flex-1">
        <router-outlet />
      </main>

      <footer class="mt-auto border-t border-slate-200 bg-slate-50">
        <div
          class="mx-auto max-w-7xl px-4 py-8 text-sm text-slate-600 sm:px-6"
        >
          <p class="font-medium text-slate-900">Refacciones del Valle</p>
          <p class="mt-1">Oaxaca de Juárez, Oaxaca, México</p>
          <p class="mt-4 text-xs text-slate-400">
            Desarrollo: EPaulGR — epaulgr.com
          </p>
        </div>
      </footer>
    </div>
  `,
})
export class App implements OnInit {
  protected readonly auth = inject(AuthService);

  ngOnInit(): void {
    if (this.auth.isLoggedIn() && !this.auth.user()) {
      this.auth.loadUser().subscribe();
    }
  }
}