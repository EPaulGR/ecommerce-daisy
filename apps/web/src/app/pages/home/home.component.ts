import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="bg-brand-50">
      <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <h1
          class="max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
        >
          Sales Parts Castillo: refacciones para tractocamiones y tractores en Oaxaca
        </h1>
        <p class="mt-6 max-w-2xl text-lg text-slate-600">
          Encuentra la pieza que necesitas: busca por nombre, código o número de
          parte y confirma disponibilidad antes de visitarnos.
        </p>
        <div class="mt-10 flex flex-wrap gap-4">
          <a
            routerLink="/catalogo"
            class="rounded-lg bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700"
          >
            Explorar catálogo
          </a>
          <a
            routerLink="/contacto"
            class="rounded-lg border border-brand-600 px-6 py-3 font-medium text-brand-600 hover:bg-brand-50"
          >
            Contáctanos
          </a>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 class="text-2xl font-semibold text-slate-900">¿Por qué elegirnos?</h2>
      <div class="mt-8 grid gap-8 sm:grid-cols-3">
        @for (item of features; track item.title) {
          <div class="rounded-xl border border-slate-200 p-6">
            <h3 class="font-semibold text-slate-900">{{ item.title }}</h3>
            <p class="mt-2 text-sm text-slate-600">{{ item.description }}</p>
          </div>
        }
      </div>
    </section>
  `,
})
export class HomeComponent implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.setPage(
      'Inicio',
      'Sales Parts Castillo: refacciones para tractocamiones y tractores en Oaxaca. Busca por nombre, código o número de parte.',
    );
  }

  protected readonly features = [
    {
      title: 'Amplio catálogo',
      description:
        'Refacciones para tractocamiones y tractores de las principales marcas.',
    },
    {
      title: 'Búsqueda precisa',
      description:
        'Encuentra por nombre, código de producto o número de parte del fabricante.',
    },
    {
      title: 'Asesoría directa',
      description:
        'Contáctanos por WhatsApp y te ayudamos a identificar la pieza correcta.',
    },
  ];
}