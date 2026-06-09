import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { BookService, Book } from '../../services/book.service';
import { FavoritesService } from '../../services/favorites.services';
import { NotifyService } from '../../services/notify.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-productos',
  imports: [CommonModule, RouterModule],
  templateUrl: './productos.html',
  styleUrl: './productos.scss',
})
export class Productos implements OnInit {
  private bookService = inject(BookService);
  private favService = inject(FavoritesService);
  private notify = inject(NotifyService);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);

  books = signal<Book[]>([]);
  total = signal(0);
  page = signal(1);
  readonly limit = 12;
  loading = signal(false);
  error = signal<string | null>(null);
  favoriteIds = signal<Set<number>>(new Set());
  favoritesMode = false;

  get totalPages(): number {
    return Math.ceil(this.total() / this.limit);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  ngOnInit() {
    this.favoritesMode = !!this.route.snapshot.data['favoritesMode'];
    if (this.favoritesMode) {
      this.loadFavoritesAsBooks();
    } else {
      this.loadBooks();
      this.loadFavorites();
    }
  }

  loadBooks() {
    this.loading.set(true);
    this.error.set(null);
    this.bookService.getCatalog(this.page(), this.limit).subscribe({
      next: res => {
        this.books.set(res.libros);
        this.total.set(Number(res.total));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar el catálogo. Verifica que el servidor esté activo.');
        this.loading.set(false);
      },
    });
  }

  loadFavorites() {
    try {
      this.favService.getFavorites().subscribe({
        next: favs => this.favoriteIds.set(new Set(favs.map(f => f.Id))),
        error: () => {},
      });
    } catch {}
  }

  loadFavoritesAsBooks() {
    this.loading.set(true);
    this.favService.getFavorites().subscribe({
      next: favs => {
        this.favoriteIds.set(new Set(favs.map(f => f.Id)));
        if (favs.length === 0) {
          this.books.set([]);
          this.total.set(0);
          this.loading.set(false);
          return;
        }
        forkJoin(favs.map(f => this.bookService.getBook(f.Id))).subscribe({
          next: fullBooks => {
            this.books.set(fullBooks);
            this.total.set(fullBooks.length);
            this.loading.set(false);
          },
          error: () => {
            this.error.set('Error al cargar los detalles de tus favoritos.');
            this.loading.set(false);
          },
        });
      },
      error: () => {
        this.error.set('Inicia sesión para ver tus favoritos.');
        this.loading.set(false);
      },
    });
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().has(id);
  }

  toggleFavorite(event: Event, book: Book) {
    event.stopPropagation();
    event.preventDefault();
    const id = book.Id;
    if (!this.auth.getToken()) {
      this.notify.show('Inicia sesión para guardar favoritos', 'error');
      return;
    }
    if (this.isFavorite(id)) {
      this.favService.removeFavorite(id).subscribe({
        next: () => {
          const s = new Set(this.favoriteIds());
          s.delete(id);
          this.favoriteIds.set(s);
          if (this.favoritesMode) {
            this.books.update(list => list.filter(b => b.Id !== id));
          }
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

  goToPage(p: number) {
    if (p < 1 || p > this.totalPages || p === this.page()) return;
    this.page.set(p);
    this.loadBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
