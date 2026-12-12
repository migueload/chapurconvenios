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
  protected rememberMe = signal(false);

  // UI state
  protected showPassword = signal(false);



  protected togglePasswordVisibility(): void {
    this.showPassword.update(prev => !prev);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.authService.login(this.username());
    this.router.navigate(['/principal']);
  }
}
