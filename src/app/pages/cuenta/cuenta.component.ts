import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AddressService, Address } from '../../services/address.service';
import { OrdenesService, Orden, AllOrdenItem } from '../../services/ordenes.service';
import { UsersService } from '../../services/user.service';

@Component({
  selector: 'app-cuenta',
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './cuenta.component.html',
  styleUrl: './cuenta.component.scss',
})
export class CuentaComponent implements OnInit {
  private authService = inject(AuthService);
  private addressService = inject(AddressService);
  private ordenesService = inject(OrdenesService);

  user = this.authService.currentUser;
  pedidos = signal<Orden[]>([]);
  direcciones = signal<Address[]>([]);
  mostrarFormDireccion = signal(false);

  nuevaDireccion = {
    calle: '',
    ciudad: '',
    estado: '',
    codigo_postal: null as number | null,
    pais: '',
  };

  pedidoExpandido = signal<number | null>(null);
  itemsPorPedido = signal<Record<number, AllOrdenItem[]>>({});

  mostrarFormPerfil = signal(false);
  nombreEdit = signal('');
  apellidoEdit = signal('');
  private usersService = inject(UsersService);

  ngOnInit() {
    this.ordenesService.getOrdenes().subscribe({
      next: (data) => this.pedidos.set(data),
      error: () => {},
    });
    this.addressService.getAddresses().subscribe({
      next: (data) => this.direcciones.set(data),
      error: () => {},
    });
  }

  agregarDireccion() {
    this.mostrarFormDireccion.set(true);
  }

  guardarDireccion() {
    const d = this.nuevaDireccion;
    if (!d.calle || !d.ciudad || !d.estado || !d.codigo_postal || !d.pais) return;
    this.addressService.createAddress({
      calle: d.calle,
      ciudad: d.ciudad,
      estado: d.estado,
      codigo_postal: d.codigo_postal,
      pais: d.pais,
    }).subscribe({
      next: (res) => {
        this.direcciones.set(res.direcciones);
        this.mostrarFormDireccion.set(false);
        this.nuevaDireccion = { calle: '', ciudad: '', estado: '', codigo_postal: null, pais: '' };
      },
      error: () => {},
    });
  }

  cancelarDireccion() {
    this.mostrarFormDireccion.set(false);
    this.nuevaDireccion = { calle: '', ciudad: '', estado: '', codigo_postal: null, pais: '' };
  }

  togglePedido(orden: Orden) {
    const id = orden.id;
    if (this.pedidoExpandido() === id) {
      this.pedidoExpandido.set(null);
      return;
    }
    this.pedidoExpandido.set(id);
    if (!this.itemsPorPedido()[id]) {
      this.ordenesService.getAllOrdenItems(id).subscribe({
        next: (items) => this.itemsPorPedido.update(map => ({ ...map, [id]: items })),
      });
    }
  }

  eliminarDireccion(id: number) {
    this.addressService.deleteAddress(id).subscribe({
      next: (res) => this.direcciones.set(res.direcciones),
      error: () => {},
    });
  }

  mostrarEditarPerfil() {
    const current = this.user();
    this.nombreEdit.set(current?.nombre ?? '');
    this.apellidoEdit.set(current?.apellido ?? '');
    this.mostrarFormPerfil.set(true);
  }

  cancelarEditarPerfil() {
    this.mostrarFormPerfil.set(false);
    this.nombreEdit.set('');
    this.apellidoEdit.set('');
  }

  editarPerfil() {
    const nombre = this.nombreEdit();
    const apellido = this.apellidoEdit();
    if (!nombre || !apellido) return;
    this.usersService.upadateUser({ nombre, apellido }).subscribe({
      next: () => {
        this.authService.saveSession(this.authService.getToken()!, nombre, apellido);
        this.mostrarFormPerfil.set(false);
        this.nombreEdit.set('');
        this.apellidoEdit.set('');
      },
      error: () => {},
    });
  }
}
