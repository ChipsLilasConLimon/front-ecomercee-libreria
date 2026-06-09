import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Book {
  Id: number;
  Titulo: string;
  Url_imagen: string;
  Open_library_key?: string;
  Categoria_id: number;
  Autor_id: number;
  Descripcion: string;
  Categoria: string;
  Precio: number;
  Stock?: number;
  Autor?: string;
}

export interface BookCatalogResponse {
  libros: Book[];
  total: string;
}

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);
  private apiUrl = '/api/books';

  getCatalog(page = 1, limit = 12): Observable<BookCatalogResponse> {
    return this.http.get<BookCatalogResponse>(
      `${this.apiUrl}/catalog?page=${page}&limit=${limit}`
    );
  }

  getBook(id: number): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }

  getSearchBooks(q: string): Observable<BookCatalogResponse> {
  return this.http.get<BookCatalogResponse>(`${this.apiUrl}/search?q=${q}`);
}
}