import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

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

export interface Product {
  id: number;
  sku: string | null;
  partNumber: string | null;
  name: string;
  description: string | null;
  brand: Brand | null;
  category: Category | null;
  price: string | null;
  stock: number;
  pricePublic: boolean;
  stockPublic: boolean;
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

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.baseUrl}/brands`);
  }
}