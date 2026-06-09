import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OrdenItem {
  id: number;
  id_orden: number;
  id_producto: number;
  cantidad: number;
  precio: number;
}

export interface AllOrdenItem {
  id: number;
  id_orden: number;
  id_producto: number;
  cantidad: number;
  precio: number;
  nombre_producto: string;
  url_imagen: string;
}

export interface Orden {
  id: number;
  id_usuario: number;
  fecha_creacion: string;
  precio_total: number;
  estatus: string;
  id_direccion: number;
  items?: OrdenItem[];
}

@Injectable({ providedIn: 'root' })
export class OrdenesService {
  private http = inject(HttpClient);
  private apiUrl = '/api/ordenes';

  createOrden(precio_total: number, id_direccion: number): Observable<{ message: string; orden: Orden }> {
    return this.http.post<{ message: string; orden: Orden }>(this.apiUrl, { precio_total, id_direccion });
  }

  createOrdenItem(data: { id_orden: number; id_producto: number; cantidad: number; precio: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/items`, data);
  }

  getOrdenes(): Observable<Orden[]> {
    return this.http.get<Orden[]>(this.apiUrl);
  }

  getOrdenesWithItems(): Observable<Orden[]> {
    return this.http.get<Orden[]>(`${this.apiUrl}/with-items`);
  }

  getOrdenItems(idOrden: number): Observable<OrdenItem[]> {
    return this.http.get<OrdenItem[]>(`${this.apiUrl}/${idOrden}/items`);
  }
  getAllOrdenItems(idOrden: number): Observable<AllOrdenItem[]> {
    return this.http.get<AllOrdenItem[]>(`${this.apiUrl}/${idOrden}/items-all`);
  }
}
