import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Updateuser {
  nombre: string;
  apellido: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private apiUrl = '/api/auth/register';

  constructor(private http: HttpClient) {}

  registerUser(userData: { nombre: string; apellido: string; correo: string; password: string }): Observable<any> {
    return this.http.post(this.apiUrl, userData);
  }
  upadateUser(userData: { nombre: string; apellido: string;}): Observable<Updateuser> {
    return this.http.put<Updateuser>('/api/auth/update', userData);
  }
}
