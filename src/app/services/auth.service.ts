import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuthUser {
  nombre: string;
  apellido: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  currentUser = signal<AuthUser | null>(null);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    const token = localStorage.getItem('token');
    const nombre = localStorage.getItem('nombre');
    const apellido = localStorage.getItem('apellido');
    if (token && nombre && apellido) {
      this.currentUser.set({ nombre, apellido });
    }
  }

  doLogin(correo: string, password: string): Observable<any> {
    return this.http.post('/api/auth/login', { correo, password });
  }

  saveSession(token: string, nombre: string, apellido: string) {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem('token', token);
    localStorage.setItem('nombre', nombre);
    localStorage.setItem('apellido', apellido);
    this.currentUser.set({ nombre, apellido });
  }

  logout() {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('apellido');
    this.currentUser.set(null);
  }

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return localStorage.getItem('token');
  }
}
