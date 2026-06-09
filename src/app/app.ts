import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NgClass } from '@angular/common';
import { AuthService } from './services/auth.service';
import { NotifyService } from './services/notify.service';

@Component({
  selector: 'app-root',
  imports: [RouterModule, NgClass],
  templateUrl: './app.html',
})
export class App {
  authService = inject(AuthService);
  notify = inject(NotifyService);

  logout() {
    this.authService.logout();
  }
}
