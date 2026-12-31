import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import ExcelJS from 'exceljs';
import { XMLParser } from 'fast-xml-parser';
import { Product } from '../../database/entities/product.entity.js';
import { Brand } from '../../database/entities/brand.entity.js';
import { Category } from '../../database/entities/category.entity.js';
import { ImportJob } from '../../database/entities/import-job.entity.js';

interface RowError {
  row: number;
  field: string;
  message: string;
}

@Injectable()
export class ImportsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(Brand) private readonly brands: Repository<Brand>,
    @InjectRepository(Category)
    private readonly categories: Repository<Category>,
    @InjectRepository(ImportJob)
    private readonly jobs: Repository<ImportJob>,
  ) {}

  // ---------- Historial ----------

  async history(): Promise<ImportJob[]> {
    return this.jobs.find({ order: { createdAt: 'DESC' }, take: 100 });
  }

  async getJob(id: number): Promise<ImportJob> {
    const job = await this.jobs.findOne({ where: { id } });
    if (!job) throw new NotFoundException(`Importación ${id} no encontrada`);
    return job;
  }

  // ---------- Excel ----------

  async importExcel(
    buffer: Buffer,
    userId: number | null,
  ): Promise<ImportJob> {
    const job = this.jobs.create({
      sourceType: 'excel',
      fileName: 'importacion.xlsx',
      userId,
      status: 'processing',
    });
    await this.jobs.save(job);

    const errors: RowError[] = [];
    try {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer);
      const ws = wb.worksheets[0];
      if (!ws) throw new Error('El archivo no contiene hojas');

      const headerRow = ws.getRow(1);
      const headers = headerRow.values as unknown[];
      const colIndex: Record<string, number> = {};
      headers.forEach((h, i) => {
        if (typeof h === 'string') colIndex[h.trim().toLowerCase()] = i;
      });

      const required = ['nombre', 'sku'];
      for (const r of required) {
        if (!(r in colIndex)) {
          throw new Error(`Falta la columna obligatoria "${r}"`);
        }
      }

      let inserted = 0;
      let updated = 0;
      let total = 0;

      ws.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        total++;
        const get = (col: string) => {
          const idx = colIndex[col];
          if (idx === undefined) return null;
          const cell = row.getCell(idx + 1).value;
          if (cell == null) return null;
          const v = typeof cell === 'object' && 'text' in (cell as object)
            ? (cell as { text: string }).text
            : String(cell);
          return v.trim() || null;
        };

        const name = get('nombre');
        const sku = get('sku');
        if (!name || !sku) {
          errors.push({ row: rowNumber, field: 'nombre/sku', message: 'Nombre y SKU son obligatorios' });
          return;
        }

        const price = get('precio');
        const stockRaw = get('existencias') ?? get('stock');

        this.upsertProduct(
          {
            name,
            sku,
            partNumber: get('numero de parte') ?? get('numero_de_parte'),
            description: get('descripcion') ?? get('descripción'),
            price: price ? String(Number(price) || 0) : null,
            stock: stockRaw ? Number(stockRaw) || 0 : 0,
          },
          get('marca'),
          get('categoria'),
        ).then((r) => (r === 'inserted' ? inserted++ : updated++));
      });

      // Espera breve a las upserts en curso (en producción: procesar en cola)
      await new Promise((r) => setTimeout(r, 500));

      job.totalRows = total;
      job.insertedRows = inserted;
      job.updatedRows = updated;
      job.errorRows = errors.length;
      job.errors = errors as unknown[];
      job.status = errors.length ? 'completed_with_errors' : 'completed';
      job.finishedAt = new Date();
    } catch (e) {
      job.status = 'failed';
      job.errors = [{ row: 0, field: 'archivo', message: (e as Error).message }];
      job.finishedAt = new Date();
    }
    return this.jobs.save(job);
  }

  private async upsertProduct(
    data: {
      name: string;
      sku: string;
      partNumber: string | null;
      description: string | null;
      price: string | null;
      stock: number;
    },
    brandName: string | null,
    categoryName: string | null,
  ): Promise<'inserted' | 'updated'> {
    let product = await this.products.findOne({ where: { sku: data.sku } });
    let isNew = false;
    if (!product) {
      product = this.products.create(data);
      isNew = true;
    } else {
      Object.assign(product, data);
    }
    if (brandName) {
      let brand = await this.brands.findOne({ where: { name: brandName } });
      if (!brand) brand = await this.brands.save(this.brands.create({ name: brandName, slug: slugify(brandName) }));
      product.brandId = brand.id;
    }
    if (categoryName) {
      let category = await this.categories.findOne({ where: { name: categoryName } });
      if (!category) category = await this.categories.save(this.categories.create({ name: categoryName, slug: slugify(categoryName) }));
      product.categoryId = category.id;
    }
    await this.products.save(product);
    return isNew ? 'inserted' : 'updated';
  }

  async exportExcel(): Promise<Buffer> {
    const products = await this.products.find({
      relations: { brand: true, category: true },
      order: { name: 'ASC' },
    });

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Inventario');
    ws.columns = [
      { header: 'sku', key: 'sku', width: 16 },
      { header: 'nombre', key: 'name', width: 48 },
      { header: 'numero de parte', key: 'partNumber', width: 18 },
      { header: 'marca', key: 'brand', width: 18 },
      { header: 'categoria', key: 'category', width: 18 },
      { header: 'precio', key: 'price', width: 12 },
      { header: 'existencias', key: 'stock', width: 12 },
      { header: 'descripcion', key: 'description', width: 60 },
    ];
    for (const p of products) {
      ws.addRow({
        sku: p.sku,
        name: p.name,
        partNumber: p.partNumber,
        brand: p.brand?.name ?? '',
        category: p.category?.name ?? '',
        price: p.price ? Number(p.price) : null,
        stock: p.stock,
        description: p.description ?? '',
      });
    }
    const buf = await wb.xlsx.writeBuffer();
    return Buffer.from(buf);
  }

  // ---------- XML ----------

  async importXml(buffer: Buffer, userId: number | null): Promise<ImportJob> {
    const job = this.jobs.create({
      sourceType: 'xml',
      fileName: 'importacion.xml',
      userId,
      status: 'processing',
    });
    await this.jobs.save(job);

    const errors: RowError[] = [];
    try {
      const parser = new XMLParser({
        ignoreAttributes: false,
        parseTagValue: true,
        trimValues: true,
      });
      const doc = parser.parse(buffer.toString('utf-8'));

      // Formato esperado (flexible): <catalogo><producto>... con hijos
      // sku, nombre, numeroParte/partNumber, marca, categoria, precio, existencias
      const rootKey = Object.keys(doc).find(
        (k) => !k.startsWith('?') && !k.startsWith('!'),
      );
      const root = rootKey ? doc[rootKey] : doc;
      const items: Record<string, unknown>[] =
        root?.producto ?? root?.producto ?? root?.item ?? [];
      const list = Array.isArray(items) ? items : [items].filter(Boolean);

      let inserted = 0;
      let updated = 0;
      for (let i = 0; i < list.length; i++) {
        const item = list[i] as Record<string, string>;
        const get = (...keys: string[]) => {
          for (const k of keys) if (item[k] != null) return String(item[k]).trim() || null;
          return null;
        };
        const name = get('nombre', 'name');
        const sku = get('sku', 'codigo', 'code');
        if (!name || !sku) {
          errors.push({ row: i + 2, field: 'nombre/sku', message: 'Nombre y SKU son obligatorios' });
          continue;
        }
        const result = await this.upsertProduct(
          {
            name,
            sku,
            partNumber: get('numeroParte', 'partNumber', 'parte'),
            description: get('descripcion', 'description'),
            price: get('precio', 'price'),
            stock: Number(get('existencias', 'stock') ?? 0) || 0,
          },
          get('marca', 'brand'),
          get('categoria', 'category'),
        );
        if (result === 'inserted') inserted++;
        else updated++;
      }

      job.totalRows = list.length;
      job.insertedRows = inserted;
      job.updatedRows = updated;
      job.errorRows = errors.length;
      job.errors = errors as unknown[];
      job.status = errors.length ? 'completed_with_errors' : 'completed';
      job.finishedAt = new Date();
    } catch (e) {
      job.status = 'failed';
      job.errors = [{ row: 0, field: 'archivo', message: (e as Error).message }];
      job.finishedAt = new Date();
    }
    return this.jobs.save(job);
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}