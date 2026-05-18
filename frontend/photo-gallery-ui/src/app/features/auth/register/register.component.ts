import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
})
export class RegisterComponent {
  email = '';
  password = '';
  errorMessages: string[] = [];
  successMessage: string | null = null;
  loading = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  register() {
    this.loading = true;
    this.errorMessages = [];
    this.successMessage = null;

    const payload = {
      email: this.email,
      password: this.password,
    };

    this.http.post<any>(`${environment.apiUrl}/auth/register`, payload).subscribe({
      next: (res) => {
        this.loading = false;

        if (res?.token) {
          this.authService.saveToken(res.token);
          this.router.navigate(['/albums']);
        } else {
          this.successMessage = 'User registered successfully';
        }
      },

      error: (err) => {
        this.loading = false;
        setTimeout(() => {
          if (Array.isArray(err.error)) {
            this.errorMessages = err.error;
          } else if (typeof err.error === 'string') {
            this.errorMessages = [err.error];
          } else {
            this.errorMessages = ['Registration failed'];
          }
          this.cdr.detectChanges();
        });
      },
    });
  }
}
