import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

interface BatchRow {
  BATCH_ID: number;
  BATCH_NUMBER: string;
  BREED_NAME?: string;
  CURRENT_LIVE_QUANTITY: number;
  STATUS: string;
}

interface MortalityForm {
  mortality_date: string;
  batch_id: number;
  shed_id?: number;
  number_dead: number;
  age_days?: number;
  reason?: string;
  suspected_disease?: string;
  disposal_method?: string;
  remarks?: string;
}

@Component({
  selector: 'app-mortality',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="workspace">
      <header class="workspace-header">
        <div><p class="eyebrow">Operations</p><h1>Mortality tracking</h1><p class="description">Record bird deaths and monitor loss patterns.</p></div>
      </header>

      @if (message()) {
        <div class="message" [class.error]="hasError()">{{ message() }}</div>
      }

      <form class="mortality-form" (ngSubmit)="save()">
        <div class="form-grid">
          <label>Mortality date<input [(ngModel)]="form.mortality_date" name="mortality_date" type="date" required /></label>
          <label>Batch
            <select [(ngModel)]="form.batch_id" name="batch_id" required>
              <option [ngValue]="0">Select batch</option>
              @for (batch of batches(); track batch.BATCH_ID) {
                <option [ngValue]="batch.BATCH_ID">{{ batch.BATCH_NUMBER }} ({{ batch.CURRENT_LIVE_QUANTITY }} live)</option>
              }
            </select>
          </label>
          <label>Number dead<input [(ngModel)]="form.number_dead" name="number_dead" type="number" min="1" required /></label>
          <label>Age (days)<input [(ngModel)]="form.age_days" name="age_days" type="number" min="0" /></label>
          <label>Reason
            <select [(ngModel)]="form.reason" name="reason">
              <option value="">Select reason</option>
              <option value="DISEASE">Disease</option>
              <option value="INJURY">Injury</option>
              <option value="CANNIBALISM">Cannibalism</option>
              <option value="HEAT_STRESS">Heat stress</option>
              <option value="COLD_STRESS">Cold stress</option>
              <option value="PREDATION">Predation</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label>Suspected disease<input [(ngModel)]="form.suspected_disease" name="suspected_disease" type="text" /></label>
          <label>Disposal method
            <select [(ngModel)]="form.disposal_method" name="disposal_method">
              <option value="">Select method</option>
              <option value="BURIAL">Burial</option>
              <option value="INCINERATION">Incineration</option>
              <option value="COMPOSTING">Composting</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
        </div>
        <label>Remarks<input [(ngModel)]="form.remarks" name="remarks" type="text" /></label>
        <button class="submit" type="submit" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Record mortality' }}</button>
      </form>

      <section class="metric-grid">
        <article class="metric-card rose"><div class="metric-top"><span>Today's losses</span><span class="metric-icon">!</span></div><strong>{{ todayLosses() }}</strong><small>birds</small></article>
        <article class="metric-card gold"><div class="metric-top"><span>This week</span><span class="metric-icon">!</span></div><strong>{{ weekLosses() }}</strong><small>birds</small></article>
        <article class="metric-card blue"><div class="metric-top"><span>Monthly losses</span><span class="metric-icon">!</span></div><strong>{{ monthLosses() }}</strong><small>birds</small></article>
        <article class="metric-card green"><div class="metric-top"><span>Mortality rate</span><span class="metric-icon">%</span></div><strong>{{ mortalityRate() }}%</strong><small>monthly</small></article>
      </section>

      <section class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Recent losses</p><h2>Mortality records</h2></div></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Batch</th><th>Died</th><th>Reason</th><th>Disease</th><th>Disposal</th></tr></thead>
            <tbody>
              @for (row of mortalityRecords().slice(0, 15); track row['MORTALITY_ID'] ?? row['MORTALITY_DATE']) {
                <tr>
                  <td>{{ row['MORTALITY_DATE'] || '—' }}</td>
                  <td>{{ row['BATCH_NUMBER'] || '—' }}</td>
                  <td><strong>{{ row['NUMBER_DEAD'] }}</strong></td>
                  <td>{{ row['REASON'] || '—' }}</td>
                  <td>{{ row['SUSPECTED_DISEASE'] || '—' }}</td>
                  <td>{{ row['DISPOSAL_METHOD'] || '—' }}</td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="empty">No mortality records found.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </section>
  `,
  styles: [`
    :host{display:block}.workspace{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.workspace-header{margin-bottom:24px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.workspace h1{font-size:30px;margin:0;color:#203a2a}.description{color:#819087;font-size:14px;margin:8px 0 0}.message{margin-bottom:16px;padding:12px 16px;border-radius:10px;background:#eaf5ec;color:#376b4e;font-size:13px}.message.error{background:#fdecea;color:#a54f48}.mortality-form{border:1px solid #e5ede7;background:#f8fbf8;border-radius:14px;padding:20px;margin-bottom:20px}.form-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:14px}label{font-size:11px;color:#6e8175;font-weight:700;display:block;margin-bottom:14px}label:last-of-type{grid-column:1/-1}input,select{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #dce8df;border-radius:8px;padding:10px;background:#fff;font:inherit;font-size:13px}.submit{border:0;border-radius:10px;padding:11px 15px;font-weight:700;cursor:pointer;background:#376b4e;color:#fff}.submit:disabled{opacity:.6;cursor:not-allowed}.metric-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px}.metric-card{background:#fff;border:1px solid #e8eee9;border-radius:16px;padding:18px;box-shadow:0 4px 16px #315f4210}.metric-top{display:flex;justify-content:space-between;align-items:center;color:#7b8b81;font-size:12px;font-weight:600}.metric-icon{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-weight:800}.metric-card strong{display:block;color:#244132;font-size:24px;margin:14px 0 3px;letter-spacing:-.05em}.metric-card small{color:#8a9990;font-size:11px}.metric-card.green .metric-icon{background:#e2f2e5;color:#458761}.metric-card.gold .metric-icon{background:#fff4d6;color:#b38a2d}.metric-card.blue .metric-icon{background:#e2f0f5;color:#538aa0}.metric-card.rose .metric-icon{background:#f8e7e4;color:#b86c61}.panel{background:#fff;border:1px solid #e8eee9;border-radius:18px;padding:22px;box-shadow:0 4px 16px #315f4208}.panel-heading{margin-bottom:18px}.panel h2{color:#284634;font-size:17px;margin:0}.table-wrap{overflow:auto;border:1px solid #e7eee8;border-radius:12px}table{width:100%;border-collapse:collapse;min-width:700px}th,td{text-align:left;padding:13px 14px;border-bottom:1px solid #edf2ee;font-size:12px;color:#456052}th{background:#f5f9f6;color:#6e8175;font-size:11px;text-transform:uppercase;letter-spacing:.06em}tr:last-child td{border-bottom:0}.empty{text-align:center;color:#8a9990;padding:30px}@media(max-width:900px){.metric-grid{grid-template-columns:repeat(2,1fr)}.form-grid{grid-template-columns:1fr}}@media(max-width:700px){.workspace{padding:18px}.metric-grid{grid-template-columns:1fr 1fr;gap:10px}}
  `]
})
export class MortalityComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly batches = signal<BatchRow[]>([]);
  readonly mortalityRecords = signal<Record<string, unknown>[]>([]);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly hasError = signal(false);

  form: MortalityForm = { mortality_date: new Date().toISOString().slice(0, 10), batch_id: 0, number_dead: 1 };

  readonly todayLosses = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.mortalityRecords().filter((r) => String(r['MORTALITY_DATE'] ?? '').startsWith(today)).reduce((sum, r) => sum + Number(r['NUMBER_DEAD'] ?? 0), 0);
  });

  readonly weekLosses = computed(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const cutoff = weekAgo.toISOString().slice(0, 10);
    return this.mortalityRecords().filter((r) => String(r['MORTALITY_DATE'] ?? '').slice(0, 10) >= cutoff).reduce((sum, r) => sum + Number(r['NUMBER_DEAD'] ?? 0), 0);
  });

  readonly monthLosses = computed(() => {
    const monthStart = new Date();
    monthStart.setDate(1);
    const cutoff = monthStart.toISOString().slice(0, 10);
    return this.mortalityRecords().filter((r) => String(r['MORTALITY_DATE'] ?? '').slice(0, 10) >= cutoff).reduce((sum, r) => sum + Number(r['NUMBER_DEAD'] ?? 0), 0);
  });

  readonly mortalityRate = computed(() => {
    const totalBirds = this.batches().reduce((sum, b) => sum + (b.CURRENT_LIVE_QUANTITY || 0), 0);
    if (!totalBirds || !this.monthLosses()) return '0';
    return ((this.monthLosses() / (totalBirds + this.monthLosses())) * 100).toFixed(2);
  });

  ngOnInit(): void {
    this.loadBatches();
    this.loadMortality();
  }

  loadBatches(): void {
    this.api.get<BatchRow[]>('/batches').subscribe({
      next: (response) => this.batches.set((response.data ?? []).filter((b) => b.STATUS === 'ACTIVE')),
      error: () => this.batches.set([])
    });
  }

  loadMortality(): void {
    this.api.get<Record<string, unknown>[]>('/inventory/mortality-records').subscribe({
      next: (response) => this.mortalityRecords.set(response.data ?? []),
      error: () => this.mortalityRecords.set([])
    });
  }

  save(): void {
    if (!this.form.batch_id || !this.form.number_dead) {
      this.hasError.set(true);
      this.message.set('Batch and number of dead birds are required.');
      return;
    }
    this.saving.set(true);
    this.message.set('');
    this.api.post<MortalityForm, { mortalityId: number }>('/inventory/mortality', this.form).subscribe({
      next: () => {
        this.saving.set(false);
        this.hasError.set(false);
        this.message.set('Mortality recorded successfully.');
        this.form.number_dead = 1;
        this.loadMortality();
        this.loadBatches();
      },
      error: (error) => {
        this.saving.set(false);
        this.hasError.set(true);
        this.message.set(error?.error?.message || 'Unable to record mortality.');
      }
    });
  }
}
