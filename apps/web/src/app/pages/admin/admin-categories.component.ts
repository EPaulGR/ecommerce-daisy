import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, Category } from '../../core/api.service';

@Component({
  selector: 'app-admin-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-slate-900">Categorías</h1>
      <button
        (click)="openForm()"
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        + Nueva categoría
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
          @for (c of categories(); track c.id) {
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3 font-medium text-slate-900">{{ c.name }}</td>
              <td class="px-4 py-3 font-mono text-xs text-slate-500">{{ c.slug }}</td>
              <td class="px-4 py-3 text-right">
                <button (click)="openForm(c)" class="text-brand-600 hover:underline">Editar</button>
                <button (click)="remove(c)" class="ml-3 text-red-500 hover:underline">Borrar</button>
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
            {{ editingId ? 'Editar categoría' : 'Nueva categoría' }}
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
export class AdminCategoriesComponent implements OnInit {
  private readonly api = inject(ApiService);

  protected readonly categories = signal<Category[]>([]);
  protected formName: string | null = null;
  protected editingId: number | null = null;

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.getCategories().subscribe((c) => this.categories.set(c));
  }

  protected openForm(c?: Category): void {
    this.editingId = c?.id ?? null;
    this.formName = c?.name ?? '';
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
    if (this.editingId) this.api.updateCategory(this.editingId, { name }).subscribe(done);
    else this.api.createCategory({ name }).subscribe(done);
  }

  protected remove(c: Category): void {
    if (!confirm(`¿Eliminar la categoría "${c.name}"?`)) return;
    this.api.deleteCategory(c.id).subscribe(() => this.load());
  }
}