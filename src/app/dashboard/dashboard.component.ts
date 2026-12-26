import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { ApiService } from '../core/services/api.service';

interface Metric {
  label: string;
  value: string;
  detail: string;
  icon: string;
  tone: 'green' | 'gold' | 'blue' | 'rose';
}

interface DashboardData {
  population: { ACTIVE_BATCHES: number; LIVE_CHICKENS: number; TOTAL_MORTALITY: number };
  feed: { FEED_TODAY: number; FEED_COST_TODAY: number };
  sales: { SALES_TODAY: number };
  expenses: { EXPENSES_MONTH: number };
}

interface BatchRow {
  BATCH_ID: number;
  BATCH_NUMBER: string;
  BREED_NAME?: string;
  SHED_NAME?: string;
  CURRENT_LIVE_QUANTITY: number;
  STATUS: string;
  BATCH_START_DATE?: string;
}

interface FamilyRow {
  FAMILY_ID: string;
  FAMILY_NAME: string;
  GENERATION: string;
  BREEDING_MALE_ID?: string;
  BREEDING_FEMALE_IDS?: string;
  STATUS: string;
}

interface BirdRow {
  BIRD_ID: string;
  SEX: string;
  CURRENT_STATUS: string;
  BREED_STATUS: string;
  AGE_DAYS?: number;
}

interface IncubationRow {
  BATCH_ID: string;
  FAMILY_ID?: string;
  EGGS_SET: number;
  EXPECTED_HATCH_DATE?: string;
  HATCHED_CHICKS?: number;
  FERTILE_EGGS?: number;
  HATCH_RATE?: number;
}

interface FoundationFlock {
  total: number;
  males: number;
  females: number;
  breedStatus: string;
  age: number;
  parentage?: string;
  birds: BirdRow[];
}

interface Alert {
  title: string;
  detail: string;
  icon: string;
  tone: 'mortality' | 'vaccine' | 'warning';
}

@Component({
  selector: 'app-dashboard',
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, RouterLink, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">{{ todayLabel() }}</p>
        <h1>Good {{ greeting() }}, {{ currentUser()?.displayName ?? 'Farm Manager' }} <span>👋</span></h1>
        <p class="subtitle">Here's the latest from your poultry operations.</p>
      </div>
      <button mat-flat-button class="primary-action" (click)="refresh()"><mat-icon>{{ loading() ? 'sync' : 'refresh' }}</mat-icon> {{ loading() ? 'Refreshing...' : 'Refresh data' }}</button>
    </section>

    @if (error()) {
      <div class="error-banner"><mat-icon>error_outline</mat-icon><span>{{ error() }}</span></div>
    }

    <section class="metric-grid" aria-label="Farm overview">
      @for (metric of metrics(); track metric.label) {
        <article class="metric-card" [class]="metric.tone">
          <div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon"><mat-icon>{{ metric.icon }}</mat-icon></span></div>
          <strong>{{ metric.value }}</strong>
          <small>{{ metric.detail }}</small>
        </article>
      }
    </section>

    <section class="content-grid">
      <article class="panel population-panel">
        <div class="panel-heading"><div><p class="eyebrow">Foundation flock</p><h2>Peruvedai breeding overview</h2></div><a class="text-action" routerLink="/breeding/foundation">View flock <mat-icon>arrow_forward</mat-icon></a></div>
        <div class="population-body">
          <div class="donut" [style.background]="donutStyle()"><div><strong>{{ foundation()?.total ?? 0 }}</strong><span>foundation birds</span></div></div>
          <div class="legend">
            <div><i class="dot purchased"></i><span>Males</span><b>{{ foundation()?.males ?? 0 }}</b></div>
            <div><i class="dot live"></i><span>Females</span><b>{{ foundation()?.females ?? 0 }}</b></div>
            <div><i class="dot sold"></i><span>Candidate breeders</span><b>{{ candidateBreeders() }}</b></div>
            <div><i class="dot mortality"></i><span>Mortality</span><b>{{ mortality() }}</b></div>
          </div>
        </div>
      </article>

      <article class="panel feed-panel">
        <div class="panel-heading"><div><p class="eyebrow">Breeding</p><h2>Family readiness</h2></div><span class="trend positive"><mat-icon>verified</mat-icon> {{ activeFamilies() }} active</span></div>
        <div class="feed-number"><strong>{{ families().length }}</strong><span>total families</span></div>
        <div class="family-status-list">
          @for (family of families().slice(0, 5); track family.FAMILY_ID) {
            <div class="family-status-row">
              <span class="family-tag">{{ family.FAMILY_ID.charAt(0) || 'F' }}</span>
              <div class="family-info"><strong>{{ family.FAMILY_NAME }}</strong><small>{{ family.GENERATION }} · {{ family.BREEDING_MALE_ID || 'No male' }}</small></div>
              <span class="status" [class]="family.STATUS.toLowerCase()">{{ family.STATUS }}</span>
            </div>
          } @empty {
            <div class="empty-state">No families yet</div>
          }
        </div>
      </article>

      <article class="panel batches-panel">
        <div class="panel-heading"><div><p class="eyebrow">Operations</p><h2>Active batches</h2></div><a class="text-action" routerLink="/batches">All batches <mat-icon>arrow_forward</mat-icon></a></div>
        @for (batch of activeBatches().slice(0, 4); track batch.BATCH_ID) {
          <div class="batch-row">
            <div class="batch-avatar">{{ batch.BATCH_NUMBER.charAt(0) || 'B' }}</div>
            <div class="batch-info"><strong>{{ batch.BATCH_NUMBER }}</strong><span>{{ batch.BREED_NAME || 'Breed' }} · {{ batch.SHED_NAME || 'Shed' }}</span></div>
            <div class="batch-stats"><strong>{{ batch.CURRENT_LIVE_QUANTITY }}</strong><span>birds</span></div>
            <span class="status active">{{ batch.STATUS }}</span>
          </div>
        } @empty {
          <div class="empty-state">No active batches</div>
        }
      </article>

      <article class="panel alerts-panel">
        <div class="panel-heading"><div><p class="eyebrow">Important notice</p><h2>Traceability alerts</h2></div><span class="alert-count">{{ alerts().length }}</span></div>
        @for (alert of alerts(); track alert.title) {
          <div class="alert-item"><span class="alert-symbol" [class]="alert.tone"><mat-icon>{{ alert.icon }}</mat-icon></span><div><strong>{{ alert.title }}</strong><span>{{ alert.detail }}</span></div><mat-icon class="chevron">chevron_right</mat-icon></div>
        } @empty {
          <div class="empty-state">No alerts</div>
        }
      </article>
    </section>

    <section class="bottom-grid">
      <article class="panel growth-panel">
        <div class="panel-heading"><div><p class="eyebrow">Hatchery</p><h2>Incubation status</h2></div><span class="chart-value">{{ incubations().length }} <small>batches</small></span></div>
        <div class="incubation-list">
          @for (inc of incubations().slice(0, 4); track inc.BATCH_ID) {
            <div class="incubation-row">
              <div class="incubation-info"><strong>{{ inc.BATCH_ID }}</strong><small>{{ inc.FAMILY_ID || 'No family' }} · {{ inc.EGGS_SET }} eggs set</small></div>
              <div class="incubation-stats">
                <span class="stat"><b>{{ inc.FERTILE_EGGS ?? 0 }}</b> fertile</span>
                <span class="stat"><b>{{ inc.HATCHED_CHICKS ?? 0 }}</b> hatched</span>
                <span class="stat"><b>{{ inc.HATCH_RATE ?? 0 }}%</b> rate</span>
              </div>
            </div>
          } @empty {
            <div class="empty-state">No incubation batches</div>
          }
        </div>
      </article>
      <article class="panel financial-panel">
        <div class="panel-heading"><div><p class="eyebrow">Today</p><h2>Sales & feed summary</h2></div><a class="text-action" routerLink="/reports">Reports <mat-icon>arrow_forward</mat-icon></a></div>
        <div class="finance-row"><span><i class="finance-dot revenue"></i>Sales today</span><strong>{{ dashboard()?.sales?.SALES_TODAY ?? 0 | number:'1.2-2' }}</strong></div>
        <mat-progress-bar mode="determinate" [value]="salesProgress()" class="revenue-bar"></mat-progress-bar>
        <div class="finance-row"><span><i class="finance-dot expense"></i>Feed cost today</span><strong>{{ dashboard()?.feed?.FEED_COST_TODAY ?? 0 | number:'1.2-2' }}</strong></div>
        <mat-progress-bar mode="determinate" [value]="feedProgress()" class="expense-bar"></mat-progress-bar>
        <div class="profit-row"><span>Monthly expenses</span><strong>{{ dashboard()?.expenses?.EXPENSES_MONTH ?? 0 | number:'1.2-2' }}</strong><em>{{ dashboard()?.population?.ACTIVE_BATCHES ?? 0 }} active batches</em></div>
      </article>
    </section>
  `,
  styles: [`
    :host { display:block; } .page-heading{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:28px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.page-heading h1{font-size:30px;line-height:1.2;margin:0;color:#203a2a;letter-spacing:-.04em}.page-heading h1 span{font-size:24px}.subtitle{color:#819087;margin:8px 0 0;font-size:14px}.primary-action{background:#376b4e!important;color:#fff!important;border-radius:12px!important;padding:22px 18px!important;font-weight:700!important}.error-banner{display:flex;align-items:center;gap:10px;background:#fdecea;border:1px solid #f5c6c0;color:#a54f48;border-radius:12px;padding:14px 18px;margin-bottom:20px;font-size:13px}.error-banner mat-icon{font-size:20px;width:20px;height:20px}.metric-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px}.metric-card{background:#fff;border:1px solid #e8eee9;border-radius:16px;padding:18px;box-shadow:0 4px 16px #315f4210}.metric-top{display:flex;justify-content:space-between;align-items:center;color:#7b8b81;font-size:12px;font-weight:600}.metric-icon{width:34px;height:34px;border-radius:10px;display:grid;place-items:center}.metric-icon mat-icon{font-size:19px;width:19px;height:19px}.metric-card strong{display:block;color:#244132;font-size:28px;margin:14px 0 3px;letter-spacing:-.05em}.metric-card small{color:#8a9990;font-size:11px}.metric-card.green .metric-icon{background:#e2f2e5;color:#458761}.metric-card.gold .metric-icon{background:#fff4d6;color:#b38a2d}.metric-card.blue .metric-icon{background:#e2f0f5;color:#538aa0}.metric-card.rose .metric-icon{background:#f8e7e4;color:#b86c61}.content-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:18px}.panel{background:#fff;border:1px solid #e8eee9;border-radius:18px;padding:22px;box-shadow:0 4px 16px #315f4208}.panel-heading{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:18px}.panel h2{color:#284634;font-size:17px;margin:0;letter-spacing:-.02em}.text-action{border:0;background:transparent;color:#4f8b68;font-weight:700;font-size:12px;display:flex;align-items:center;gap:4px;padding:3px;text-decoration:none;cursor:pointer}.text-action mat-icon{font-size:16px;width:16px;height:16px}.population-body{display:flex;align-items:center;gap:35px}.donut{height:176px;width:176px;border-radius:50%;display:grid;place-items:center;position:relative}.donut:after{content:'';position:absolute;background:white;border-radius:50%;width:116px;height:116px}.donut div{position:relative;z-index:1;text-align:center}.donut strong{font-size:22px;color:#2b4937;display:block}.donut span{font-size:11px;color:#8c9b92}.legend{flex:1}.legend div{display:grid;grid-template-columns:14px 1fr auto;align-items:center;gap:8px;margin:14px 0;font-size:12px;color:#75857a}.legend b{color:#31533e}.dot{width:8px;height:8px;border-radius:50%}.purchased{background:#4f8b68}.live{background:#e7b955}.sold{background:#86adbc}.mortality{background:#e9b5aa}.feed-number strong{font-size:34px;color:#284634}.feed-number span{font-size:12px;color:#89978e;margin-left:7px}.family-status-list{display:flex;flex-direction:column;gap:8px;margin-top:14px}.family-status-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #edf1ee}.family-status-row:last-child{border:0}.family-tag{width:30px;height:30px;border-radius:9px;background:#e0f0e4;color:#4f8b68;display:grid;place-items:center;font-size:10px;font-weight:800}.family-info{flex:1}.family-info strong,.family-info small{display:block}.family-info strong{font-size:12px;color:#31513e}.family-info small{font-size:10px;color:#8c9991;margin-top:2px}.status{font-size:10px;padding:5px 8px;border-radius:20px}.status.active,.status.completed{background:#e4f2e7;color:#4f8b68}.status.planned,.status.warning{background:#fff3d3;color:#a88022}.status.closed,.status.cancelled{background:#f8e7e4;color:#b86c61}.trend{font-size:11px;font-weight:700;display:flex;align-items:center;gap:3px;color:#4f8b68}.trend mat-icon{font-size:16px;width:16px;height:16px}.batches-panel,.alerts-panel{margin-top:18px}.batch-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #edf1ee}.batch-row:last-child{border:0}.batch-avatar{width:34px;height:34px;border-radius:10px;background:#e0f0e4;color:#4f8b68;display:grid;place-items:center;font-size:11px;font-weight:800}.batch-info{flex:1}.batch-info strong,.batch-info span{display:block}.batch-info strong{font-size:12px;color:#31513e}.batch-info span,.batch-stats span{font-size:10px;color:#8c9991;margin-top:3px}.batch-stats{text-align:right}.batch-stats strong{font-size:13px;color:#31513e;display:block}.alert-count{background:#f7e5d1;color:#b47638;border-radius:20px;padding:5px 10px;font-size:11px;font-weight:700}.alert-item{display:flex;align-items:center;gap:11px;padding:12px 0;border-bottom:1px solid #edf1ee}.alert-item:last-child{border:0}.alert-item>div{flex:1}.alert-item strong,.alert-item span{display:block}.alert-item strong{font-size:12px;color:#35513f}.alert-item div span{font-size:10px;color:#8a9890}.alert-symbol{width:32px;height:32px;border-radius:10px;display:grid;place-items:center}.alert-symbol mat-icon{font-size:17px;width:17px;height:17px}.alert-symbol.mortality{background:#f8e7e4;color:#b86c61}.alert-symbol.vaccine{background:#e2f0f5;color:#538aa0}.alert-symbol.warning{background:#fff4d6;color:#b38a2d}.chevron{font-size:17px;color:#a0aaa3}.empty-state{text-align:center;padding:20px;color:#8a9990;font-size:12px}.incubation-list{display:flex;flex-direction:column;gap:10px}.incubation-row{display:flex;align-items:center;justify-content:space-between;padding:12px;border:1px solid #edf1ee;border-radius:12px;background:#f9fbfa}.incubation-info strong,.incubation-info small{display:block}.incubation-info strong{font-size:13px;color:#31513e}.incubation-info small{font-size:10px;color:#8c9991;margin-top:3px}.incubation-stats{display:flex;gap:14px}.stat{font-size:10px;color:#8c9991;text-align:center}.stat b{display:block;font-size:13px;color:#31513e}.finance-row{display:flex;justify-content:space-between;color:#77877d;font-size:12px;margin:11px 0}.finance-row strong{color:#31513e}.finance-dot{display:inline-block;height:8px;width:8px;border-radius:50%;margin-right:8px}.revenue{background:#4f8b68}.expense{background:#e5b954}.revenue-bar,.expense-bar{height:7px;border-radius:10px}.revenue-bar{--mdc-linear-progress-active-indicator-color:#4f8b68;--mdc-linear-progress-track-color:#e5f0e7}.expense-bar{--mdc-linear-progress-active-indicator-color:#e5b954;--mdc-linear-progress-track-color:#fbf2d8}.profit-row{border-top:1px solid #edf1ee;margin-top:22px;padding-top:15px;display:flex;align-items:center;gap:12px;color:#718178;font-size:12px}.profit-row strong{font-size:18px;color:#31513e}.profit-row em{margin-left:auto;background:#e4f2e7;color:#4f8b68;border-radius:20px;padding:5px 8px;font-style:normal;font-size:10px;font-weight:700}
    @media(max-width:1000px){.metric-grid{grid-template-columns:repeat(2,1fr)}.content-grid,.bottom-grid{grid-template-columns:1fr}} @media(max-width:600px){.page-heading{align-items:flex-start;gap:18px;flex-direction:column}.page-heading h1{font-size:25px}.metric-grid{grid-template-columns:1fr 1fr;gap:10px}.metric-card{padding:14px}.metric-card strong{font-size:23px}.population-body{gap:16px;flex-direction:column;align-items:flex-start}.donut{height:150px;width:150px}.donut:after{width:100px;height:100px}.panel{padding:17px}}
  `]
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly currentUser = computed(() => this.authService.currentUserProfile());
  readonly loading = signal(false);
  readonly error = signal('');
  readonly dashboard = signal<DashboardData | null>(null);
  readonly foundation = signal<FoundationFlock | null>(null);
  readonly families = signal<FamilyRow[]>([]);
  readonly batches = signal<BatchRow[]>([]);
  readonly incubations = signal<IncubationRow[]>([]);

  readonly metrics = computed<Metric[]>(() => {
    const d = this.dashboard();
    const f = this.foundation();
    return [
      { label: 'Total birds', value: String(d?.population?.LIVE_CHICKENS ?? f?.total ?? 0), detail: 'Live across batches', icon: 'pets', tone: 'green' },
      { label: 'Males', value: String(f?.males ?? 0), detail: 'Breeding candidates', icon: 'male', tone: 'gold' },
      { label: 'Females', value: String(f?.females ?? 0), detail: 'Selection in progress', icon: 'female', tone: 'blue' },
      { label: 'Breed status', value: f?.breedStatus?.replaceAll('_', ' ') ?? 'UNKNOWN', detail: 'Parentage not verified', icon: 'warning', tone: 'rose' },
      { label: 'Families', value: String(this.families().length), detail: `${this.activeFamilies()} active`, icon: 'groups', tone: 'green' },
      { label: 'Feed today', value: `${d?.feed?.FEED_TODAY ?? 0} kg`, detail: `₹ ${d?.feed?.FEED_COST_TODAY ?? 0} cost`, icon: 'restaurant', tone: 'gold' },
      { label: 'Sales today', value: `₹ ${d?.sales?.SALES_TODAY ?? 0}`, detail: 'Revenue', icon: 'payments', tone: 'blue' },
      { label: 'Mortality', value: String(d?.population?.TOTAL_MORTALITY ?? 0), detail: 'Total losses', icon: 'warning', tone: 'rose' }
    ];
  });

  readonly activeBatches = computed(() => this.batches().filter((b) => b.STATUS === 'ACTIVE'));
  readonly activeFamilies = computed(() => this.families().filter((f) => f.STATUS === 'ACTIVE').length);
  readonly candidateBreeders = computed(() => (this.foundation()?.birds ?? []).filter((b) => b.CURRENT_STATUS === 'BREEDER_CANDIDATE' || b.CURRENT_STATUS === 'ACTIVE').length);
  readonly mortality = computed(() => this.dashboard()?.population?.TOTAL_MORTALITY ?? 0);

  readonly alerts = computed<Alert[]>(() => {
    const result: Alert[] = [];
    const f = this.foundation();
    if (f && f.breedStatus === 'FOUNDATION_CANDIDATE') {
      result.push({ title: 'Parentage gap', detail: 'Breed purity has not been independently verified.', icon: 'warning', tone: 'warning' });
    }
    if (f && f.parentage === 'NOT_DOCUMENTED') {
      result.push({ title: 'Foundation flock', detail: 'AMS Peruvedai Farm · Parentage not documented', icon: 'pets', tone: 'vaccine' });
    }
    if (this.mortality() > 0) {
      result.push({ title: 'Mortality recorded', detail: `${this.mortality()} birds lost across batches`, icon: 'warning', tone: 'mortality' });
    }
    return result;
  });

  readonly donutStyle = computed(() => {
    const f = this.foundation();
    if (!f || f.total === 0) return 'conic-gradient(#4f8b68 0 100%)';
    const malePct = (f.males / f.total) * 100;
    const femalePct = (f.females / f.total) * 100;
    const candidatePct = Math.max(0, Math.min(100 - malePct - femalePct, 100));
    return `conic-gradient(#4f8b68 0 ${malePct}%, #e7b955 ${malePct}% ${malePct + femalePct}%, #86adbc ${malePct + femalePct}% ${malePct + femalePct + candidatePct}%, #e9b5aa ${malePct + femalePct + candidatePct}% 100%)`;
  });

  readonly salesProgress = computed(() => {
    const sales = this.dashboard()?.sales?.SALES_TODAY ?? 0;
    return Math.min(100, Math.max(0, (sales / 100000) * 100));
  });

  readonly feedProgress = computed(() => {
    const cost = this.dashboard()?.feed?.FEED_COST_TODAY ?? 0;
    return Math.min(100, Math.max(0, (cost / 50000) * 100));
  });

  readonly todayLabel = computed(() => {
    const now = new Date();
    return now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  });

  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  });

  ngOnInit(): void { this.refresh(); }

  refresh(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<DashboardData>('/reports/dashboard').subscribe({
      next: (response) => { this.dashboard.set(response.data); this.loadBreedingData(); },
      error: (error) => { this.error.set(error?.error?.message || 'Unable to load dashboard data.'); this.loading.set(false); }
    });
  }

  private loadBreedingData(): void {
    this.api.get<FoundationFlock>('/breeding/foundation').subscribe({
      next: (response) => { this.foundation.set(response.data); this.loading.set(false); },
      error: () => { this.loading.set(false); }
    });
    this.api.get<FamilyRow[]>('/breeding/families').subscribe({
      next: (response) => this.families.set(response.data ?? []),
      error: () => {}
    });
    this.api.get<BatchRow[]>('/batches').subscribe({
      next: (response) => this.batches.set(response.data ?? []),
      error: () => {}
    });
    this.api.get<IncubationRow[]>('/breeding/incubations').subscribe({
      next: (response) => this.incubations.set(response.data ?? []),
      error: () => {}
    });
  }
}
