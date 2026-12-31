import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

/** Layout aislado del panel administrativo: sidebar con deslizamiento. */
@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="relative flex h-screen overflow-hidden bg-slate-50">
      <!-- Columna lateral con animación de deslizamiento -->
      <aside
        class="shrink-0 overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-300 ease-in-out"
        [class.w-56]="!collapsed()"
        [class.w-0]="collapsed()"
        [class.border-r-0]="collapsed()"
      >
        <div class="flex h-full w-56 flex-col gap-6 overflow-y-auto px-4 py-6">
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
                class="block whitespace-nowrap rounded-lg px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
              >
                {{ item.label }}
              </a>
            }
          </nav>
        </div>
      </aside>

      <!-- Pestaña pegada al borde de la columna -->
      <button
        (click)="collapsed.update((v) => !v)"
        class="absolute top-5 z-50 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-md transition-[left] duration-300 ease-in-out hover:bg-slate-50"
        [style.left]="collapsed() ? '0.75rem' : 'calc(14rem - 1.125rem)'"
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
              d="M13 5l7 7-7 7M4 5l7 7-7 7"
            />
          } @else {
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M11 19l-7-7 7-7M18 19l-7-7 7-7"
            />
          }
        </svg>
      </button>

      <main
        class="min-h-0 min-w-0 flex-1 overflow-y-auto py-8 transition-[padding] duration-300 ease-in-out"
        [class.px-8]="!collapsed()"
        [class.pl-16]="collapsed()"
        [class.pr-8]="collapsed()"
      >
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