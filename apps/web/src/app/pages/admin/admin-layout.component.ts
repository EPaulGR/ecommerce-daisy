import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

/** Layout aislado del panel administrativo: sin topbar, sidebar colapsable. */
@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex h-screen overflow-hidden bg-slate-50">
      <!-- Botón flotante para mostrar/ocultar el menú -->
      <button
        (click)="collapsed.update((v) => !v)"
        class="fixed top-4 z-50 rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition-all hover:bg-slate-50"
        [class.left-4]="collapsed()"
        [class.left-60]="!collapsed()"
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
          @if (collapsed()) {
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          } @else {
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          }
        </svg>
      </button>

      <!-- Columna lateral: usuario + menú, colapsable -->
      @if (!collapsed()) {
        <aside
          class="flex w-56 shrink-0 flex-col gap-6 overflow-y-auto border-r border-slate-200 bg-white px-4 py-16"
        >
          <div>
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
                routerLinkActive="bg-brand-50 text-brand-700 font-medium"
                class="block rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                {{ item.label }}
              </a>
            }
          </nav>
        </aside>
      }

      <main class="min-h-0 min-w-0 flex-1 overflow-y-auto px-8 py-8">
        <router-outlet />
      </main>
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