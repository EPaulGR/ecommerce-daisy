import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 class="text-3xl font-bold text-slate-900">Contacto — Sales Parts Castillo</h1>
      <p class="mt-4 text-slate-600">
        Escríbenos por WhatsApp o visítanos en nuestra sucursal de Oaxaca.
        Te ayudamos a encontrar la refacción exacta para tu unidad.
      </p>

      <div class="mt-8 grid gap-6 sm:grid-cols-2">
        <a
          href="https://wa.me/529510000000"
          target="_blank"
          rel="noopener"
          class="rounded-xl border border-slate-200 p-6 hover:border-emerald-500"
        >
          <h2 class="font-semibold text-slate-900">WhatsApp</h2>
          <p class="mt-2 text-sm text-slate-600">
            Respuesta rápida en horario de negocio.
          </p>
        </a>
        <div class="rounded-xl border border-slate-200 p-6">
          <h2 class="font-semibold text-slate-900">Visítanos</h2>
          <p class="mt-2 text-sm text-slate-600">
            Oaxaca de Juárez, Oaxaca, México.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class ContactComponent {}