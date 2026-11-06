import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  // Form fields (UI only, no business logic)
  protected username = signal('1893762');
  protected password = signal('');
  protected selectedBranch = signal('CHAPUR 63');
  protected rememberMe = signal(false);

  // UI state
  protected showPassword = signal(false);

  // Available branches / sucursales
  protected readonly branches = [
    'CHAPUR 63',
    'CHAPUR CENTRO',
    'CHAPUR PLAZA FIESTA',
    'CHAPUR ALTABRISA',
    'CHAPUR CANCÚN',
    'CHAPUR NORTE',
    'CHAPUR CORPORATIVO'
  ];

  protected togglePasswordVisibility(): void {
    this.showPassword.update(prev => !prev);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.authService.login(this.username(), this.selectedBranch());
    this.router.navigate(['/principal']);
  }
}
