import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export interface AuthUser {
  id: number;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  fullName: string;
}

const TOKEN_KEY = 'daisy_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = 'http://localhost:3000/api/v1';

  private readonly tokenSignal = signal<string | null>(
    localStorage.getItem(TOKEN_KEY),
  );
  private readonly userSignal = signal<AuthUser | null>(null);

  readonly token = this.tokenSignal.asReadonly();
  readonly user = this.userSignal.asReadonly();
  readonly isLoggedIn = computed(() => this.tokenSignal() !== null);
  readonly role = computed(() => this.userSignal()?.role ?? null);

  get tokenValue(): string | null {
    return this.tokenSignal();
  }

  login(email: string, password: string) {
    return this.http
      .post<{ accessToken: string }>(`${this.baseUrl}/auth/login`, {
        email,
        password,
      })
      .pipe(
        tap((res) => {
          localStorage.setItem(TOKEN_KEY, res.accessToken);
          this.tokenSignal.set(res.accessToken);
          this.loadUser().subscribe(() => this.router.navigate(['/admin']));
        }),
      );
  }

  loadUser() {
    return this.http
      .get<AuthUser>(`${this.baseUrl}/auth/me`, {
        headers: { Authorization: `Bearer ${this.tokenSignal()}` },
      })
      .pipe(tap((user) => this.userSignal.set(user)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenSignal.set(null);
    this.userSignal.set(null);
    this.router.navigate(['/login']);
  }
}