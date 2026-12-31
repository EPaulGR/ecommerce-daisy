import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ImportJob } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-admin-imports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePipe],
  template: `
    <h1 class="text-2xl font-bold text-slate-900">Importaciones y exportación</h1>

    <div class="mt-6 grid gap-6 sm:grid-cols-2">
      <!-- Importar Excel -->
      <div class="rounded-xl border border-slate-200 p-6">
        <h2 class="font-semibold text-slate-900">Importar Excel</h2>
        <p class="mt-1 text-sm text-slate-500">
          Columnas: <code class="text-xs">sku</code>,
          <code class="text-xs">nombre</code>,
          <code class="text-xs">numero de parte</code>,
          <code class="text-xs">marca</code>,
          <code class="text-xs">categoria</code>,
          <code class="text-xs">precio</code>,
          <code class="text-xs">existencias</code>
        </p>
        <input
          type="file"
          accept=".xlsx,.xls"
          (change)="importExcel($event)"
          class="mt-4 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:text-brand-700"
        />
      </div>

      <!-- Importar XML -->
      <div class="rounded-xl border border-slate-200 p-6">
        <h2 class="font-semibold text-slate-900">Procesar XML</h2>
        <p class="mt-1 text-sm text-slate-500">
          Elementos <code class="text-xs">&lt;producto&gt;</code> con
          <code class="text-xs">sku</code>,
          <code class="text-xs">nombre</code>, etc.
        </p>
        <input
          type="file"
          accept=".xml"
          (change)="importXml($event)"
          class="mt-4 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:text-brand-700"
        />
      </div>
    </div>

    <!-- Exportar -->
    <div class="mt-6 rounded-xl border border-slate-200 p-6">
      <h2 class="font-semibold text-slate-900">Exportar inventario</h2>
      <p class="mt-1 text-sm text-slate-500">
        Descarga todo el catálogo actual en Excel.
      </p>
      <button
        (click)="exportExcel()"
        class="mt-4 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Descargar inventario.xlsx
      </button>
      @if (exportError()) {
        <p class="mt-2 text-sm text-red-600">{{ exportError() }}</p>
      }
    </div>

    <!-- Historial -->
    <h2 class="mt-10 text-lg font-semibold text-slate-900">Historial de importaciones</h2>
    <div class="mt-4 overflow-x-auto rounded-xl border border-slate-200">
      <table class="w-full text-left text-sm">
        <thead class="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th class="px-4 py-3">#</th>
            <th class="px-4 py-3">Tipo</th>
            <th class="px-4 py-3">Fecha</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-4 py-3">Insertados</th>
            <th class="px-4 py-3">Actualizados</th>
            <th class="px-4 py-3">Errores</th>
            <th class="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          @for (j of jobs(); track j.id) {
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-3">{{ j.id }}</td>
              <td class="px-4 py-3 uppercase">{{ j.sourceType }}</td>
              <td class="px-4 py-3 text-slate-500">
                {{ j.createdAt | date : 'short' }}
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2 py-0.5 text-xs"
                  [class.bg-emerald-100]="j.status === 'completed'"
                  [class.text-emerald-700]="j.status === 'completed'"
                  [class.bg-amber-100]="j.status === 'completed_with_errors'"
                  [class.text-amber-700]="j.status === 'completed_with_errors'"
                  [class.bg-red-100]="j.status === 'failed'"
                  [class.text-red-700]="j.status === 'failed'"
                  [class.bg-slate-100]="j.status === 'processing'"
                  [class.text-slate-600]="j.status === 'processing'"
                >
                  {{ j.status }}
                </span>
              </td>
              <td class="px-4 py-3">{{ j.insertedRows }}</td>
              <td class="px-4 py-3">{{ j.updatedRows }}</td>
              <td class="px-4 py-3" [class.text-red-600]="j.errorRows > 0">
                {{ j.errorRows }}
              </td>
              <td class="px-4 py-3">
                @if (j.errors.length) {
                  <button (click)="toggle(j.id)" class="text-brand-600 hover:underline">
                    {{ expanded() === j.id ? 'Ocultar' : 'Ver errores' }}
                  </button>
                }
              </td>
            </tr>
            @if (expanded() === j.id) {
              <tr>
                <td colspan="8" class="bg-slate-50 px-4 py-3">
                  <ul class="space-y-1 text-xs text-red-700">
                    @for (e of j.errors; track e.row) {
                      <li>Fila {{ e.row }} ({{ e.field }}): {{ e.message }}</li>
                    }
                  </ul>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminImportsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  protected readonly jobs = signal<ImportJob[]>([]);
  protected readonly expanded = signal<number | null>(null);
  protected readonly exportError = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  private load(): void {
    this.api.getImportJobs().subscribe((j) => this.jobs.set(j));
  }

  protected importExcel(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.api.importExcel(file).subscribe({
      next: () => {
        this.load();
        input.value = '';
      },
      error: () => alert('Error al importar el archivo'),
    });
  }

  protected importXml(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.api.importXml(file).subscribe({
      next: () => {
        this.load();
        input.value = '';
      },
      error: () => alert('Error al procesar el XML'),
    });
  }

  protected exportExcel(): void {
    this.exportError.set(null);
    const token = this.auth.tokenValue;
    fetch(this.api.exportExcelUrl(), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.blob();
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'inventario.xlsx';
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => this.exportError.set('No fue posible exportar. ¿Sesión iniciada?'));
  }

  protected toggle(id: number): void {
    this.expanded.set(this.expanded() === id ? null : id);
  }
}