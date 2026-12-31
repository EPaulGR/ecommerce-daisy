import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface Brand {
  id: number;
  name: string;
  slug: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
}

export interface ProductImage {
  id: number;
  productId: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ImportJob {
  id: number;
  sourceType: 'excel' | 'xml';
  fileName: string;
  status: string;
  totalRows: number;
  insertedRows: number;
  updatedRows: number;
  errorRows: number;
  errors: { row: number; field: string; message: string }[];
  createdAt: string;
}

export interface Product {
  id: number;
  sku: string | null;
  partNumber: string | null;
  name: string;
  description: string | null;
  brand: Brand | null;
  category: Category | null;
  brandId: number | null;
  categoryId: number | null;
  price: string | null;
  stock: number;
  pricePublic: boolean;
  stockPublic: boolean;
  isActive: boolean;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api/v1';

  /** URL absoluta para recursos servidos por la API (p. ej. imágenes). */
  baseUrlFor(path: string): string {
    return `http://localhost:3000${path}`;
  }

  getProducts(params: {
    q?: string;
    categoryId?: number;
    brandId?: number;
    page?: number;
    limit?: number;
  }): Observable<Paginated<Product>> {
    let httpParams = new HttpParams().set('limit', params.limit ?? 20);
    if (params.q) httpParams = httpParams.set('q', params.q);
    if (params.categoryId)
      httpParams = httpParams.set('categoryId', params.categoryId);
    if (params.brandId) httpParams = httpParams.set('brandId', params.brandId);
    if (params.page) httpParams = httpParams.set('page', params.page);
    return this.http.get<Paginated<Product>>(`${this.baseUrl}/products`, {
      params: httpParams,
    });
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  /** Imágenes principales de varios productos en una sola petición. */
  getPrimaryImages(
    ids: number[],
  ): Observable<{ productId: number; url: string; altText: string | null }[]> {
    if (ids.length === 0) return of([]);
    const params = new HttpParams().set('ids', ids.join(','));
    return this.http.get<
      { productId: number; url: string; altText: string | null }[]
    >(`${this.baseUrl}/products/images`, { params });
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.baseUrl}/brands`);
  }

  // ---- Escritura (requiere token) ----

  createProduct(dto: Partial<Product>): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, dto);
  }

  updateProduct(id: number, dto: Partial<Product>): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, dto);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/products/${id}`);
  }

  createCategory(dto: { name: string; parentId?: number }): Observable<Category> {
    return this.http.post<Category>(`${this.baseUrl}/categories`, dto);
  }

  updateCategory(id: number, dto: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/categories/${id}`, dto);
  }

  deleteCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categories/${id}`);
  }

  createBrand(dto: { name: string }): Observable<Brand> {
    return this.http.post<Brand>(`${this.baseUrl}/brands`, dto);
  }

  updateBrand(id: number, dto: { name: string }): Observable<Brand> {
    return this.http.put<Brand>(`${this.baseUrl}/brands/${id}`, dto);
  }

  deleteBrand(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/brands/${id}`);
  }

  // ---- Importaciones ----

  getImportJobs(): Observable<ImportJob[]> {
    return this.http.get<ImportJob[]>(`${this.baseUrl}/imports`);
  }

  importExcel(file: File): Observable<ImportJob> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportJob>(`${this.baseUrl}/imports/excel`, form);
  }

  importXml(file: File): Observable<ImportJob> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ImportJob>(`${this.baseUrl}/imports/xml`, form);
  }

  exportExcelUrl(): string {
    return `${this.baseUrl}/export/excel`;
  }

  // ---- Imágenes ----

  getProductImages(productId: number): Observable<ProductImage[]> {
    return this.http.get<ProductImage[]>(
      `${this.baseUrl}/products/${productId}/images`,
    );
  }

  uploadImage(
    productId: number,
    file: File,
    altText?: string,
  ): Observable<ProductImage> {
    const form = new FormData();
    form.append('file', file);
    if (altText) form.append('altText', altText);
    return this.http.post<ProductImage>(
      `${this.baseUrl}/products/${productId}/images`,
      form,
    );
  }

  setPrimaryImage(imageId: number): Observable<ProductImage> {
    return this.http.post<ProductImage>(
      `${this.baseUrl}/images/${imageId}/primary`,
      {},
    );
  }

  deleteImage(imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/images/${imageId}`);
  }
}