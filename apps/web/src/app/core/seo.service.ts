import { Injectable } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';

/** SEO inicial: título y descripción por ruta. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private readonly title: Title,
    private readonly meta: Meta,
  ) {}

  setPage(title: string, description?: string): void {
    this.title.setTitle(`${title} — Refacciones del Valle`);
    if (description) {
      this.meta.updateTag({ name: 'description', content: description });
    }
  }
}