import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Brand } from '../../core/api.service';

@Component({
  selector: 'app-admin-brands',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Marcas</h1>
      <button
        (click)="openForm()"
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        + Nueva marca
      </button>
    </div>

    <div class="mt-6 overflow-hidden rounded-xl border border-slate-200">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">Nombre</th>
            <th class="px-4 py-3">Slug</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          @for (b of brands(); track b.id) {
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3 font-medium text-slate-900">{{ b.name }}</td>
              <td class="px-4 py-3 font-mono text-xs text-slate-500">{{ b.slug }}</td>
              <td class="px-4 py-3 text-right">
                <button (click)="openForm(b)" class="text-brand-600 hover:underline">Editar</button>
                <button (click)="remove(b)" class="ml-3 text-red-500 hover:underline">Borrar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (formName !== null) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" (click)="closeForm()">
        <div class="w-full max-w-sm rounded-xl bg-white p-6" (click)="$event.stopPropagation()">
          <h2 class="text-lg font-semibold text-slate-900">
            {{ editingId ? 'Editar marca' : 'Nueva marca' }}
          </h2>
          <form (ngSubmit)="save()" class="mt-4 space-y-4">
            <input
              [(ngModel)]="formName"
              name="name"
              required
              placeholder="Nombre"
              class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div class="flex justify-end gap-3">
              <button type="button" (click)="closeForm()" class="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-600">Cancelar</button>
              <button type="submit" class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class AdminBrandsComponent implements OnInit {
  private readonly api = inject(ApiService);

  protected readonly brands = signal<Brand[]>([]);
  protected formName: string | null = null;
  protected editingId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.getBrands().subscribe((b) => this.brands.set(b));
  }

  protected openForm(b?: Brand): void {
    this.editingId = b?.id ?? null;
    this.formName = b?.name ?? '';
  }

  protected closeForm(): void {
    this.formName = null;
    this.editingId = null;
  }

  protected save(): void {
    const name = this.formName?.trim();
    if (!name) return;
    const done = () => {
      this.closeForm();
      this.load();
    };
    if (this.editingId) this.api.updateBrand(this.editingId, { name }).subscribe(done);
    else this.api.createBrand({ name }).subscribe(done);
  }

  protected remove(b: Brand): void {
    if (!confirm(`¿Eliminar la marca "${b.name}"?`)) return;
    this.api.deleteBrand(b.id).subscribe(() => this.load());
  }
}