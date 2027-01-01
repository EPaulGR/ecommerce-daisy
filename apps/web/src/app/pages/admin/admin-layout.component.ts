import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
}

/** Layout aislado del panel administrativo: sidebar con deslizamiento. */
@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="relative flex h-screen overflow-hidden bg-slate-50">
      <!-- Columna lateral: ancho completo o rail de iconos -->
      <aside
        class="flex shrink-0 flex-col gap-6 overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-300 ease-in-out"
        [class.w-56]="!collapsed()"
        [class.w-16]="collapsed()"
      >
        <div
          class="flex h-full flex-col gap-6 overflow-y-auto px-3 pb-6 transition-[padding] duration-300"
          [class.pt-20]="collapsed()"
          [class.pt-6]="!collapsed()"
        >
          <!-- Usuario / avatar -->
          @if (!collapsed()) {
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
          } @else {
            <button
              (click)="userModal.set(true)"
              class="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100"
              title="Ver perfil"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </button>
          }

          <!-- Navegación -->
          <nav class="space-y-1">
            @for (item of menu; track item.path) {
              <a
                [routerLink]="item.path"
                routerLinkActive="bg-brand-50 text-brand-700 font-medium"
                class="group relative flex items-center rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                [class.justify-center]="collapsed()"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    [attr.d]="item.icon"
                  />
                </svg>
                @if (!collapsed()) {
                  <span class="ml-3 whitespace-nowrap">{{ item.label }}</span>
                } @else {
                  <!-- Tooltip al pasar el cursor -->
                  <span
                    class="pointer-events-none absolute left-full z-50 ml-2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                  >
                    {{ item.label }}
                  </span>
                }
              </a>
            }

            <!-- Cerrar sesión (solo en modo rail) -->
            @if (collapsed()) {
              <button
                (click)="auth.logout()"
                class="group relative flex w-full items-center justify-center rounded-lg px-3 py-2.5 text-slate-600 hover:bg-slate-50"
                title="Cerrar sesión"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span
                  class="pointer-events-none absolute left-full z-50 ml-2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 shadow transition-opacity group-hover:opacity-100"
                >
                  Cerrar sesión
                </span>
              </button>
            }
          </nav>
        </div>
      </aside>

      <!-- Pestaña para colapsar/expandir -->
      <button
        (click)="collapsed.update((v) => !v)"
        class="absolute top-5 z-50 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-md transition-[left] duration-300 ease-in-out hover:bg-slate-50"
        [style.left]="collapsed() ? '0.875rem' : 'calc(14rem - 1.125rem)'"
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
        [class.pl-20]="collapsed()"
        [class.pr-4]="collapsed()"
      >
        <router-outlet />
      </main>
    </div>

    <!-- Modal de perfil de usuario -->
    @if (userModal()) {
      <div
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
        (click)="userModal.set(false)"
      >
        <div
          class="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
          (click)="$event.stopPropagation()"
        >
          <div class="flex items-start justify-between">
            <h2 class="text-lg font-semibold text-slate-900">Mi perfil</h2>
            <button
              (click)="userModal.set(false)"
              class="text-slate-400 hover:text-slate-600"
              aria-label="Cerrar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          @if (auth.user(); as user) {
            <div class="mt-4 space-y-3 text-sm">
              <div class="flex items-center gap-3">
                <span
                  class="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </span>
                <div>
                  <p class="font-medium text-slate-900">{{ user.fullName }}</p>
                  <p class="text-xs text-slate-500">{{ user.email }}</p>
                </div>
              </div>
              <div class="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <p>
                  <span class="font-medium text-slate-700">Rol:</span>
                  {{ user.role }}
                </p>
              </div>
            </div>
            <button
              (click)="auth.logout()"
              class="mt-5 w-full rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cerrar sesión
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class AdminLayoutComponent implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly collapsed = signal(false);
  protected readonly userModal = signal(false);

  protected readonly menu: MenuItem[] = [
    {
      path: '/admin/productos',
      label: 'Productos',
      // Paquete/caja
      icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
    },
    {
      path: '/admin/categorias',
      label: 'Categorías',
      // Etiqueta
      icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z',
    },
    {
      path: '/admin/marcas',
      label: 'Marcas',
      // Estrella
      icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    },
    {
      path: '/admin/importaciones',
      label: 'Importaciones',
      // Subir
      icon: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
    },
  ];

  ngOnInit(): void {
    if (!this.auth.user()) this.auth.loadUser().subscribe();
  }
}