import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

/** Layout aislado del panel administrativo: sin header público ni footer. */
@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex h-screen flex-col overflow-hidden bg-slate-50">
      <!-- Topbar del panel -->
      <header class="border-b border-slate-200 bg-white">
        <div
          class="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6"
        >
          <!-- Botón para mostrar/ocultar la columna -->
          <button
            (click)="collapsed.update((v) => !v)"
            class="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
            [attr.title]="collapsed() ? 'Mostrar menú' : 'Ocultar menú'"
            [attr.aria-label]="collapsed() ? 'Mostrar menú' : 'Ocultar menú'"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <div class="flex items-center gap-2">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white"
              >R</span
            >
            <span class="text-sm font-semibold text-slate-900">
              Panel administrativo
            </span>
          </div>
        </div>
      </header>

      <div
        class="mx-auto flex min-h-0 w-full max-w-7xl flex-1 gap-8 overflow-hidden px-4 py-8 sm:px-6"
      >
        <!-- Columna lateral: usuario + menú, colapsable -->
        @if (!collapsed()) {
          <aside class="flex w-56 shrink-0 flex-col gap-6">
            <div class="rounded-xl border border-slate-200 bg-white p-4">
              @if (auth.user(); as user) {
                <p class="text-sm font-medium text-slate-900">
                  {{ user.fullName }}
                </p>
                <p class="text-xs text-slate-500">{{ user.email }}</p>
                <p class="mt-1 text-xs text-brand-600">Rol: {{ user.role }}</p>
              }
              <button
                (click)="auth.logout()"
                class="mt-4 w-full rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Cerrar sesión
              </button>
            </div>
            <nav class="space-y-1">
              @for (item of menu; track item.path) {
                <a
                  [routerLink]="item.path"
                  routerLinkActive="bg-white shadow-sm text-brand-700 font-medium"
                  class="block rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-white"
                >
                  {{ item.label }}
                </a>
              }
            </nav>
          </aside>
        }
        <main class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pr-2">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly collapsed = signal(false);

  protected readonly menu = [
    { path: '/admin/productos', label: 'Productos' },
    { path: '/admin/categorias', label: 'Categorías' },
    { path: '/admin/marcas', label: 'Marcas' },
    { path: '/admin/importaciones', label: 'Importaciones' },
  ];

  ngOnInit(): void {
    if (!this.auth.user()) this.auth.loadUser().subscribe();
  }
}