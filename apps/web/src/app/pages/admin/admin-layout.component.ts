import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
      <aside class="w-56 shrink-0">
        <div class="rounded-xl border border-slate-200 p-4">
          @if (auth.user(); as user) {
            <p class="text-sm font-medium text-slate-900">{{ user.fullName }}</p>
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
        <nav class="mt-6 space-y-1">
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
      <main class="min-w-0 flex-1">
        <router-outlet />
      </main>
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