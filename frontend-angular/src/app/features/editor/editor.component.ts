import { Component, inject, signal, OnInit, OnDestroy, computed, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EditorService } from './services/editor.service';
import { ProjectsApiService } from '../../shared/api/projects-api.service';
import { TablesApiService } from '../../shared/api/tables-api.service';
import { ThemeService } from '../../core/services/theme.service';
import { ErdCanvasComponent } from './components/erd-canvas/erd-canvas.component';
import { ColumnEditorComponent } from './components/column-editor/column-editor.component';
import { TableModalComponent } from './components/table-modal/table-modal.component';
import { ExportModalComponent } from './components/export-modal/export-modal.component';

@Component({
  selector: 'app-editor',
  standalone: true,
  providers: [],
  imports: [ErdCanvasComponent, ColumnEditorComponent, TableModalComponent, ExportModalComponent],
  template: `
    <div style="height:100vh;display:flex;flex-direction:column;background:var(--bg-base)">

      @if (loading()) {
        <div class="loading-screen">
          <div class="loading-ring"></div>
          <p class="loading-text">Cargando proyecto</p>
        </div>
      } @else {

        <!-- Toolbar -->
        <header class="editor-toolbar">
          <!-- Left -->
          <div class="toolbar-left">
            <button class="back-btn" (click)="router.navigate(['/dashboard'])">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M7.5 2L3.5 6l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>

            <div class="toolbar-sep"></div>

            <div class="proj-identity">
              <div class="proj-dot"></div>
              <span class="proj-name">{{ editorService.project()?.name }}</span>
            </div>

            <div class="toolbar-stats">
              <span class="stat-chip">
                <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                  <rect x="0.5" y="0.5" width="8" height="8" rx="1.5" stroke="currentColor"/>
                  <line x1="2.5" y1="0.5" x2="2.5" y2="8.5" stroke="currentColor" stroke-width="0.8"/>
                </svg>
                {{ tableCount() }}
              </span>
              @if (relationCount() > 0) {
                <span class="stat-chip">
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                    <circle cx="1.5" cy="3" r="1.5" stroke="currentColor" stroke-width="0.9"/>
                    <circle cx="8.5" cy="3" r="1.5" stroke="currentColor" stroke-width="0.9"/>
                    <line x1="3" y1="3" x2="7" y2="3" stroke="currentColor" stroke-width="0.9"/>
                  </svg>
                  {{ relationCount() }}
                </span>
              }
            </div>
          </div>

          <!-- Right -->
          <div class="toolbar-right">
            <button class="toolbar-btn-primary" (click)="showTableModal.set(true)">
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <line x1="5.5" y1="1" x2="5.5" y2="10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                <line x1="1" y1="5.5" x2="10" y2="5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
              </svg>
              Tabla
            </button>

            <button class="toolbar-btn-accent" (click)="handleExport()">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1v7M3 5.5l3 3 3-3M1 10h10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              SQL
            </button>

            <button class="toolbar-btn-accent" (click)="handleExportPng()">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <rect x="1" y="2" width="10" height="8" rx="1.5" stroke="currentColor" stroke-width="1.3"/>
                <circle cx="4" cy="5" r="1" stroke="currentColor" stroke-width="1.1"/>
                <path d="M1 8.5l3-2.5 2.5 2 2-1.5 2.5 2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              PNG
            </button>

            <button class="toolbar-btn-accent" (click)="handleExportHtml()">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M3.5 3L1 6l2.5 3M8.5 3L11 6l-2.5 3M5.5 9l1-6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              HTML
            </button>

            <button class="theme-btn" (click)="themeService.toggle()" [title]="themeService.isDark() ? 'Modo claro' : 'Modo oscuro'">
              @if (themeService.isDark()) {
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="2.5" stroke="currentColor" stroke-width="1.3"/>
                  <line x1="7" y1="1" x2="7" y2="2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="7" y1="11.5" x2="7" y2="13" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="1" y1="7" x2="2.5" y2="7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="11.5" y1="7" x2="13" y2="7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="2.8" y1="2.8" x2="3.9" y2="3.9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="10.1" y1="10.1" x2="11.2" y2="11.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="11.2" y1="2.8" x2="10.1" y2="3.9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                  <line x1="3.9" y1="10.1" x2="2.8" y2="11.2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
                </svg>
              } @else {
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M11.5 8A5 5 0 015 1.5c0-.3.02-.6.06-.89A5 5 0 1011.5 8z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              }
            </button>
          </div>
        </header>

        <!-- Canvas + Sidebar -->
        <div style="display:flex;flex:1;overflow:hidden">
          <app-column-editor/>
          <app-erd-canvas/>
        </div>
      }

      @if (showTableModal()) {
        <app-table-modal (confirm)="handleCreateTable($event)" (close)="showTableModal.set(false)"/>
      }
      @if (showExportModal()) {
        <app-export-modal [sql]="exportSql()" (close)="showExportModal.set(false)"/>
      }
    </div>
  `,
  styles: [`
    /* ── Loading ── */
    .loading-screen {
      flex: 1; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 16px;
    }
    .loading-ring {
      width: 32px; height: 32px;
      border: 2px solid var(--border);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.65s linear infinite;
      box-shadow: 0 0 16px var(--primary-glow);
    }
    .loading-text {
      font-family: var(--font-mono); font-size: 11px; color: var(--text-secondary); letter-spacing: 0.05em;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ── Toolbar ── */
    .editor-toolbar {
      display: flex; align-items: center; justify-content: space-between;
      height: 46px; padding: 0 12px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }

    .toolbar-left { display: flex; align-items: center; gap: 8px; }
    .toolbar-right { display: flex; align-items: center; gap: 6px; }

    .back-btn {
      display: flex; align-items: center; justify-content: center;
      width: 30px; height: 30px; border-radius: 7px;
      background: transparent; border: 1px solid var(--border);
      color: var(--text-secondary); cursor: pointer; transition: all 0.15s;
    }
    .back-btn:hover { background: var(--bg-hover); color: var(--text-primary); border-color: var(--border-active); }

    .toolbar-sep { width: 1px; height: 18px; background: var(--border); }

    .proj-identity { display: flex; align-items: center; gap: 8px; }

    .proj-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--accent); box-shadow: 0 0 8px var(--accent);
    }

    .proj-name {
      font-family: var(--font-display); font-size: 13px; font-weight: 700;
      color: var(--text-primary); letter-spacing: -0.02em;
    }

    .toolbar-stats { display: flex; align-items: center; gap: 4px; margin-left: 4px; }

    .stat-chip {
      display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px;
      border-radius: 100px; background: var(--bg-elevated); border: 1px solid var(--border);
      font-size: 10px; color: var(--text-secondary); font-family: var(--font-mono);
    }

    .toolbar-btn-primary {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px;
      background: var(--primary); border: none; border-radius: 7px; color: white;
      font-size: 12px; font-weight: 500; font-family: var(--font-body); cursor: pointer;
      transition: all 0.15s; box-shadow: 0 2px 12px rgba(77,124,255,0.25);
    }
    .toolbar-btn-primary:hover { background: var(--primary-hover); box-shadow: 0 2px 20px rgba(77,124,255,0.35); }

    .toolbar-btn-accent {
      display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px;
      background: var(--bg-elevated); border: 1px solid var(--border);
      border-radius: 7px; color: var(--text-secondary);
      font-size: 12px; font-family: var(--font-body); cursor: pointer; transition: all 0.15s;
    }
    .toolbar-btn-accent:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-glow); }

    .theme-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 32px; height: 32px; background: transparent; border: 1px solid var(--border);
      border-radius: 7px; color: var(--text-secondary); cursor: pointer; transition: all 0.15s;
    }
    .theme-btn:hover { background: var(--bg-hover); color: var(--text-primary); border-color: var(--border-active); }
  `],
})
export class EditorComponent implements OnInit, OnDestroy {
  @ViewChild(ErdCanvasComponent) erdCanvas!: ErdCanvasComponent;

  router = inject(Router);
  editorService = inject(EditorService);
  themeService = inject(ThemeService);
  private route = inject(ActivatedRoute);
  private projectsApi = inject(ProjectsApiService);
  private tablesApi = inject(TablesApiService);

  loading = signal(true);
  showTableModal = signal(false);
  showExportModal = signal(false);
  exportSql = signal('');

  tableCount = computed(() => this.editorService.project()?.tables?.length ?? 0);
  relationCount = computed(() => this.editorService.project()?.tables?.reduce((a, t) => a + (t.relationsFrom?.length ?? 0), 0) ?? 0);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    forkJoin({
      project: this.projectsApi.getOne(id),
      tables: this.tablesApi.getByProject(id),
    }).subscribe({
      next: ({ project, tables }) => this.editorService.setProject({ ...project, tables }),
      complete: () => this.loading.set(false),
    });
  }

  ngOnDestroy(): void { this.editorService.setProject(null); }

  handleCreateTable(name: string): void {
    const project = this.editorService.project();
    if (!project) return;
    this.tablesApi.create(project.id, {
      name, posX: 120 + Math.random() * 280, posY: 100 + Math.random() * 180,
    }).subscribe({
      next: table => {
        console.log('Table created:', table);
        this.editorService.addTable({ ...table, columns: [], relationsFrom: [], relationsTo: [] });
        console.log('Project after addTable:', this.editorService.project());
        this.showTableModal.set(false);
      },
      error: err => {
        console.error('Error creating table:', err);
        this.showTableModal.set(false);
      },
    });
  }

  handleExportPng(): void {
    const name = this.editorService.project()?.name ?? 'diagrama';
    this.erdCanvas.exportPng(name);
  }

  handleExportHtml(): void {
    const name = this.editorService.project()?.name ?? 'diagrama';
    this.erdCanvas.exportHtml(name);
  }

  handleExport(): void {
    const project = this.editorService.project();
    if (!project) return;
    this.projectsApi.exportSql(project.id).subscribe(res => {
      this.exportSql.set(res.sql);
      this.showExportModal.set(true);
    });
  }
}
