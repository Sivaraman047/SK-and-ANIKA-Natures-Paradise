import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BreedingApiService } from './breeding-api.service';

interface Bird {
  BIRD_ID: string;
  BREED: string;
  SEX: string;
  CURRENT_STATUS: string;
  BREED_STATUS: string;
  AGE_DAYS?: number;
  CURRENT_WEIGHT?: number;
  SELECTION_SCORE?: number;
  BREEDER_GRADE?: string;
  HEALTH_STATUS?: string;
}

interface Assessment {
  bird_id: string;
  assessment_date: string;
  age_days: number;
  weight: number;
  score: number;
  health_status: string;
  status: string;
  remarks?: string;
}

@Component({
  selector: 'app-breeding-scoring',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Peruvedai breeding</p>
        <h1>Breeder scoring</h1>
        <p class="subtitle">Record breeder assessments and selection scores for foundation flock candidates.</p>
      </div>
      <button mat-flat-button class="primary-action" (click)="toggleForm()"><mat-icon>{{ showForm() ? 'close' : 'add' }}</mat-icon> {{ showForm() ? 'Close form' : 'New assessment' }}</button>
    </section>

    @if (message()) {
      <div class="message" [class.error]="hasError()">{{ message() }}</div>
    }

    @if (showForm()) {
      <section class="panel assessment-form">
        <h2>Record breeder assessment</h2>
        <div class="form-grid">
          <label>Bird ID
            <select [(ngModel)]="assessment.bird_id" name="bird_id" required>
              <option value="">Select bird</option>
              @for (bird of birds(); track bird.BIRD_ID) {
                <option [value]="bird.BIRD_ID">{{ bird.BIRD_ID }} — {{ bird.SEX }} — {{ bird.CURRENT_STATUS }}</option>
              }
            </select>
          </label>
          <label>Assessment date<input [(ngModel)]="assessment.assessment_date" name="assessment_date" type="date" required /></label>
          <label>Age (days)<input [(ngModel)]="assessment.age_days" name="age_days" type="number" min="0" required /></label>
          <label>Weight (kg)<input [(ngModel)]="assessment.weight" name="weight" type="number" min="0" step="0.01" /></label>
          <label>Score (0-100)<input [(ngModel)]="assessment.score" name="score" type="number" min="0" max="100" step="0.01" required /></label>
          <label>Health status
            <select [(ngModel)]="assessment.health_status" name="health_status">
              <option value="HEALTHY">Healthy</option>
              <option value="OBSERVATION">Observation</option>
              <option value="TREATMENT">Under treatment</option>
              <option value="RECOVERED">Recovered</option>
            </select>
          </label>
          <label>Status
            <select [(ngModel)]="assessment.status" name="status">
              <option value="ASSESSED">Assessed</option>
              <option value="SELECTED">Selected</option>
              <option value="REJECTED">Rejected</option>
              <option value="PENDING">Pending</option>
            </select>
          </label>
          <label class="full">Remarks<input [(ngModel)]="assessment.remarks" name="remarks" type="text" /></label>
        </div>
        <button class="submit" type="button" (click)="saveAssessment()" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Save assessment' }}</button>
      </section>
    }

    <section class="metric-grid">
      <article class="metric-card green"><div class="metric-top"><span>Total birds</span><span class="metric-icon"><mat-icon>pets</mat-icon></span></div><strong>{{ birds().length }}</strong><small>in flock</small></article>
      <article class="metric-card gold"><div class="metric-top"><span>Assessed</span><span class="metric-icon"><mat-icon>fact_check</mat-icon></span></div><strong>{{ assessedCount() }}</strong><small>with scores</small></article>
      <article class="metric-card blue"><div class="metric-top"><span>Avg score</span><span class="metric-icon"><mat-icon>trending_up</mat-icon></span></div><strong>{{ averageScore() }}</strong><small>across assessments</small></article>
      <article class="metric-card rose"><div class="metric-top"><span>Top score</span><span class="metric-icon"><mat-icon>star</mat-icon></span></div><strong>{{ topScore() }}</strong><small>best candidate</small></article>
    </section>

    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Selection</p><h2>Breeder scoreboard</h2></div><span class="count">{{ birds().length }} birds</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Bird ID</th><th>Sex</th><th>Status</th><th>Breed status</th><th>Weight</th><th>Score</th><th>Grade</th><th>Health</th></tr></thead>
          <tbody>
            @for (bird of birds(); track bird.BIRD_ID) {
              <tr>
                <td><strong>{{ bird.BIRD_ID }}</strong></td>
                <td><span class="badge" [class.female]="bird.SEX === 'FEMALE'">{{ bird.SEX }}</span></td>
                <td>{{ bird.CURRENT_STATUS }}</td>
                <td>{{ bird.BREED_STATUS.replaceAll('_', ' ') }}</td>
                <td>{{ bird.CURRENT_WEIGHT ?? 0 }} kg</td>
                <td><span class="score" [class.high]="(bird.SELECTION_SCORE ?? 0) >= 80" [class.medium]="(bird.SELECTION_SCORE ?? 0) >= 60 && (bird.SELECTION_SCORE ?? 0) < 80">{{ bird.SELECTION_SCORE ?? 0 }}</span></td>
                <td>{{ bird.BREEDER_GRADE || 'NOT_ASSESSED' }}</td>
                <td><span class="health" [class]="(bird.HEALTH_STATUS || 'HEALTHY').toLowerCase()">{{ bird.HEALTH_STATUS || 'HEALTHY' }}</span></td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="empty">No birds found. Add birds to the foundation flock first.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    :host { display:block; }
    .page-heading { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:24px; }
    .eyebrow { text-transform:uppercase; letter-spacing:.12em; font-size:11px; font-weight:700; color:#799082; margin:0 0 8px; }
    h1 { margin:0; font-size:30px; color:#203a2a; letter-spacing:-.04em; }
    .subtitle { margin:8px 0 0; color:#7a8a82; }
    .primary-action { background:#376b4e !important; color:#fff !important; border-radius:12px !important; padding:22px 18px !important; font-weight:700 !important; }
    .message { margin-bottom:16px; padding:12px 16px; border-radius:10px; background:#eaf5ec; color:#376b4e; font-size:13px; }
    .message.error { background:#fdecea; color:#a54f48; }
    .panel { background:#fff; border:1px solid #e8eee9; border-radius:18px; padding:22px; box-shadow:0 4px 16px #315f4208; margin-bottom:20px; }
    .panel-heading { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:18px; }
    .panel h2 { color:#284634; font-size:17px; margin:0; letter-spacing:-.02em; }
    .count { font-size:12px; color:#8a9990; }
    .assessment-form h2 { margin:0 0 16px; color:#284634; font-size:17px; }
    .form-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
    .form-grid .full { grid-column:1 / -1; }
    label { font-size:11px; color:#6e8175; font-weight:700; }
    input, select { display:block; width:100%; box-sizing:border-box; margin-top:6px; border:1px solid #dce8df; border-radius:8px; padding:10px; background:#fff; font:inherit; font-size:13px; }
    .submit { border:0; border-radius:10px; padding:11px 15px; font-weight:700; cursor:pointer; background:#376b4e; color:#fff; margin-top:18px; }
    .submit:disabled { opacity:.6; cursor:not-allowed; }
    .metric-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:20px; }
    .metric-card { background:#fff; border:1px solid #e8eee9; border-radius:16px; padding:18px; box-shadow:0 4px 16px #315f4210; }
    .metric-top { display:flex; justify-content:space-between; align-items:center; color:#7b8b81; font-size:12px; font-weight:600; }
    .metric-icon { width:34px; height:34px; border-radius:10px; display:grid; place-items:center; }
    .metric-icon mat-icon { font-size:19px; width:19px; height:19px; }
    .metric-card strong { display:block; color:#244132; font-size:24px; margin:14px 0 3px; letter-spacing:-.05em; }
    .metric-card small { color:#8a9990; font-size:11px; }
    .metric-card.green .metric-icon { background:#e2f2e5; color:#458761; }
    .metric-card.gold .metric-icon { background:#fff4d6; color:#b38a2d; }
    .metric-card.blue .metric-icon { background:#e2f0f5; color:#538aa0; }
    .metric-card.rose .metric-icon { background:#f8e7e4; color:#b86c61; }
    .table-wrap { overflow:auto; border:1px solid #e7eee8; border-radius:12px; }
    table { width:100%; border-collapse:collapse; min-width:700px; }
    th, td { text-align:left; padding:13px 14px; border-bottom:1px solid #edf2ee; font-size:12px; color:#456052; }
    th { background:#f5f9f6; color:#6e8175; font-size:11px; text-transform:uppercase; letter-spacing:.06em; }
    tr:last-child td { border-bottom:0; }
    .badge { display:inline-block; border-radius:999px; padding:4px 8px; background:#e8f2eb; color:#376b4e; font-size:10px; font-weight:700; }
    .badge.female { background:#fff4d9; color:#8a681e; }
    .score { display:inline-block; border-radius:8px; padding:4px 8px; font-weight:800; background:#f8e7e4; color:#b86c61; }
    .score.high { background:#e4f2e7; color:#4f8b68; }
    .score.medium { background:#fff4d6; color:#b38a2d; }
    .health { display:inline-block; border-radius:8px; padding:4px 8px; font-size:10px; font-weight:700; background:#e4f2e7; color:#4f8b68; }
    .health.observation { background:#fff4d6; color:#b38a2d; }
    .health.treatment { background:#f8e7e4; color:#b86c61; }
    .empty { text-align:center; color:#8a9990; padding:30px; }
    @media(max-width:900px){ .metric-grid{grid-template-columns:repeat(2,1fr);} .form-grid{grid-template-columns:1fr;} .page-heading{flex-direction:column; align-items:flex-start;} }
  `]
})
export class BreedingScoringComponent implements OnInit {
  private readonly api = inject(BreedingApiService);
  readonly birds = signal<Bird[]>([]);
  readonly assessments = signal<Assessment[]>([]);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly hasError = signal(false);
  assessment: Assessment = { bird_id: '', assessment_date: new Date().toISOString().slice(0, 10), age_days: 0, weight: 0, score: 0, health_status: 'HEALTHY', status: 'ASSESSED' };

  readonly assessedCount = computed(() => this.birds().filter((b) => (b.SELECTION_SCORE ?? 0) > 0).length);
  readonly averageScore = computed(() => {
    const scores = this.birds().map((b) => b.SELECTION_SCORE ?? 0).filter((s) => s > 0);
    if (!scores.length) return '0';
    return (scores.reduce((sum, s) => sum + s, 0) / scores.length).toFixed(1);
  });
  readonly topScore = computed(() => {
    const scores = this.birds().map((b) => b.SELECTION_SCORE ?? 0);
    return scores.length ? Math.max(...scores) : 0;
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.listBirds().subscribe({
      next: (res: any) => this.birds.set(res.data ?? res ?? []),
      error: () => this.birds.set([])
    });
  }

  saveAssessment(): void {
    if (!this.assessment.bird_id) {
      this.hasError.set(true);
      this.message.set('Please select a bird to assess.');
      return;
    }
    this.saving.set(true);
    this.message.set('');
    this.api.createBird({ ...this.assessment, birdId: this.assessment.bird_id, selectionScore: this.assessment.score, healthStatus: this.assessment.health_status, breederGrade: this.assessment.score >= 80 ? 'EXCELLENT' : this.assessment.score >= 60 ? 'GOOD' : 'REVIEW' }).subscribe({
      next: () => {
        this.saving.set(false);
        this.hasError.set(false);
        this.message.set('Assessment recorded successfully.');
        this.showForm.set(false);
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        this.hasError.set(true);
        this.message.set(error?.error?.message || 'Unable to save assessment.');
      }
    });
  }

  toggleForm(): void {
    this.showForm.update((value) => !value);
  }
}
