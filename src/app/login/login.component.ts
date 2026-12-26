import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  readonly appName = 'SKFMS';
  userId = '';
  password = '';
  errorMessage = '';

  constructor(private readonly authService: AuthService, private readonly router: Router) {}

  async login(): Promise<void> {
    this.errorMessage = '';

    const success = await this.authService.login(this.userId, this.password);
    if (success) {
      this.router.navigateByUrl('/');
      return;
    }

    this.errorMessage = 'Only Admin, Siva, or Koki can sign in. Please enter a valid user ID and password.';
  }

  forgotPassword(): void {
    this.errorMessage = 'Please contact your administrator to reset your password.';
  }

  clearError(): void {
    this.errorMessage = '';
  }
}
