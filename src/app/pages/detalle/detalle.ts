import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookService, Book } from '../../services/book.service';
import { FavoritesService } from '../../services/favorites.services';
import { CarritoService } from '../../services/carrito.service';
import { NotifyService } from '../../services/notify.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-detalle',
  imports: [CommonModule, RouterModule],
  templateUrl: './detalle.html',
  styleUrl: './detalle.scss',
})
export class Detalle implements OnInit {
  private route = inject(ActivatedRoute);
  private bookService = inject(BookService);
  private favService = inject(FavoritesService);
  private carritoService = inject(CarritoService);
  private notify = inject(NotifyService);
  private auth = inject(AuthService);

  book = signal<Book | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  isFavorite = signal(false);
  quantity = signal(1);
  addingToCart = signal(false);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookService.getBook(id).subscribe({
      next: b => {
        this.book.set(b);
        this.loading.set(false);
        this.checkFavorite(b.Id);
      },
      error: () => {
        this.error.set('Libro no encontrado.');
        this.loading.set(false);
      },
    });
  }

  checkFavorite(id: number) {
    try {
      this.favService.getFavorites().subscribe({
        next: favs => this.isFavorite.set(favs.some(f => f.Id === id)),
        error: () => {},
      });
    } catch {}
  }

  toggleFavorite() {
    const id = this.book()?.Id;
    if (!id) return;
    if (!this.auth.getToken()) {
      this.notify.show('Inicia sesión para guardar favoritos', 'error');
      return;
    }
    if (this.isFavorite()) {
      this.favService.removeFavorite(id).subscribe({
        next: () => {
          this.isFavorite.set(false);
          this.notify.show('Eliminado de favoritos', 'info');
        },
      });
    } else {
      this.favService.addFavorite(id).subscribe({
        next: () => {
          this.isFavorite.set(true);
          this.notify.show('Agregado a favoritos', 'success');
        },
      });
    }
  }

  increaseQty() {
    const max = this.book()?.Stock ?? 99;
    if (this.quantity() < max) this.quantity.update(q => q + 1);
  }

  decreaseQty() {
    if (this.quantity() > 1) this.quantity.update(q => q - 1);
  }

  addToCart() {
    const book = this.book();
    if (!book) return;
    this.addingToCart.set(true);
    try {
      this.carritoService.cartExists().subscribe({
        next: ({ exists }) => {
          const doAdd = () =>
            this.carritoService.addItem(book.Id, this.quantity()).subscribe({
              next: () => {
                this.notify.show(`"${book.Titulo}" agregado al carrito`, 'success');
                this.addingToCart.set(false);
              },
              error: err => {
                this.notify.show(err?.error?.error ?? 'Error al agregar al carrito', 'error');
                this.addingToCart.set(false);
              },
            });

          if (!exists) {
            this.carritoService.createCart().subscribe({
              next: () => doAdd(),
              error: () => {
                this.notify.show('Error al crear el carrito', 'error');
                this.addingToCart.set(false);
              },
            });
          } else {
            doAdd();
          }
        },
        error: () => {
          this.notify.show('Inicia sesión para agregar al carrito', 'error');
          this.addingToCart.set(false);
        },
      });
    } catch {
      this.notify.show('Inicia sesión para agregar al carrito', 'error');
      this.addingToCart.set(false);
    }
  }
}
