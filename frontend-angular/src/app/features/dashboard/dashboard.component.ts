import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProjectsApiService } from '../../shared/api/projects-api.service';
import { AuthApiService } from '../../shared/api/auth-api.service';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { Project } from '../../shared/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="dashboard-shell">

      <!-- Header -->
      <header class="top-bar">
        <div class="top-bar-left">
          <div class="logo-icon">
            <svg width="16" height="16" viewBox="0 0 22 22" fill="none">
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
          <span class="app-name">DataModeler</span>
          <div class="header-divider"></div>
          <span class="header-context">Proyectos</span>
        </div>

        <div class="top-bar-right">
          <button class="btn-create" (click)="showInput.set(true)">
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <line x1="5.5" y1="1" x2="5.5" y2="10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              <line x1="1" y1="5.5" x2="10" y2="5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            Nuevo proyecto
          </button>
          <button class="btn-ghost-sm" (click)="themeService.toggle()" [title]="themeService.isDark() ? 'Modo claro' : 'Modo oscuro'">
            @if (themeService.isDark()) {
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <circle cx="7.5" cy="7.5" r="3" stroke="currentColor" stroke-width="1.3"/>
                <line x1="7.5" y1="1" x2="7.5" y2="2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="7.5" y1="12.5" x2="7.5" y2="14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="1" y1="7.5" x2="2.5" y2="7.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="12.5" y1="7.5" x2="14" y2="7.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="3" y1="3" x2="4.1" y2="4.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="10.9" y1="10.9" x2="12" y2="12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="12" y1="3" x2="10.9" y2="4.1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                <line x1="4.1" y1="10.9" x2="3" y2="12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
            } @else {
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M12 8.5A5.5 5.5 0 015.5 2c0-.3.02-.6.06-.89A5.5 5.5 0 1012 8.5z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            }
          </button>
          <button class="btn-ghost-sm" (click)="handleLogout()" title="Cerrar sesión">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M6 2H3a1 1 0 00-1 1v9a1 1 0 001 1h3M10 11l3-3.5L10 4M13 7.5H5.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- Body -->
      <main class="dashboard-body">

        <!-- Page head -->
        <div class="page-head animate-fade-in">
          <div class="page-title-group">
            <h1 class="page-title">Proyectos</h1>
            <div class="project-count-pill">
              <span class="count-dot"></span>
              {{ projects().length }} {{ projects().length === 1 ? 'proyecto' : 'proyectos' }}
            </div>
          </div>
        </div>

        <!-- New project inline form -->
        @if (showInput()) {
          <div class="new-project-form animate-fade-in">
            <div class="npf-icon">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.2"/>
                <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.2" opacity="0.5"/>
                <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.2" opacity="0.5"/>
                <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.2"/>
              </svg>
            </div>
            <input
              class="npf-input" type="text" [(ngModel)]="newName"
              placeholder="nombre_del_proyecto" (keydown.enter)="handleCreate()" (keydown.escape)="cancelCreate()"
              autofocus>
            <button class="btn-create" [disabled]="creating()" (click)="handleCreate()">
              {{ creating() ? '...' : 'Crear' }}
            </button>
            <button class="btn-ghost-sm" (click)="cancelCreate()">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        }

        <!-- Empty state -->
        @if (projects().length === 0 && !showInput()) {
          <div class="empty-state animate-fade-in">
            <div class="empty-visual">
              <div class="empty-grid">
                @for (_ of [0,1,2,3,4,5,6,7,8]; track $index) {
                  <div class="empty-cell" [style.opacity]="0.3 + ($index % 3) * 0.2"></div>
                }
              </div>
            </div>
            <p class="empty-title">Sin proyectos todavía</p>
            <p class="empty-sub">Crea tu primer esquema para comenzar a modelar</p>
            <button class="btn-create" style="margin-top:24px" (click)="showInput.set(true)">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <line x1="5.5" y1="1" x2="5.5" y2="10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <line x1="1" y1="5.5" x2="10" y2="5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
              Crear primer proyecto
            </button>
          </div>
        }

        <!-- Projects grid -->
        @if (projects().length > 0) {
          <div class="projects-grid">
            @for (proj of projects(); track proj.id; let i = $index) {
              <article
                class="project-card animate-fade-in"
                [style.animation-delay]="(i * 50) + 'ms'"
                (click)="router.navigate(['/editor', proj.id])"
                (mouseenter)="hoveredId.set(proj.id)"
                (mouseleave)="hoveredId.set(null)">

                <!-- Card accent line -->
                <div class="card-accent" [class.card-accent-active]="hoveredId() === proj.id"></div>

                <!-- Card top row -->
                <div class="card-top">
                  <div class="card-icon" [class.card-icon-active]="hoveredId() === proj.id">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <rect x="1" y="1" width="5" height="5" rx="1" [attr.stroke]="hoveredId() === proj.id ? 'var(--primary)' : 'var(--text-secondary)'" stroke-width="1.2"/>
                      <rect x="8" y="1" width="5" height="5" rx="1" [attr.stroke]="hoveredId() === proj.id ? 'var(--primary)' : 'var(--text-secondary)'" stroke-width="1.2" opacity="0.5"/>
                      <rect x="1" y="8" width="5" height="5" rx="1" [attr.stroke]="hoveredId() === proj.id ? 'var(--primary)' : 'var(--text-secondary)'" stroke-width="1.2" opacity="0.5"/>
                      <rect x="8" y="8" width="5" height="5" rx="1" [attr.stroke]="hoveredId() === proj.id ? 'var(--primary)' : 'var(--text-secondary)'" stroke-width="1.2"/>
                    </svg>
                  </div>

                  <button
                    class="delete-btn"
                    [class.delete-visible]="hoveredId() === proj.id"
                    (click)="handleDelete($event, proj.id)"
                    title="Eliminar proyecto">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M1.5 3h9M4.5 3V2h3v1M5 5v4.5M7 5v4.5M2.5 3l.5 7a1 1 0 001 .9h4a1 1 0 001-.9l.5-7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>

                <!-- Card name -->
                <h3 class="card-name" [class.card-name-active]="hoveredId() === proj.id">{{ proj.name }}</h3>

                <!-- Card meta -->
                <div class="card-meta">
                  <span class="card-date">{{ formatDate(proj.createdAt) }}</span>
                </div>

                <!-- Card stats -->
                <div class="card-stats">
                  <span class="stat-badge">
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                      <rect x="0.5" y="0.5" width="8" height="8" rx="1.5" stroke="currentColor"/>
                      <line x1="3" y1="0.5" x2="3" y2="8.5" stroke="currentColor" stroke-width="0.8"/>
                    </svg>
                    {{ tableCount(proj) }} tabla{{ tableCount(proj) !== 1 ? 's' : '' }}
                  </span>
                  @if (relationCount(proj) > 0) {
                    <span class="stat-badge">
                      <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                        <circle cx="1.5" cy="3" r="1.5" stroke="currentColor" stroke-width="0.9"/>
                        <circle cx="8.5" cy="3" r="1.5" stroke="currentColor" stroke-width="0.9"/>
                        <line x1="3" y1="3" x2="7" y2="3" stroke="currentColor" stroke-width="0.9"/>
                      </svg>
                      {{ relationCount(proj) }} rel.
                    </span>
                  }
                </div>

                <!-- Hover arrow indicator -->
                <div class="card-arrow" [class.card-arrow-visible]="hoveredId() === proj.id">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7h10M8 3.5L11.5 7 8 10.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </div>
              </article>
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .dashboard-shell { min-height: 100vh; background: var(--bg-base); display: flex; flex-direction: column; }

    /* ── Top Bar ── */
    .top-bar {
      display: flex; align-items: center; justify-content: space-between;
      height: 52px; padding: 0 28px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      position: sticky; top: 0; z-index: 40;
    }

    .top-bar-left { display: flex; align-items: center; gap: 12px; }
    .top-bar-right { display: flex; align-items: center; gap: 8px; }

    .logo-icon {
      width: 28px; height: 28px; background: var(--primary); border-radius: 7px;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 0 12px rgba(77,124,255,0.3);
    }

    .app-name {
      font-family: var(--font-display); font-size: 15px; font-weight: 700;
      color: var(--text-primary); letter-spacing: -0.02em;
    }

    .header-divider { width: 1px; height: 16px; background: var(--border); }

    .header-context {
      font-family: var(--font-mono); font-size: 11px; color: var(--text-secondary);
      font-weight: 500;
    }

    /* ── Buttons ── */
    .btn-create {
      display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px;
      background: var(--primary); border: none; border-radius: 7px;
      color: white; font-size: 13px; font-weight: 500; font-family: var(--font-body);
      cursor: pointer; transition: all 0.15s;
      box-shadow: 0 2px 12px rgba(77,124,255,0.25);
    }
    .btn-create:hover:not(:disabled) { background: var(--primary-hover); box-shadow: 0 2px 20px rgba(77,124,255,0.35); transform: translateY(-1px); }
    .btn-create:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-ghost-sm {
      display: inline-flex; align-items: center; justify-content: center;
      width: 34px; height: 34px; background: transparent; border: 1px solid var(--border);
      border-radius: 7px; color: var(--text-secondary); cursor: pointer; transition: all 0.15s;
    }
    .btn-ghost-sm:hover { background: var(--bg-hover); color: var(--text-primary); border-color: var(--border-active); }

    /* ── Body ── */
    .dashboard-body {
      flex: 1; padding: 40px 28px 60px; max-width: 1200px; width: 100%; margin: 0 auto;
    }

    /* ── Page Head ── */
    .page-head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 32px; }
    .page-title-group { display: flex; align-items: center; gap: 14px; }

    .page-title {
      font-family: var(--font-display); font-size: 32px; font-weight: 800;
      color: var(--text-primary); letter-spacing: -0.03em; line-height: 1;
    }

    .project-count-pill {
      display: flex; align-items: center; gap: 6px; padding: 4px 10px;
      background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 100px; font-size: 11px; color: var(--text-secondary);
      font-family: var(--font-mono); font-weight: 500;
    }

    .count-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 6px var(--accent); }

    /* ── New Project Form ── */
    .new-project-form {
      display: flex; align-items: center; gap: 10px;
      padding: 14px 18px; margin-bottom: 24px;
      background: var(--bg-surface); border: 1px solid var(--border-active);
      border-radius: 10px; box-shadow: 0 0 0 3px var(--primary-deep);
    }

    .npf-icon { color: var(--primary); flex-shrink: 0; }

    .npf-input {
      flex: 1; padding: 0; background: transparent; border: none; outline: none;
      color: var(--text-primary); font-family: var(--font-mono); font-size: 13px;
    }
    .npf-input::placeholder { color: var(--text-tertiary); }

    /* ── Empty State ── */
    .empty-state {
      display: flex; flex-direction: column; align-items: center;
      text-align: center; padding: 80px 0 40px;
    }

    .empty-visual { margin-bottom: 28px; }

    .empty-grid {
      display: grid; grid-template-columns: repeat(3, 32px); gap: 6px;
    }

    .empty-cell {
      width: 32px; height: 32px; border-radius: 6px;
      background: var(--bg-elevated); border: 1px solid var(--border);
    }

    .empty-title { font-family: var(--font-display); font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px; }
    .empty-sub { font-size: 13px; color: var(--text-secondary); font-family: var(--font-body); }

    /* ── Projects Grid ── */
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 12px;
    }

    /* ── Project Card ── */
    .project-card {
      position: relative;
      padding: 20px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      cursor: pointer;
      transition: background 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s;
      overflow: hidden;
    }

    .project-card:hover {
      background: var(--bg-elevated);
      border-color: rgba(77,124,255,0.25);
      box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(77,124,255,0.1);
      transform: translateY(-2px);
    }

    .card-accent {
      position: absolute; top: 0; left: 0; right: 0; height: 2px;
      background: linear-gradient(90deg, var(--primary), var(--accent));
      transform: scaleX(0); transform-origin: left;
      transition: transform 0.3s cubic-bezier(0.16,1,0.3,1);
    }
    .card-accent.card-accent-active { transform: scaleX(1); }

    .card-top {
      display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;
    }

    .card-icon {
      width: 36px; height: 36px; border-radius: 9px;
      background: var(--bg-base); border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      transition: all 0.2s;
    }
    .card-icon.card-icon-active { background: var(--primary-deep); border-color: rgba(77,124,255,0.3); }

    .delete-btn {
      display: flex; align-items: center; justify-content: center;
      width: 28px; height: 28px; border-radius: 6px;
      background: none; border: none; cursor: pointer;
      color: var(--text-tertiary); opacity: 0;
      transition: all 0.15s;
    }
    .delete-btn.delete-visible { opacity: 1; }
    .delete-btn:hover { background: var(--danger-glow); color: var(--danger); }

    .card-name {
      font-family: var(--font-display); font-size: 15px; font-weight: 700;
      color: var(--text-secondary); letter-spacing: -0.01em;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      margin-bottom: 6px; transition: color 0.15s;
    }
    .card-name.card-name-active { color: var(--text-primary); }

    .card-meta { margin-bottom: 16px; }
    .card-date { font-family: var(--font-mono); font-size: 10px; color: var(--text-tertiary); }

    .card-stats { display: flex; gap: 6px; }

    .stat-badge {
      display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px;
      background: var(--bg-base); border: 1px solid var(--border);
      border-radius: 100px; font-size: 10px; color: var(--text-secondary);
      font-family: var(--font-mono); font-weight: 500;
    }

    .card-arrow {
      position: absolute; bottom: 16px; right: 16px;
      color: var(--primary); opacity: 0;
      transition: opacity 0.2s, transform 0.2s;
    }
    .card-arrow.card-arrow-visible { opacity: 1; transform: translateX(2px); }
  `],
})
export class DashboardComponent implements OnInit {
  router = inject(Router);
  themeService = inject(ThemeService);
  private projectsApi = inject(ProjectsApiService);
  private authApi = inject(AuthApiService);
  private authService = inject(AuthService);

  projects = signal<Project[]>([]);
  showInput = signal(false);
  creating = signal(false);
  hoveredId = signal<string | null>(null);
  newName = '';

  ngOnInit(): void {
    this.projectsApi.getAll().subscribe(p => this.projects.set(p));
  }

  handleCreate(): void {
    if (!this.newName.trim()) return;
    this.creating.set(true);
    this.projectsApi.create({ name: this.newName.trim() }).subscribe({
      next: proj => { this.projects.update(p => [proj, ...p]); this.cancelCreate(); },
      complete: () => this.creating.set(false),
    });
  }

  cancelCreate(): void { this.showInput.set(false); this.newName = ''; }

  handleDelete(e: Event, id: string): void {
    e.stopPropagation();
    if (!confirm('¿Eliminar proyecto?')) return;
    this.projectsApi.remove(id).subscribe(() => this.projects.update(p => p.filter(proj => proj.id !== id)));
  }

  handleLogout(): void {
    this.authApi.logout().subscribe({ complete: () => this.authService.logout() });
  }

  tableCount(proj: Project): number { return proj.tables?.length ?? 0; }
  relationCount(proj: Project): number { return proj.tables?.reduce((a, t) => a + (t.relationsFrom?.length ?? 0), 0) ?? 0; }
  formatDate(date: string): string { return new Date(date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }); }
}
