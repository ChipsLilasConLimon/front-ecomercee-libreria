import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CartItem {
  id: number;
  id_carrito: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  precio_subtotal: number;
  titulo: string;
  url_imagen: string;
}

export interface Cart {
  id: number;
  id_usuario: number;
  fecha_creacion: string;
  estatus: string;
  precio_total: number;
  items: CartItem[];
}

@Injectable({ providedIn: 'root' })
export class CarritoService {
  private http = inject(HttpClient);
  private apiUrl = '/api/carrito';

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.apiUrl);
  }

  createCart(): Observable<{ message: string; carrito: Cart }> {
    return this.http.post<{ message: string; carrito: Cart }>(this.apiUrl, {});
  }

  cartExists(): Observable<{ exists: boolean }> {
    return this.http.get<{ exists: boolean }>(`${this.apiUrl}/exists`);
  }

  addItem(id_producto: number, cantidad: number): Observable<{ message: string; carrito: Cart }> {
    return this.http.post<{ message: string; carrito: Cart }>(
      `${this.apiUrl}/items`,
      { id_producto, cantidad }
    );
  }

  updateItem(id: number, cantidad: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/items/${id}`, { cantidad });
  }

  removeItem(id: number): Observable<{ message: string; carrito: Cart | null }> {
    return this.http.delete<{ message: string; carrito: Cart | null }>(`${this.apiUrl}/items/${id}`);
  }

  deleteCart(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(this.apiUrl);
  }
}
