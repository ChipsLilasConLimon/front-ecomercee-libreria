import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Productos } from './pages/productos/productos';
import { Detalle } from './pages/detalle/detalle';
import { Carrito } from './pages/carrito/carrito';
import { Login } from './pages/login/login';
import { About } from './pages/about/about';
import { UserRegistrationComponent } from './pages/user-registration/user-registration.component';
import { CuentaComponent } from './pages/cuenta/cuenta.component';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'catalog', component: Productos },
  { path: 'about', component: About },
  { path: 'favoritos', component: Productos, data: { favoritesMode: true } },
  { path: 'book/:id', component: Detalle },
  { path: 'carrito', component: Carrito },
  { path: 'login', component: Login },
  { path: 'register', component: UserRegistrationComponent },
  { path: 'cuenta', component: CuentaComponent },
  { path: '**', redirectTo: '' },
];
