import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ReportExportService } from '../../core/services/report-export.service';

interface ProfitabilityRow {
  BATCH_ID: number;
  BATCH_NUMBER: string;
  CURRENT_LIVE_QUANTITY: number;
  BIRDS_SOLD: number;
  TOTAL_REVENUE: number;
  TOTAL_EXPENSES: number;
  NET_PROFIT: number;
}

@Component({
  selector: 'app-profitability',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="workspace">
      <header class="workspace-header">
        <div><p class="eyebrow">Finance</p><h1>Batch profitability</h1><p class="description">Revenue, expenses and net profit by batch.</p></div>
        <div class="header-actions">
          <button class="refresh" type="button" (click)="load()">Refresh</button>
          <button class="export" type="button" (click)="exportCsv()" [disabled]="!rows().length">CSV</button>
          <button class="export" type="button" (click)="exportPdf()" [disabled]="!rows().length">PDF</button>
        </div>
      </header>

      @if (loading()) { <div class="state">Loading profitability data...</div> }
      @else if (error()) { <div class="state error">{{ error() }}</div> }
      @else if (!rows().length) { <div class="state">No batch profitability data available.</div> }
      @else {
        <section class="metric-grid">
          <article class="metric-card green"><div class="metric-top"><span>Total revenue</span><span class="metric-icon">₹</span></div><strong>{{ totalRevenue() | number:'1.2-2' }}</strong><small>across all batches</small></article>
          <article class="metric-card rose"><div class="metric-top"><span>Total expenses</span><span class="metric-icon">₹</span></div><strong>{{ totalExpenses() | number:'1.2-2' }}</strong><small>across all batches</small></article>
          <article class="metric-card blue"><div class="metric-top"><span>Net profit</span><span class="metric-icon">₹</span></div><strong>{{ netProfit() | number:'1.2-2' }}</strong><small>{{ profitableBatches() }} profitable</small></article>
          <article class="metric-card gold"><div class="metric-top"><span>Margin</span><span class="metric-icon">%</span></div><strong>{{ margin() }}%</strong><small>overall</small></article>
        </section>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Batch</th><th>Live birds</th><th>Sold</th><th>Revenue</th><th>Expenses</th><th>Net profit</th><th>Status</th></tr></thead>
            <tbody>
              @for (row of rows(); track row.BATCH_ID) {
                <tr>
                  <td><strong>{{ row.BATCH_NUMBER }}</strong></td>
                  <td>{{ row.CURRENT_LIVE_QUANTITY }}</td>
                  <td>{{ row.BIRDS_SOLD }}</td>
                  <td>{{ row.TOTAL_REVENUE | number:'1.2-2' }}</td>
                  <td>{{ row.TOTAL_EXPENSES | number:'1.2-2' }}</td>
                  <td><span class="profit" [class.negative]="row.NET_PROFIT < 0">{{ row.NET_PROFIT | number:'1.2-2' }}</span></td>
                  <td><span class="badge" [class.loss]="row.NET_PROFIT < 0">{{ row.NET_PROFIT >= 0 ? 'PROFITABLE' : 'LOSS' }}</span></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: [`
    :host{display:block}.workspace{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.workspace-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.workspace h1{font-size:30px;margin:0;color:#203a2a}.description{color:#819087;font-size:14px;margin:8px 0 0}.header-actions{display:flex;gap:8px}.refresh,.export{border:0;border-radius:10px;padding:11px 15px;font-weight:700;cursor:pointer}.refresh{background:#edf5ee;color:#376b4e}.export{background:#376b4e;color:#fff}.export:disabled{opacity:.5;cursor:not-allowed}.metric-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px}.metric-card{background:#fff;border:1px solid #e8eee9;border-radius:16px;padding:18px;box-shadow:0 4px 16px #315f4210}.metric-top{display:flex;justify-content:space-between;align-items:center;color:#7b8b81;font-size:12px;font-weight:600}.metric-icon{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-weight:800}.metric-card strong{display:block;color:#244132;font-size:24px;margin:14px 0 3px;letter-spacing:-.05em}.metric-card small{color:#8a9990;font-size:11px}.metric-card.green .metric-icon{background:#e2f2e5;color:#458761}.metric-card.rose .metric-icon{background:#f8e7e4;color:#b86c61}.metric-card.blue .metric-icon{background:#e2f0f5;color:#538aa0}.metric-card.gold .metric-icon{background:#fff4d6;color:#b38a2d}.table-wrap{overflow:auto;border:1px solid #e7eee8;border-radius:12px}table{width:100%;border-collapse:collapse;min-width:700px}th,td{text-align:left;padding:13px 14px;border-bottom:1px solid #edf2ee;font-size:12px;color:#456052}th{background:#f5f9f6;color:#6e8175;font-size:11px;text-transform:uppercase;letter-spacing:.06em}tr:last-child td{border-bottom:0}.profit{font-weight:800;color:#4f8b68}.profit.negative{color:#b86c61}.badge{display:inline-block;border-radius:999px;padding:4px 8px;background:#e4f2e7;color:#4f8b68;font-size:10px;font-weight:700}.badge.loss{background:#f8e7e4;color:#b86c61}.state{padding:30px;text-align:center;color:#819087}.state.error{color:#a54f48}@media(max-width:900px){.metric-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:700px){.workspace{padding:18px}.workspace-header{display:block}.header-actions{margin-top:16px}.metric-grid{grid-template-columns:1fr 1fr;gap:10px}.metric-card{padding:14px}.metric-card strong{font-size:20px}}
  `]
})
export class ProfitabilityComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly reportExport = inject(ReportExportService);
  readonly rows = signal<ProfitabilityRow[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  readonly totalRevenue = computed(() => this.rows().reduce((sum, row) => sum + (row.TOTAL_REVENUE ?? 0), 0));
  readonly totalExpenses = computed(() => this.rows().reduce((sum, row) => sum + (row.TOTAL_EXPENSES ?? 0), 0));
  readonly netProfit = computed(() => this.totalRevenue() - this.totalExpenses());
  readonly profitableBatches = computed(() => this.rows().filter((row) => row.NET_PROFIT >= 0).length);
  readonly margin = computed(() => {
    const revenue = this.totalRevenue();
    if (!revenue) return '0';
    return ((this.netProfit() / revenue) * 100).toFixed(1);
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.get<ProfitabilityRow[]>('/reports/profitability').subscribe({
      next: (response) => { this.rows.set(response.data ?? []); this.loading.set(false); },
      error: (error) => { this.loading.set(false); this.rows.set([]); this.error.set(error?.error?.message || 'Unable to load profitability data.'); }
    });
  }

  exportCsv(): void {
    const columns = ['BATCH_NUMBER', 'CURRENT_LIVE_QUANTITY', 'BIRDS_SOLD', 'TOTAL_REVENUE', 'TOTAL_EXPENSES', 'NET_PROFIT'];
    this.reportExport.exportCsv('Batch Profitability', columns, this.rows() as unknown as Record<string, unknown>[]);
  }

  async exportPdf(): Promise<void> {
    const columns = ['BATCH_NUMBER', 'CURRENT_LIVE_QUANTITY', 'BIRDS_SOLD', 'TOTAL_REVENUE', 'TOTAL_EXPENSES', 'NET_PROFIT'];
    await this.reportExport.exportPdf('Batch Profitability', columns, this.rows() as unknown as Record<string, unknown>[]);
  }
}
