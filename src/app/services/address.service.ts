import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Address {
  id: number;
  id_usuario: number;
  calle: string;
  ciudad: string;
  estado: string;
  codigo_postal: number;
  pais: string;
}

@Injectable({ providedIn: 'root' })
export class AddressService {
  private http = inject(HttpClient);
  private apiUrl = '/api/addresses';

  getAddresses(): Observable<Address[]> {
    return this.http.get<Address[]>(this.apiUrl);
  }

  createAddress(data: Omit<Address, 'id' | 'id_usuario'>): Observable<{ message: string; direcciones: Address[] }> {
    return this.http.post<{ message: string; direcciones: Address[] }>(this.apiUrl, data);
  }

  updateAddress(id: number, data: Partial<Omit<Address, 'id' | 'id_usuario'>>): Observable<{ message: string; direccion: Address }> {
    return this.http.put<{ message: string; direccion: Address }>(`${this.apiUrl}/${id}`, data);
  }

  deleteAddress(id: number): Observable<{ message: string; direcciones: Address[] }> {
    return this.http.delete<{ message: string; direcciones: Address[] }>(`${this.apiUrl}/${id}`);
  }
}
