import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book } from './book.service';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private http = inject(HttpClient);
  private apiUrl = '/api/books';

  getFavorites(): Observable<Book[]> {
    return this.http.get<Book[]>(`${this.apiUrl}/favorites`);
  }

  addFavorite(libroId: number): Observable<{ message: string; favoritos: Book[] }> {
    return this.http.post<{ message: string; favoritos: Book[] }>(
      `${this.apiUrl}/favorites`,
      { libroId }
    );
  }

  removeFavorite(libroId: number): Observable<Book[]> {
    return this.http.delete<Book[]>(`${this.apiUrl}/favorites/${libroId}`);
  }
}