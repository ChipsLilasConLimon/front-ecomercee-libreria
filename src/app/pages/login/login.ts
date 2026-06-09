import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  onLogin() {
    if (this.loginForm.invalid) return;
    const { correo, password } = this.loginForm.value;
    this.authService.doLogin(correo, password).subscribe({
      next: (res: any) => {
        this.authService.saveSession(res.token, res.nombre, res.apellido);
        this.router.navigate(['/catalog']);
      },
      error: (err) => {
        this.errorMessage = err.error?.error || 'Credenciales inválidas';
      },
    });
  }
}
