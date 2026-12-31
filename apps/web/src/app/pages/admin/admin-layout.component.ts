import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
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
          class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6"
        >
          <div class="flex items-center gap-2">
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white"
              >R</span
            >
            <span class="text-sm font-semibold text-slate-900">
              Panel administrativo
            </span>
          </div>
          @if (auth.user(); as user) {
            <div class="flex items-center gap-3 text-xs text-slate-500">
              <span>{{ user.fullName }}</span>
              <span
                class="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-700"
                >{{ user.role }}</span
              >
              <button
                (click)="auth.logout()"
                class="rounded-lg border border-slate-300 px-3 py-1.5 text-slate-600 hover:bg-slate-50"
              >
                Cerrar sesión
              </button>
            </div>
          }
        </div>
      </header>

      <div
        class="mx-auto flex min-h-0 w-full max-w-7xl flex-1 gap-8 overflow-hidden px-4 py-8 sm:px-6"
      >
        <aside class="w-56 shrink-0 self-start">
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
        <main class="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto pr-2">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent implements OnInit {
  protected readonly auth = inject(AuthService);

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