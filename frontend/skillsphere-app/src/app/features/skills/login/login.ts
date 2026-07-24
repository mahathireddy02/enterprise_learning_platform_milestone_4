import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-container animate-fade-in">
        <!-- Left Column: Interactive Hero Panel -->
        <div class="hero-panel">
          <div class="hero-overlay"></div>
          <div class="hero-content">
            <div class="hero-brand">
              <svg class="hero-logo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                <path d="M2 17l10 5 10-5"></path>
                <path d="M2 12l10 5 10-5"></path>
              </svg>
              <span>SkillSphere Nexus</span>
            </div>
            
            <div class="hero-text-block">
              <h2 class="hero-title">Empower Learning. <br><span class="highlight-text">Accelerate Careers.</span></h2>
              <p class="hero-subtitle">The enterprise competency, certification, and career mapping hub designed to elevate your professional growth.</p>
            </div>
            
            <div class="interactive-stats">
              <div class="stat-bubble">
                <div class="stat-val">10K+</div>
                <div class="stat-lbl">Certifications</div>
              </div>
              <div class="stat-bubble">
                <div class="stat-val">500+</div>
                <div class="stat-lbl">Courses</div>
              </div>
              <div class="stat-bubble">
                <div class="stat-val">98%</div>
                <div class="stat-lbl">Growth Rate</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Login Form Panel -->
        <div class="form-panel">
          <div class="login-card">
            <div class="login-header">
              <h3>{{ isSignUp() ? 'Join the Nexus' : 'Welcome Back' }}</h3>
              <p>{{ isSignUp() ? 'Create your employee account.' : 'Sign in to access your learning portal.' }}</p>
            </div>
            
            @if (errorMessage()) {
              <div class="error-banner" role="alert">
                <svg class="error-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            @if (successMessage()) {
              <div class="success-banner" role="alert">
                <svg class="success-icon" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                <span>{{ successMessage() }}</span>
              </div>
            }
            
            <form (ngSubmit)="onSubmit()" #authForm="ngForm">
              @if (isSignUp()) {
                <div class="form-group animate-slide-down">
                  <label for="fullName">Full Name</label>
                  <input 
                    type="text" 
                    id="fullName" 
                    name="fullName" 
                    [(ngModel)]="fullName" 
                    required 
                    class="form-control" 
                    placeholder="Sarah Jenkins"
                    [disabled]="loading()"
                  />
                </div>
              }

              <div class="form-group">
                <label for="email">Work Email</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  [(ngModel)]="email" 
                  required 
                  email
                  class="form-control" 
                  placeholder="employee@skillsphere.com"
                  [disabled]="loading()"
                  autocomplete="email"
                />
              </div>
              
              <div class="form-group">
                <label for="password">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  [(ngModel)]="password" 
                  required 
                  class="form-control" 
                  placeholder="••••••••"
                  [disabled]="loading()"
                  autocomplete="current-password"
                />
              </div>

              @if (isSignUp()) {
                <div class="form-group animate-slide-down">
                  <label for="role">Requested Role</label>
                  <div class="select-wrapper">
                    <select 
                      id="role" 
                      name="role" 
                      [(ngModel)]="role" 
                      required 
                      class="form-control select-input"
                      [disabled]="loading()"
                    >
                      <option value="EMPLOYEE">Employee</option>
                      <option value="HR_MANAGER">HR Manager</option>
                    </select>
                  </div>
                </div>
              }
              
              <button type="submit" class="btn btn-primary login-btn" [disabled]="!authForm.form.valid || loading()">
                @if (loading()) {
                  <span class="spinner"></span> Processing...
                } @else {
                  {{ isSignUp() ? 'Request Access' : 'Sign In' }}
                }
              </button>
            </form>

            <div class="toggle-mode">
              @if (isSignUp()) {
                <p>Already have an account? <span class="toggle-link" (click)="toggleMode(false)">Sign In</span></p>
              } @else {
                <p>Don't have an account? <span class="toggle-link" (click)="toggleMode(true)">Request Access</span></p>
              }
            </div>

            <div class="login-footer">
              <p>Demo Admin: <strong>admin@skillsphere.com</strong> / <strong>password</strong></p>
              <p>Demo HR: <strong>hr@skillsphere.com</strong> / <strong>password</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      padding: 40px;
    }
    .login-container {
      display: flex;
      width: 100%;
      max-width: 1100px;
      height: 650px;
      background: rgba(17, 19, 26, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(234, 88, 12, 0.25);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7), 
                  0 0 30px rgba(234, 88, 12, 0.08);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
      
      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 35px 60px -10px rgba(0, 0, 0, 0.9),
                    0 0 45px rgba(234, 88, 12, 0.15);
      }
    }
    .hero-panel {
      flex: 1.2;
      position: relative;
      background: url('/login_bg.png') no-repeat center center / cover;
      display: flex;
      flex-direction: column;
      padding: 48px;
      color: white;
    }
    .hero-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(6, 7, 10, 0.9) 0%, rgba(234, 88, 12, 0.25) 50%, rgba(6, 7, 10, 0.9) 100%);
      z-index: 1;
    }
    .hero-content {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      height: 100%;
      justify-content: space-between;
    }
    .hero-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .hero-logo {
      width: 28px;
      height: 28px;
      color: #ffedd5;
    }
    .hero-text-block {
      margin-bottom: auto;
      margin-top: 60px;
    }
    .hero-title {
      font-family: 'Outfit', sans-serif;
      font-size: 38px;
      font-weight: 800;
      line-height: 1.25;
      margin-bottom: 16px;
      letter-spacing: -0.03em;
    }
    .highlight-text {
      background: linear-gradient(90deg, #ffedd5, #ffd6b3);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-subtitle {
      font-size: 15px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.9);
      max-width: 440px;
    }
    .interactive-stats {
      display: flex;
      gap: 16px;
      margin-top: auto;
    }
    .stat-bubble {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 16px;
      padding: 14px 18px;
      flex: 1;
      backdrop-filter: blur(8px);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      cursor: pointer;
      
      &:hover {
        background: rgba(255, 255, 255, 0.18);
        border-color: rgba(255, 255, 255, 0.3);
        transform: translateY(-6px);
        box-shadow: 0 12px 20px rgba(0, 0, 0, 0.12);
      }
    }
    .stat-val {
      font-family: 'Outfit', sans-serif;
      font-size: 22px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 2px;
    }
    .stat-lbl {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.7);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .form-panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
      background: rgba(13, 14, 20, 0.45);
    }
    .login-card {
      width: 100%;
      max-width: 380px;
      display: flex;
      flex-direction: column;
    }
    .login-header {
      margin-bottom: 24px;
      
      h3 {
        font-family: 'Outfit', sans-serif;
        font-size: 26px;
        font-weight: 700;
        color: #ffffff;
        margin-bottom: 6px;
        letter-spacing: -0.02em;
      }
      p {
        font-size: 14px;
        color: var(--text-secondary);
      }
    }
    .error-banner {
      background-color: rgba(239, 68, 68, 0.06);
      border: 1px solid rgba(239, 68, 68, 0.15);
      border-radius: 8px;
      color: #dc2626;
      padding: 10px 12px;
      font-size: 13px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .error-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .success-banner {
      background-color: rgba(16, 185, 129, 0.06);
      border: 1px solid rgba(16, 185, 129, 0.15);
      border-radius: 8px;
      color: #059669;
      padding: 10px 12px;
      font-size: 13px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .success-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
    .form-control {
      background-color: #12141c !important;
      border: 1px solid #2b1b11 !important;
      color: #ffffff !important;
      
      &:focus {
        border-color: var(--primary-accent) !important;
        box-shadow: 0 0 0 2px rgba(234, 88, 12, 0.2) !important;
      }
    }
    .login-btn {
      width: 100%;
      margin-top: 8px;
      height: 42px;
    }
    .select-wrapper {
      position: relative;
      display: block;
      width: 100%;
    }
    .select-input {
      appearance: none;
      -webkit-appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 12px center;
      background-size: 16px;
      padding-right: 40px;
      cursor: pointer;
    }
    .toggle-mode {
      margin-top: 16px;
      text-align: center;
      font-size: 13px;
      color: var(--text-secondary);
    }
    .toggle-link {
      color: var(--primary-accent);
      text-decoration: none;
      font-weight: 600;
      cursor: pointer;
      margin-left: 4px;
      transition: color 0.2s;
      
      &:hover {
        color: var(--primary-hover);
        text-decoration: underline;
      }
    }
    .login-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 11px;
      color: var(--text-muted);
      border-top: 1px solid var(--border-color);
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .spinner {
      display: inline-block;
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: white;
      animation: spin 1s ease-in-out infinite;
      margin-right: 8px;
    }
    .animate-slide-down {
      animation: slideDown 0.25s ease-out;
    }
    @keyframes slideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    @media (max-width: 900px) {
      .login-wrapper {
        padding: 16px;
      }
      .login-container {
        flex-direction: column;
        height: auto;
        border-radius: 16px;
      }
      .hero-panel {
        padding: 32px;
        height: 240px;
        justify-content: center;
      }
      .hero-text-block {
        margin-top: 16px;
        margin-bottom: 0;
      }
      .hero-title {
        font-size: 26px;
        margin-bottom: 8px;
      }
      .hero-subtitle {
        display: none;
      }
      .interactive-stats {
        display: none;
      }
      .form-panel {
        padding: 32px 24px;
      }
    }
  `]
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  fullName = '';
  role = 'EMPLOYEE';
  
  readonly isSignUp = signal(false);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  toggleMode(signUp: boolean) {
    this.isSignUp.set(signUp);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.password = '';
  }

  onSubmit() {
    this.errorMessage.set(null);
    this.successMessage.set(null);
    
    if (this.isSignUp()) {
      if (!this.email || !this.password || !this.fullName || !this.role) return;
      this.loading.set(true);

      const requestPayload = {
        email: this.email,
        password: this.password,
        role: this.role,
        name: this.fullName
      };

      this.authService.register(requestPayload).subscribe({
        next: () => {
          this.loading.set(false);
          this.successMessage.set('Registration request submitted! Wait for the admin to approve.');
          this.toggleMode(false); // Switch to sign in mode
        },
        error: (err) => {
          this.loading.set(false);
          if (err.status === 409) {
            this.errorMessage.set('This email address is already registered.');
          } else if (err.error && err.error.message) {
            this.errorMessage.set(err.error.message);
          } else {
            this.errorMessage.set('Registration failed. Please verify credentials and try again.');
          }
        }
      });
    } else {
      if (!this.email || !this.password) return;
      this.loading.set(true);

      this.authService.login({ email: this.email, password: this.password }).subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.loading.set(false);
          if (err.error && err.error.message) {
            this.errorMessage.set(err.error.message);
          } else if (err.status === 401) {
            this.errorMessage.set('Invalid credentials. Check email and password.');
          } else if (err.status === 403) {
            this.errorMessage.set('Your account is pending approval by the Admin.');
          } else {
            this.errorMessage.set('Could not connect to authentication server. Please try again.');
          }
        }
      });
    }
  }
}
