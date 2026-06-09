import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CarritoService, Cart, CartItem } from '../../services/carrito.service';
import { NotifyService } from '../../services/notify.service';
import { AddressService, Address } from '../../services/address.service';
import { OrdenesService } from '../../services/ordenes.service';

@Component({
  selector: 'app-carrito',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './carrito.html',
  styleUrl: './carrito.scss',
})
export class Carrito implements OnInit {
  private carritoService = inject(CarritoService);
  private notify = inject(NotifyService);
  private addressService = inject(AddressService);
  private ordenesService = inject(OrdenesService);
  private router = inject(Router);

  cart = signal<Cart | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  isProccedePay = signal(false);
  procesandoPago = signal(false);

  direcciones = signal<Address[]>([]);
  selectedDireccionId = signal<number | null>(null);

  pago = { nombre: '', numero: '', vencimiento: '', cvv: '' };

  get formCompleto(): boolean {
    return (
      this.pago.nombre.trim() !== '' &&
      this.pago.numero.trim() !== '' &&
      this.pago.vencimiento.trim() !== '' &&
      this.pago.cvv.trim() !== '' &&
      this.selectedDireccionId() !== null
    );
  }

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.loading.set(true);
    this.error.set(null);
    this.carritoService.getCart().subscribe({
      next: c => {
        this.cart.set(c);
        this.loading.set(false);
      },
      error: err => {
        if (err.status === 404) {
          this.cart.set(null);
        } else {
          this.error.set(err?.error?.error ?? 'Error al cargar el carrito.');
        }
        this.loading.set(false);
      },
    });
  }

  openPago() {
    this.addressService.getAddresses().subscribe({
      next: dirs => this.direcciones.set(dirs),
      error: () => this.notify.show('Error al cargar direcciones', 'error'),
    });
    this.isProccedePay.set(true);
  }

  removeItem(item: CartItem) {
    this.carritoService.removeItem(item.id).subscribe({
      next: res => {
        this.cart.set(res.carrito);
        this.notify.show('Libro eliminado del carrito', 'info');
      },
      error: () => this.notify.show('Error al eliminar el item', 'error'),
    });
  }

  updateQuantity(item: CartItem, cantidad: number) {
    if (cantidad < 1) return;
    this.carritoService.updateItem(item.id, cantidad).subscribe({
      next: () => this.loadCart(),
      error: err => this.notify.show(err?.error?.error ?? 'Error al actualizar', 'error'),
    });
  }

  clearCart() {
    this.carritoService.deleteCart().subscribe({
      next: () => {
        this.cart.set(null);
        this.notify.show('Carrito vaciado', 'info');
      },
      error: () => this.notify.show('Error al vaciar el carrito', 'error'),
    });
  }

  checkout() {
    const cart = this.cart();
    const dirId = this.selectedDireccionId();
    if (!cart || dirId === null) return;

    this.procesandoPago.set(true);

    this.ordenesService.createOrden(cart.precio_total, dirId).subscribe({
      next: res => {
        const idOrden = res.orden.id;
        forkJoin(
          cart.items.map(item =>
            this.ordenesService.createOrdenItem({
              id_orden: idOrden,
              id_producto: item.id_producto,
              cantidad: item.cantidad,
              precio: item.precio_unitario,
            })
          )
        ).subscribe({
          next: () => {
            this.carritoService.deleteCart().subscribe({
              next: () => this.onPagoExitoso(),
              error: () => this.onPagoExitoso(),
            });
          },
          error: err => {
            this.procesandoPago.set(false);
            this.notify.show(err?.error?.error ?? 'Error al registrar los items', 'error');
          },
        });
      },
      error: err => {
        this.procesandoPago.set(false);
        this.notify.show(err?.error?.error ?? 'Error al procesar el pago', 'error');
      },
    });
  }

  private onPagoExitoso() {
    this.procesandoPago.set(false);
    this.notify.show('¡Orden creada con éxito!', 'success');
    this.router.navigate(['/cuenta']);
  }
}
