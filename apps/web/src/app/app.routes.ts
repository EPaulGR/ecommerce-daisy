import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  // ---- Sitio público (header/footer propios) ----
  {
    path: '',
    loadComponent: () =>
      import('./layout/public-layout.component').then(
        (m) => m.PublicLayoutComponent,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'catalogo',
        loadComponent: () =>
          import('./pages/catalog/catalog.component').then(
            (m) => m.CatalogComponent,
          ),
      },
      {
        path: 'producto/:id',
        loadComponent: () =>
          import('./pages/product/product.component').then(
            (m) => m.ProductComponent,
          ),
      },
      {
        path: 'contacto',
        loadComponent: () =>
          import('./pages/contact/contact.component').then(
            (m) => m.ContactComponent,
          ),
      },
    ],
  },
  // ---- Login (pantalla propia, sin layout público) ----
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  // ---- Panel administrativo (layout aislado, solo personal) ----
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin-layout.component').then(
        (m) => m.AdminLayoutComponent,
      ),
    children: [
      {
        path: '',
        redirectTo: 'productos',
        pathMatch: 'full',
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('./pages/admin/admin-products.component').then(
            (m) => m.AdminProductsComponent,
          ),
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./pages/admin/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent,
          ),
      },
      {
        path: 'marcas',
        loadComponent: () =>
          import('./pages/admin/admin-brands.component').then(
            (m) => m.AdminBrandsComponent,
          ),
      },
      {
        path: 'importaciones',
        loadComponent: () =>
          import('./pages/admin/admin-imports.component').then(
            (m) => m.AdminImportsComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];