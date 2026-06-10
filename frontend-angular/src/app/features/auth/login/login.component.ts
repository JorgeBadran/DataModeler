import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthApiService } from '../../../shared/api/auth-api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell auth-bg">

      <!-- Left panel — branding -->
      <aside class="brand-panel">
        <div class="brand-content">
          <div class="logo-mark">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="1" y="1" width="8" height="8" rx="1.5" fill="white" opacity="0.9"/>
              <rect x="13" y="1" width="8" height="8" rx="1.5" fill="white" opacity="0.45"/>
              <rect x="1" y="13" width="8" height="8" rx="1.5" fill="white" opacity="0.45"/>
              <rect x="13" y="13" width="8" height="8" rx="1.5" fill="white" opacity="0.9"/>
              <line x1="9" y1="5" x2="13" y2="5" stroke="white" stroke-width="1.5" opacity="0.6"/>
              <line x1="5" y1="9" x2="5" y2="13" stroke="white" stroke-width="1.5" opacity="0.6"/>
              <line x1="17" y1="9" x2="17" y2="13" stroke="white" stroke-width="1.5" opacity="0.6"/>
              <line x1="9" y1="17" x2="13" y2="17" stroke="white" stroke-width="1.5" opacity="0.6"/>
            </svg>
          </div>

          <h1 class="brand-name">DataModeler</h1>
          <p class="brand-tagline">
            Visual database<br>schema design<br><em>at terminal speed.</em>
          </p>

          <div class="feature-list">
            @for (f of features; track f.label) {
              <div class="feature-item">
                <span class="feature-dot"></span>
                <span>{{ f.label }}</span>
              </div>
            }
          </div>
        </div>

        <div class="brand-footer">
          <span class="mono-label">v1.0.0 · DataModeler</span>
        </div>

        <!-- Decorative vertical line -->
        <div class="brand-rule"></div>
      </aside>

      <!-- Right panel — form -->
      <main class="form-panel">
        <div class="form-inner animate-fade-in">

          <div class="form-header">
            <h2 class="form-title">Bienvenido de nuevo</h2>
            <p class="form-sub">
              ¿No tienes cuenta?
              <a routerLink="/register" class="link">Regístrate</a>
            </p>
          </div>

          @if (error()) {
            <div class="error-banner animate-fade-in">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="6" stroke="#ff5072" stroke-width="1.2"/>
                <line x1="7" y1="4" x2="7" y2="7.5" stroke="#ff5072" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="7" cy="9.5" r="0.8" fill="#ff5072"/>
              </svg>
              {{ error() }}
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="handleSubmit()" class="auth-form">
            <div class="field">
              <label class="field-label">Email</label>
              <input class="field-input" type="email" formControlName="email"
                placeholder="tu@email.com" autocomplete="email">
            </div>

            <div class="field">
              <label class="field-label">Contraseña</label>
              <input class="field-input" type="password" formControlName="password"
                placeholder="••••••••" autocomplete="current-password">
            </div>

            <button type="submit" class="submit-btn" [disabled]="loading()">
              @if (loading()) {
                <span class="btn-spinner"></span>
                Verificando
              } @else {
                Entrar
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7h9M8 3.5L11.5 7 8 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              }
            </button>
          </form>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      display: grid;
      grid-template-columns: 1fr 1fr;
    }

    /* ── Brand Panel ── */
    .brand-panel {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 48px;
      background: linear-gradient(160deg, rgba(77,124,255,0.06) 0%, transparent 50%),
                  rgba(4,5,14,0.7);
      border-right: 1px solid var(--border);
      overflow: hidden;
    }

    .brand-panel::before {
      content: '';
      position: absolute;
      top: -200px; left: -200px;
      width: 500px; height: 500px;
      background: radial-gradient(circle, rgba(77,124,255,0.07) 0%, transparent 70%);
      pointer-events: none;
    }

    .brand-rule {
      position: absolute;
      top: 0; right: 0; bottom: 0;
      width: 1px;
      background: linear-gradient(to bottom, transparent, var(--primary-glow), transparent);
    }

    .brand-content { flex: 1; display: flex; flex-direction: column; justify-content: center; }

    .logo-mark {
      width: 52px; height: 52px;
      background: var(--primary);
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 0 1px rgba(77,124,255,0.3), 0 8px 32px rgba(77,124,255,0.25);
      margin-bottom: 28px;
    }

    .brand-name {
      font-family: var(--font-display);
      font-size: 36px;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.03em;
      line-height: 1;
      margin-bottom: 20px;
    }

    .brand-tagline {
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 400;
      color: var(--text-secondary);
      line-height: 1.55;
      margin-bottom: 48px;
    }

    .brand-tagline em {
      color: var(--accent);
      font-style: normal;
    }

    .feature-list { display: flex; flex-direction: column; gap: 14px; }

    .feature-item {
      display: flex; align-items: center; gap: 10px;
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--text-secondary);
      font-weight: 400;
    }

    .feature-dot {
      width: 5px; height: 5px; border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 6px var(--accent);
      flex-shrink: 0;
    }

    .brand-footer { padding-top: 24px; }

    /* ── Form Panel ── */
    .form-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px;
    }

    .form-inner {
      width: 100%;
      max-width: 360px;
    }

    .form-header { margin-bottom: 36px; }

    .form-title {
      font-family: var(--font-display);
      font-size: 28px;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      margin-bottom: 8px;
    }

    .form-sub {
      font-size: 14px;
      color: var(--text-secondary);
    }

    .link {
      color: var(--primary);
      text-decoration: none;
      font-weight: 500;
      margin-left: 4px;
      transition: color 0.15s;
    }
    .link:hover { color: var(--primary-hover); text-decoration: underline; }

    /* ── Error ── */
    .error-banner {
      display: flex; align-items: center; gap: 8px;
      padding: 10px 14px;
      background: var(--danger-glow);
      border: 1px solid rgba(255,80,114,0.25);
      border-radius: 8px;
      font-size: 13px;
      color: #ff8099;
      font-family: var(--font-mono);
      margin-bottom: 24px;
    }

    /* ── Form ── */
    .auth-form { display: flex; flex-direction: column; gap: 20px; }

    .field { display: flex; flex-direction: column; gap: 7px; }

    .field-label {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-secondary);
    }

    .field-input {
      width: 100%;
      padding: 11px 14px;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: var(--font-mono);
      font-size: 13px;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
    }

    .field-input::placeholder { color: var(--text-tertiary); }
    .field-input:hover { border-color: rgba(255,255,255,0.1); }
    .field-input:focus {
      border-color: var(--border-active);
      box-shadow: 0 0 0 3px var(--primary-glow);
      background: var(--bg-hover);
    }

    /* ── Submit ── */
    .submit-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 13px;
      margin-top: 4px;
      background: var(--primary);
      border: none;
      border-radius: 9px;
      color: white;
      font-family: var(--font-body);
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      box-shadow: 0 1px 0 rgba(255,255,255,0.08) inset,
                  0 4px 24px rgba(77,124,255,0.3);
      letter-spacing: -0.01em;
    }

    .submit-btn:hover:not(:disabled) {
      background: var(--primary-hover);
      box-shadow: 0 1px 0 rgba(255,255,255,0.1) inset,
                  0 6px 32px rgba(77,124,255,0.4);
      transform: translateY(-1px);
    }

    .submit-btn:active:not(:disabled) { transform: translateY(0); }

    .submit-btn:disabled {
      background: var(--bg-elevated);
      color: var(--text-tertiary);
      cursor: not-allowed;
      box-shadow: none;
    }

    .btn-spinner {
      width: 14px; height: 14px;
      border: 2px solid rgba(255,255,255,0.2);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Responsive ── */
    @media (max-width: 768px) {
      .auth-shell { grid-template-columns: 1fr; }
      .brand-panel { display: none; }
      .form-panel { padding: 32px 24px; }
    }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authApi = inject(AuthApiService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  loading = signal(false);
  error = signal('');

  readonly features = [
    { label: 'Editor visual ERD con canvas infinito' },
    { label: 'Exportación SQL instantánea' },
    { label: 'Relaciones FK con drag & drop' },
    { label: 'Sincronización en tiempo real' },
  ];

  handleSubmit(): void {
    if (this.form.invalid) return;
    this.error.set('');
    this.loading.set(true);

    const { email, password } = this.form.value;
    this.authApi.login({ email: email!, password: password! }).subscribe({
      next: res => {
        this.authService.setAccessToken(res.accessToken);
        if (res.user) this.authService.setUser(res.user);
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        const msg = err.error?.message || 'Credenciales incorrectas';
        this.error.set(Array.isArray(msg) ? msg.join(', ') : msg);
        this.loading.set(false);
      },
    });
  }
}
