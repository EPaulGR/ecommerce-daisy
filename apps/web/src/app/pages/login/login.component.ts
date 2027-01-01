import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="flex min-h-[70vh] items-center justify-center px-4">
      <div class="w-full max-w-md rounded-xl border border-slate-200 p-8">
        <h1 class="text-2xl font-bold text-slate-900">
          Sales Parts Castillo
        </h1>
        <p class="mt-1 text-sm font-medium text-brand-600">Iniciar sesión</p>
        <p class="mt-2 text-sm text-slate-500">
          Acceso al panel administrativo del catálogo.
        </p>

        <form (ngSubmit)="submit()" class="mt-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700">
              Correo electrónico
            </label>
            <input
              type="email"
              name="email"
              [(ngModel)]="email"
              required
              class="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              [(ngModel)]="password"
              required
              class="mt-1 w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>

          @if (error()) {
            <p class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {{ error() }}
            </p>
          }

          <button
            type="submit"
            [disabled]="loading()"
            class="w-full rounded-lg bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {{ loading() ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);

  email = '';
  password = '';
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(false);

  protected submit(): void {
    this.error.set(null);
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      error: (err) => {
        this.error.set(
          err.status === 401
            ? 'Credenciales inválidas.'
            : 'No fue posible conectar con el servidor.',
        );
        this.loading.set(false);
      },
    });
  }
}