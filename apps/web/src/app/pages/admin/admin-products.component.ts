import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, map } from 'rxjs';
import {
  ApiService,
  Brand,
  Category,
  Product,
  ProductImage,
} from '../../core/api.service';

interface ProductForm extends Omit<Partial<Product>, 'price'> {
  price?: number | null;
}

@Component({
  selector: 'app-admin-products',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecimalPipe],
  template: `
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Productos</h1>
      <button
        (click)="openForm()"
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        + Nuevo producto
      </button>
    </div>

    <div class="mt-6 overflow-x-auto rounded-xl border border-slate-200">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3"></th>
            <th class="px-4 py-3">SKU</th>
            <th class="px-4 py-3">Nombre</th>
            <th class="px-4 py-3">Marca</th>
            <th class="px-4 py-3">Categoría</th>
            <th class="px-4 py-3">Precio</th>
            <th class="px-4 py-3">Stock</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          @for (p of products(); track p.id) {
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">
                @if (thumbnail(p.id); as img) {
                  <img
                    [src]="api.baseUrlFor(img.url)"
                    [alt]="img.altText ?? p.name"
                    class="h-10 w-10 rounded-md border border-slate-200 object-cover"
                    loading="lazy"
                  />
                } @else {
                  <div
                    class="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-[9px] text-slate-400"
                  >
                    —
                  </div>
                }
              </td>
              <td class="px-4 py-3 font-mono text-xs">{{ p.sku }}</td>
              <td class="px-4 py-3 font-medium text-slate-900">{{ p.name }}</td>
              <td class="px-4 py-3">{{ p.brand?.name ?? '—' }}</td>
              <td class="px-4 py-3">{{ p.category?.name ?? '—' }}</td>
              <td class="px-4 py-3">
                {{ p.price ? (p.price | number : '1.2-2') : '—' }}
                @if (!p.pricePublic) {
                  <span class="text-xs text-slate-400">(oculto)</span>
                }
              </td>
              <td class="px-4 py-3">
                {{ p.stock }}
                @if (!p.stockPublic) {
                  <span class="text-xs text-slate-400">(oculto)</span>
                }
              </td>
              <td class="px-4 py-3 text-right">
                <button
                  (click)="openForm(p)"
                  class="text-brand-600 hover:underline"
                >
                  Editar
                </button>
                <button
                  (click)="remove(p)"
                  class="ml-3 text-red-500 hover:underline"
                >
                  Borrar
                </button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <!-- Modal de edición -->
    @if (editing()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        (click)="closeForm()"
      >
        <div
          class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6"
          (click)="$event.stopPropagation()"
        >
          <h2 class="text-lg font-semibold text-slate-900">
            {{ form.id ? 'Editar producto' : 'Nuevo producto' }}
          </h2>
          <form (ngSubmit)="save()" class="mt-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700">Nombre *</label>
              <input
                [(ngModel)]="form.name"
                name="name"
                required
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700">SKU</label>
                <input
                  [(ngModel)]="form.sku"
                  name="sku"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Nº de parte</label>
                <input
                  [(ngModel)]="form.partNumber"
                  name="partNumber"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Marca</label>
                <select
                  [(ngModel)]="form.brandId"
                  name="brandId"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option [ngValue]="null">—</option>
                  @for (b of brands(); track b.id) {
                    <option [ngValue]="b.id">{{ b.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Categoría</label>
                <select
                  [(ngModel)]="form.categoryId"
                  name="categoryId"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                >
                  <option [ngValue]="null">—</option>
                  @for (c of categories(); track c.id) {
                    <option [ngValue]="c.id">{{ c.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Precio (MXN)</label>
                <input
                  type="number"
                  step="0.01"
                  [(ngModel)]="form.price"
                  name="price"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Existencias</label>
                <input
                  type="number"
                  [(ngModel)]="form.stock"
                  name="stock"
                  class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700">Descripción</label>
              <textarea
                [(ngModel)]="form.description"
                name="description"
                rows="3"
                class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              ></textarea>
            </div>
            <div class="flex gap-6">
              <label class="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" [(ngModel)]="form.pricePublic" name="pricePublic" />
                Mostrar precio al público
              </label>
              <label class="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" [(ngModel)]="form.stockPublic" name="stockPublic" />
                Mostrar existencias
              </label>
            </div>

            <!-- Imágenes -->
            @if (form.id) {
              <div class="border-t border-slate-200 pt-4">
                <p class="text-sm font-medium text-slate-700">Fotografías</p>
                <div class="mt-2 flex flex-wrap gap-3">
                  @for (img of images(); track img.id) {
                    <div class="relative">
                      <img
                        [src]="api.baseUrlFor(img.url)"
                        [alt]="img.altText ?? ''"
                        class="h-16 w-16 rounded-lg border object-cover"
                        [class.border-brand-500]="img.isPrimary"
                        [class.border-slate-200]="!img.isPrimary"
                      />
                      @if (!img.isPrimary) {
                        <button
                          type="button"
                          (click)="makePrimary(img)"
                          class="absolute -top-1 -left-1 rounded-full bg-brand-600 px-1 text-[10px] text-white"
                          title="Hacer principal"
                        >
                          ★
                        </button>
                      }
                      <button
                        type="button"
                        (click)="removeImage(img)"
                        class="absolute -top-1 -right-1 rounded-full bg-red-500 px-1 text-[10px] text-white"
                        title="Eliminar"
                      >
                        ✕
                      </button>
                    </div>
                  }
                </div>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  (change)="uploadImage($event)"
                  class="mt-3 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:text-brand-700"
                />
              </div>
            }

            <div class="flex justify-end gap-3 pt-2">
              <button
                type="button"
                (click)="closeForm()"
                class="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AdminProductsComponent implements OnInit {
  protected readonly api = inject(ApiService);

  protected readonly products = signal<Product[]>([]);
  protected readonly brands = signal<Brand[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly images = signal<ProductImage[]>([]);
  protected readonly editing = signal<Product | null>(null);
  protected readonly thumbnailMap = signal<Map<number, ProductImage>>(new Map());

  protected form: ProductForm = {};

  ngOnInit(): void {
    this.load();
    this.api.getBrands().subscribe((b) => this.brands.set(b));
    this.api.getCategories().subscribe((c) => this.categories.set(c));
  }

  private load(): void {
    this.api.getProducts({ limit: 100 }).subscribe((res) => {
      this.products.set(res.data);
      this.loadThumbnails(res.data);
    });
  }

  private loadThumbnails(products: Product[]): void {
    if (products.length === 0) return;
    this.thumbnailMap.set(new Map());
    forkJoin(
      products.map((p) =>
        this.api.getProductImages(p.id).pipe(
          map((imgs: ProductImage[]) => ({
            id: p.id,
            img: imgs.find((i) => i.isPrimary) ?? imgs[0] ?? null,
          })),
        ),
      ),
    ).subscribe({
      next: (results) => {
        const map = new Map<number, ProductImage>();
        for (const r of results) if (r.img) map.set(r.id, r.img);
        this.thumbnailMap.set(map);
      },
      error: () => undefined,
    });
  }

  protected thumbnail(productId: number): ProductImage | null {
    return this.thumbnailMap().get(productId) ?? null;
  }

  protected openForm(p?: Product): void {
    this.form = p
      ? { ...p, price: p.price ? Number(p.price) : null }
      : { name: '', sku: '', partNumber: '', stock: 0, pricePublic: true, stockPublic: true };
    this.images.set([]);
    this.editing.set(p ?? null);
    if (p) this.api.getProductImages(p.id).subscribe((i) => this.images.set(i));
  }

  protected closeForm(): void {
    this.editing.set(null);
  }

  protected save(): void {
    const { price, ...rest } = this.form;
    const dto: Partial<Product> = {
      ...rest,
      price: price != null ? String(price) : null,
    };
    const done = () => {
      this.closeForm();
      this.load();
    };
    if (this.form.id) {
      this.api.updateProduct(this.form.id, dto).subscribe(done);
    } else {
      this.api.createProduct(dto).subscribe(done);
    }
  }

  protected remove(p: Product): void {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    this.api.deleteProduct(p.id).subscribe(() => this.load());
  }

  protected uploadImage(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !this.form.id) return;
    this.api.uploadImage(this.form.id, file).subscribe((img) => {
      this.images.update((list) => [...list, img]);
      input.value = '';
    });
  }

  protected makePrimary(img: ProductImage): void {
    this.api.setPrimaryImage(img.id).subscribe(() => this.reloadImages());
  }

  protected removeImage(img: ProductImage): void {
    this.api.deleteImage(img.id).subscribe(() => this.reloadImages());
  }

  private reloadImages(): void {
    if (!this.form.id) return;
    this.api
      .getProductImages(this.form.id)
      .subscribe((i) => this.images.set(i));
  }
}