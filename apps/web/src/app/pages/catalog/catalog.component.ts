import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  ApiService,
  Brand,
  Category,
  Product,
  ProductImage,
} from '../../core/api.service';
import { forkJoin, map } from 'rxjs';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 class="text-3xl font-bold text-slate-900">Catálogo</h1>

      <form (ngSubmit)="search()" class="mt-6 flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          [(ngModel)]="query"
          placeholder="Buscar por nombre, código o número de parte..."
          class="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
        />
        <select
          [(ngModel)]="categoryId"
          name="category"
          (ngModelChange)="search()"
          class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
        >
          <option [ngValue]="null">Todas las categorías</option>
          @for (c of categories(); track c.id) {
            <option [ngValue]="c.id">{{ c.name }}</option>
          }
        </select>
        <select
          [(ngModel)]="brandId"
          name="brand"
          (ngModelChange)="search()"
          class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
        >
          <option [ngValue]="null">Todas las marcas</option>
          @for (b of brands(); track b.id) {
            <option [ngValue]="b.id">{{ b.name }}</option>
          }
        </select>
        <button
          type="submit"
          class="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          Buscar
        </button>
      </form>

      @if (loading()) {
        <p class="mt-10 text-slate-500">Cargando productos...</p>
      } @else if (error()) {
        <p class="mt-10 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          No fue posible conectar con el catálogo. Verifica que la API esté en
          ejecución en <code>localhost:3000</code>.
        </p>
      } @else if (products().length === 0) {
        <p class="mt-10 text-slate-500">No se encontraron productos.</p>
      } @else {
        <p class="mt-8 text-sm text-slate-500">
          {{ total() }} productos encontrados
        </p>
        <div class="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          @for (p of products(); track p.id) {
            <a
              [routerLink]="['/producto', p.id]"
              class="rounded-xl border border-slate-200 p-5 transition hover:border-brand-500 hover:shadow-sm"
            >
              <div
                class="flex h-32 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400"
              >
                @if (images(p.id); as img) {
                  <img
                    [src]="api.baseUrlFor(img.url)"
                    [alt]="img.altText ?? p.name"
                    class="h-full w-full object-cover"
                    loading="lazy"
                  />
                } @else {
                  Sin imagen
                }
              </div>
              <h3 class="mt-4 font-medium text-slate-900">{{ p.name }}</h3>
              @if (p.brand) {
                <p class="mt-1 text-sm text-slate-500">{{ p.brand.name }}</p>
              }
              @if (p.partNumber) {
                <p class="mt-1 font-mono text-xs text-slate-400">
                  {{ p.partNumber }}
                </p>
              }
              @if (p.pricePublic && p.price) {
                <p class="mt-3 font-semibold text-brand-600">
                  {{ p.price | currency: 'MXN' : 'symbol' : '1.2-2' }}
                </p>
              }
              @if (p.stockPublic) {
                <p
                  class="mt-1 text-xs"
                  [class.text-emerald-600]="p.stock > 0"
                  [class.text-red-500]="p.stock === 0"
                >
                  {{ p.stock > 0 ? 'Disponible' : 'Agotado' }}
                </p>
              }
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly seo = inject(SeoService);

  protected readonly products = signal<Product[]>([]);
  protected readonly imageMap = signal<Map<number, ProductImage>>(new Map());
  protected readonly categories = signal<Category[]>([]);
  protected readonly brands = signal<Brand[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);

  query = '';
  categoryId: number | null = null;
  brandId: number | null = null;

  ngOnInit(): void {
    this.seo.setPage(
      'Catálogo',
      'Explora el catálogo de refacciones para tractocamiones: filtros por categoría y marca, búsqueda por número de parte.',
    );
    this.api.getCategories().subscribe({
      next: (c) => this.categories.set(c),
      error: () => undefined,
    });
    this.api.getBrands().subscribe({
      next: (b) => this.brands.set(b),
      error: () => undefined,
    });
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.api
      .getProducts({
        q: this.query || undefined,
        categoryId: this.categoryId ?? undefined,
        brandId: this.brandId ?? undefined,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.data);
          this.total.set(res.total);
          this.loading.set(false);
          this.loadImages(res.data);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  protected search(): void {
    this.load();
  }

  private loadImages(products: Product[]): void {
    if (products.length === 0) return;
    this.imageMap.set(new Map());
    forkJoin(
      products.map((p) =>
        this.api.getProductImages(p.id).pipe(
          map((imgs: ProductImage[]) => ({ id: p.id, img: imgs[0] ?? null })),
        ),
      ),
    ).subscribe({
      next: (results) => {
        const map = new Map<number, ProductImage>();
        for (const r of results) if (r.img) map.set(r.id, r.img);
        this.imageMap.set(map);
      },
      error: () => undefined,
    });
  }

  protected images(productId: number): ProductImage | null {
    return this.imageMap().get(productId) ?? null;
  }
}