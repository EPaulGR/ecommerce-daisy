import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService, Product, ProductImage } from '../../core/api.service';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-product',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      @if (product(); as p) {
        <div class="grid gap-10 lg:grid-cols-2">
          <div
            class="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400"
          >
            @if (image(); as img) {
              <img
                [src]="api.baseUrlFor(img.url)"
                [alt]="img.altText ?? p.name"
                class="h-full w-full object-cover"
              />
            } @else {
              Sin imagen
            }
          </div>
          <div>
            @if (p.category) {
              <p class="text-sm font-medium text-brand-600">
                {{ p.category.name }}
              </p>
            }
            <h1 class="mt-2 text-3xl font-bold text-slate-900">{{ p.name }}</h1>

            <dl class="mt-6 space-y-3 text-sm">
              @if (p.brand) {
                <div class="flex gap-2">
                  <dt class="w-32 text-slate-500">Marca</dt>
                  <dd class="font-medium text-slate-900">{{ p.brand.name }}</dd>
                </div>
              }
              @if (p.sku) {
                <div class="flex gap-2">
                  <dt class="w-32 text-slate-500">Código</dt>
                  <dd class="font-mono text-slate-900">{{ p.sku }}</dd>
                </div>
              }
              @if (p.partNumber) {
                <div class="flex gap-2">
                  <dt class="w-32 text-slate-500">Número de parte</dt>
                  <dd class="font-mono text-slate-900">{{ p.partNumber }}</dd>
                </div>
              }
              @if (p.pricePublic && p.price) {
                <div class="flex gap-2">
                  <dt class="w-32 text-slate-500">Precio</dt>
                  <dd class="font-semibold text-brand-600">
                    {{ p.price | number: '1.2-2' }} MXN
                  </dd>
                </div>
              }
              @if (p.stockPublic) {
                <div class="flex gap-2">
                  <dt class="w-32 text-slate-500">Disponibilidad</dt>
                  <dd
                    class="font-medium"
                    [class.text-emerald-600]="p.stock > 0"
                    [class.text-red-500]="p.stock === 0"
                  >
                    {{ p.stock > 0 ? 'Disponible (' + p.stock + ')' : 'Agotado' }}
                  </dd>
                </div>
              }
            </dl>

            @if (p.description) {
              <p class="mt-6 leading-relaxed text-slate-600">
                {{ p.description }}
              </p>
            }

            <a
              href="https://wa.me/529510000000?text={{ 'Hola, me interesa de Sales Parts Castillo: ' + p.name }}"
              target="_blank"
              rel="noopener"
              class="mt-8 inline-block rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700"
            >
              Preguntar por WhatsApp
            </a>
          </div>
        </div>
      } @else {
        <p class="text-slate-500">Cargando producto...</p>
      }
    </div>
  `,
})
export class ProductComponent implements OnInit {
  protected readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  protected readonly product = signal<Product | null>(null);
  protected readonly image = signal<ProductImage | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getProduct(id).subscribe({
      next: (p) => {
        this.product.set(p);
        this.seo.setPage(p.name, p.description ?? undefined);
      },
      error: () => undefined,
    });
    this.api.getProductImages(id).subscribe({
      next: (imgs) => this.image.set(imgs.find((i) => i.isPrimary) ?? imgs[0] ?? null),
      error: () => undefined,
    });
  }
}