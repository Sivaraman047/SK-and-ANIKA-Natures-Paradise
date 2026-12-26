import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { BreedingApiService } from './breeding-api.service';

interface EggRow {
  EGG_ID: string;
  FAMILY_ID?: string;
  HEN_ID?: string;
  COLLECTION_DATE?: string;
  EGG_WEIGHT?: number;
  SHELL_QUALITY?: string;
  CLEANLINESS?: string;
  CRACK_STATUS?: string;
  SELECTED_FLAG?: string;
  STATUS: string;
}

interface IncubationRow {
  BATCH_ID: string;
  FAMILY_ID?: string;
  EGGS_SET: number;
  SET_DATE?: string;
  EXPECTED_HATCH_DATE?: string;
  FERTILE_EGGS?: number;
  INFERTILE_EGGS?: number;
  HATCHED_CHICKS?: number;
  DEAD_IN_SHELL?: number;
  WEAK_CHICKS?: number;
  HATCH_RATE?: number;
  FERTILITY_RATE?: number;
  INCUBATOR_ID?: string;
  TEMPERATURE?: number;
  HUMIDITY?: number;
  REMARKS?: string;
}

interface ChickRow {
  CHICK_ID: string;
  HATCH_BATCH_ID?: string;
  FAMILY_ID?: string;
  FATHER_ID?: string;
  MOTHER_ID?: string;
  HATCH_DATE?: string;
  SEX?: string;
  INITIAL_WEIGHT?: number;
  CURRENT_WEIGHT?: number;
  HEALTH_STATUS?: string;
  VACCINATION_STATUS?: string;
  GRADE?: string;
  STATUS: string;
  SALE_STATUS?: string;
}

interface IncubationForm {
  batch_id: string;
  family_id?: string;
  eggs_set: number;
  set_date?: string;
  expected_hatch_date?: string;
  incubator_id?: string;
  temperature?: number;
  humidity?: number;
  remarks?: string;
}

@Component({
  selector: 'app-breeding-hatchery',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Peruvedai breeding</p>
        <h1>Hatchery</h1>
        <p class="subtitle">Track eggs, incubation batches and hatch outcomes.</p>
      </div>
      <button mat-flat-button class="primary-action" (click)="toggleForm()"><mat-icon>{{ showForm() ? 'close' : 'add' }}</mat-icon> {{ showForm() ? 'Close form' : 'New incubation' }}</button>
    </section>

    @if (message()) {
      <div class="message" [class.error]="hasError()">{{ message() }}</div>
    }

    @if (showForm()) {
      <section class="panel form-panel">
        <h2>Create incubation batch</h2>
        <div class="form-grid">
          <label>Batch ID<input [(ngModel)]="incubation.batch_id" name="batch_id" type="text" placeholder="e.g. INC-001" required /></label>
          <label>Family ID<input [(ngModel)]="incubation.family_id" name="family_id" type="text" placeholder="e.g. FAM-A" /></label>
          <label>Eggs set<input [(ngModel)]="incubation.eggs_set" name="eggs_set" type="number" min="1" required /></label>
          <label>Set date<input [(ngModel)]="incubation.set_date" name="set_date" type="date" /></label>
          <label>Expected hatch date<input [(ngModel)]="incubation.expected_hatch_date" name="expected_hatch_date" type="date" /></label>
          <label>Incubator ID<input [(ngModel)]="incubation.incubator_id" name="incubator_id" type="text" /></label>
          <label>Temperature (°C)<input [(ngModel)]="incubation.temperature" name="temperature" type="number" step="0.1" /></label>
          <label>Humidity (%)<input [(ngModel)]="incubation.humidity" name="humidity" type="number" step="0.1" /></label>
          <label class="full">Remarks<input [(ngModel)]="incubation.remarks" name="remarks" type="text" /></label>
        </div>
        <button class="submit" type="button" (click)="createIncubation()" [disabled]="saving()">{{ saving() ? 'Creating...' : 'Create incubation batch' }}</button>
      </section>
    }

    <section class="metric-grid">
      <article class="metric-card green"><div class="metric-top"><span>Eggs collected</span><span class="metric-icon"><mat-icon>egg</mat-icon></span></div><strong>{{ eggs().length }}</strong><small>total records</small></article>
      <article class="metric-card gold"><div class="metric-top"><span>Incubations</span><span class="metric-icon"><mat-icon>settings_input_component</mat-icon></span></div><strong>{{ incubations().length }}</strong><small>batches</small></article>
      <article class="metric-card blue"><div class="metric-top"><span>Chicks hatched</span><span class="metric-icon"><mat-icon>child_care</mat-icon></span></div><strong>{{ totalHatched() }}</strong><small>across batches</small></article>
      <article class="metric-card rose"><div class="metric-top"><span>Avg hatch rate</span><span class="metric-icon"><mat-icon>percent</mat-icon></span></div><strong>{{ avgHatchRate() }}%</strong><small>overall</small></article>
    </section>

    <section class="content-grid">
      <article class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Collection</p><h2>Hatching eggs</h2></div><span class="count">{{ eggs().length }} eggs</span></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Egg ID</th><th>Family</th><th>Collected</th><th>Weight</th><th>Status</th></tr></thead>
            <tbody>
              @for (egg of eggs().slice(0, 10); track egg.EGG_ID) {
                <tr>
                  <td><strong>{{ egg.EGG_ID }}</strong></td>
                  <td>{{ egg.FAMILY_ID || '—' }}</td>
                  <td>{{ egg.COLLECTION_DATE || '—' }}</td>
                  <td>{{ egg.EGG_WEIGHT ?? 0 }} g</td>
                  <td><span class="status" [class]="egg.STATUS.toLowerCase()">{{ egg.STATUS }}</span></td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="empty">No eggs collected yet.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </article>

      <article class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Incubation</p><h2>Active batches</h2></div><span class="count">{{ incubations().length }} batches</span></div>
        <div class="incubation-list">
          @for (inc of incubations(); track inc.BATCH_ID) {
            <div class="incubation-card">
              <div class="incubation-header">
                <strong>{{ inc.BATCH_ID }}</strong>
                <span class="family">{{ inc.FAMILY_ID || 'No family' }}</span>
              </div>
              <div class="incubation-details">
                <span><b>{{ inc.EGGS_SET }}</b> eggs set</span>
                <span><b>{{ inc.FERTILE_EGGS ?? 0 }}</b> fertile</span>
                <span><b>{{ inc.HATCHED_CHICKS ?? 0 }}</b> hatched</span>
                <span><b>{{ inc.HATCH_RATE ?? 0 }}%</b> rate</span>
              </div>
              <div class="incubation-meta">
                <span>Set: {{ inc.SET_DATE || '—' }}</span>
                <span>Hatch: {{ inc.EXPECTED_HATCH_DATE || '—' }}</span>
                <span>Temp: {{ inc.TEMPERATURE ?? '—' }}°C</span>
                <span>Humidity: {{ inc.HUMIDITY ?? '—' }}%</span>
              </div>
            </div>
          } @empty {
            <div class="empty">No incubation batches yet.</div>
          }
        </div>
      </article>
    </section>

    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Hatch</p><h2>Chicks</h2></div><span class="count">{{ chicks().length }} chicks</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Chick ID</th><th>Family</th><th>Hatch date</th><th>Sex</th><th>Status</th><th>Sale status</th></tr></thead>
          <tbody>
            @for (chick of chicks().slice(0, 10); track chick.CHICK_ID) {
              <tr>
                <td><strong>{{ chick.CHICK_ID }}</strong></td>
                <td>{{ chick.FAMILY_ID || '—' }}</td>
                <td>{{ chick.HATCH_DATE || '—' }}</td>
                <td>{{ chick.SEX || '—' }}</td>
                <td><span class="status" [class]="chick.STATUS.toLowerCase()">{{ chick.STATUS }}</span></td>
                <td>{{ chick.SALE_STATUS || '—' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="empty">No chicks hatched yet.</td></tr>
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
    .form-panel h2 { margin:0 0 16px; color:#284634; font-size:17px; }
    .form-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
    .form-grid .full { grid-column:1 / -1; }
    label { font-size:11px; color:#6e8175; font-weight:700; }
    input { display:block; width:100%; box-sizing:border-box; margin-top:6px; border:1px solid #dce8df; border-radius:8px; padding:10px; background:#fff; font:inherit; font-size:13px; }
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
    .content-grid { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
    .table-wrap { overflow:auto; border:1px solid #e7eee8; border-radius:12px; }
    table { width:100%; border-collapse:collapse; min-width:500px; }
    th, td { text-align:left; padding:13px 14px; border-bottom:1px solid #edf2ee; font-size:12px; color:#456052; }
    th { background:#f5f9f6; color:#6e8175; font-size:11px; text-transform:uppercase; letter-spacing:.06em; }
    tr:last-child td { border-bottom:0; }
    .status { display:inline-block; border-radius:8px; padding:4px 8px; font-size:10px; font-weight:700; background:#e4f2e7; color:#4f8b68; }
    .status.collected, .status.stored, .status.hatched, .status.fertile { background:#e4f2e7; color:#4f8b68; }
    .status.selected, .status.set { background:#fff4d6; color:#b38a2d; }
    .status.failed, .status.discarded, .status.infertile { background:#f8e7e4; color:#b86c61; }
    .incubation-list { display:flex; flex-direction:column; gap:12px; }
    .incubation-card { border:1px solid #e5ede7; border-radius:12px; padding:14px; background:#f9fbfa; }
    .incubation-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
    .incubation-header strong { color:#284634; font-size:14px; }
    .incubation-header .family { font-size:11px; color:#8a9990; }
    .incubation-details { display:flex; gap:16px; margin-bottom:8px; }
    .incubation-details span { font-size:11px; color:#6e8175; }
    .incubation-details b { color:#284634; }
    .incubation-meta { display:flex; gap:14px; flex-wrap:wrap; font-size:10px; color:#8a9990; }
    .empty { text-align:center; color:#8a9990; padding:30px; }
    @media(max-width:900px){ .metric-grid{grid-template-columns:repeat(2,1fr);} .content-grid{grid-template-columns:1fr;} .form-grid{grid-template-columns:1fr;} .page-heading{flex-direction:column; align-items:flex-start;} }
  `]
})
export class BreedingHatcheryComponent implements OnInit {
  private readonly api = inject(BreedingApiService);
  readonly eggs = signal<EggRow[]>([]);
  readonly incubations = signal<IncubationRow[]>([]);
  readonly chicks = signal<ChickRow[]>([]);
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly hasError = signal(false);
  incubation: IncubationForm = { batch_id: '', eggs_set: 0, set_date: new Date().toISOString().slice(0, 10) };

  readonly totalHatched = computed(() => this.incubations().reduce((sum, inc) => sum + (inc.HATCHED_CHICKS ?? 0), 0));
  readonly avgHatchRate = computed(() => {
    const rates = this.incubations().map((inc) => inc.HATCH_RATE ?? 0).filter((r) => r > 0);
    if (!rates.length) return '0';
    return (rates.reduce((sum, r) => sum + r, 0) / rates.length).toFixed(1);
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.listEggs().subscribe({
      next: (res: any) => this.eggs.set(res.data ?? res ?? []),
      error: () => this.eggs.set([])
    });
    this.api.listIncubations().subscribe({
      next: (res: any) => this.incubations.set(res.data ?? res ?? []),
      error: () => this.incubations.set([])
    });
    this.api.listChicks().subscribe({
      next: (res: any) => this.chicks.set(res.data ?? res ?? []),
      error: () => this.chicks.set([])
    });
  }

  createIncubation(): void {
    if (!this.incubation.batch_id || !this.incubation.eggs_set) {
      this.hasError.set(true);
      this.message.set('Batch ID and eggs set are required.');
      return;
    }
    this.saving.set(true);
    this.message.set('');
    this.api.createIncubation(this.incubation).subscribe({
      next: () => {
        this.saving.set(false);
        this.hasError.set(false);
        this.message.set('Incubation batch created successfully.');
        this.showForm.set(false);
        this.incubation = { batch_id: '', eggs_set: 0, set_date: new Date().toISOString().slice(0, 10) };
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        this.hasError.set(true);
        this.message.set(error?.error?.message || 'Unable to create incubation batch.');
      }
    });
  }

  toggleForm(): void {
    this.showForm.update((value) => !value);
  }
}
