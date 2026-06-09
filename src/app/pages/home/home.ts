import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookService, Book } from '../../services/book.service';
import { FavoritesService } from '../../services/favorites.services';
import { AuthService } from '../../services/auth.service';
import { NotifyService } from '../../services/notify.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private bookService = inject(BookService);
  private favService = inject(FavoritesService);
  private auth = inject(AuthService);
  private notify = inject(NotifyService);

  featured = signal<Book[]>([]);
  loading = signal(true);
  nombre = '';
  resultados = signal<Book[]>([]);
  favoriteIds = signal<Set<number>>(new Set());

  buscar() {
  this.bookService.getSearchBooks(this.nombre).subscribe({
    next: res => {
      this.resultados.set(res.libros);
      console.log(res.libros);
    }
  });
}

limpiar() {
  this.resultados.set([]);
  this.nombre = '';
}

  ngOnInit() {
    this.bookService.getCatalog(1, 8).subscribe({
      next: res => {
        this.featured.set(res.libros);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    if (this.auth.getToken()) {
      this.favService.getFavorites().subscribe({
        next: favs => this.favoriteIds.set(new Set(favs.map(f => f.Id))),
        error: () => {},
      });
    }
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().has(id);
  }

  toggleFavorite(event: Event, book: Book) {
    event.stopPropagation();
    event.preventDefault();
    if (!this.auth.getToken()) {
      this.notify.show('Inicia sesión para guardar favoritos', 'error');
      return;
    }
    const id = book.Id;
    if (this.isFavorite(id)) {
      this.favService.removeFavorite(id).subscribe({
        next: () => {
          const s = new Set(this.favoriteIds());
          s.delete(id);
          this.favoriteIds.set(s);
          this.notify.show('Eliminado de favoritos', 'info');
        },
      });
    } else {
      this.favService.addFavorite(id).subscribe({
        next: () => {
          const s = new Set(this.favoriteIds());
          s.add(id);
          this.favoriteIds.set(s);
          this.notify.show('Agregado a favoritos', 'success');
        },
      });
    }
  }
}
