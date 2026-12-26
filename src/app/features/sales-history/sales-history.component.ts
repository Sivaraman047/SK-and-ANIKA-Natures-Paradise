import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

type HistoryRow = { CUSTOMER_NAME: string; MOBILE_NUMBER: string; INVOICE_NUMBER: string; SALE_DATE: string; SALE_TYPE: 'CHICKS' | 'EGGS'; QUANTITY: number; RATE: number; TOTAL_AMOUNT: number; PAYMENT_MODE: string; PAYMENT_STATUS: string; BATCH_NUMBER?: string };

@Component({
  selector: 'app-sales-history',
  imports: [FormsModule, DecimalPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="workspace">
      <header class="workspace-header"><div><p class="eyebrow">Sales & finance</p><h1>Sales history</h1><p class="description">View customer-wise chicks and egg sales in one place.</p></div><button class="refresh" type="button" (click)="load()">Refresh</button></header>
      <form class="filter" (ngSubmit)="load()"><label>Customer mobile number<input [(ngModel)]="mobileNumber" name="mobileNumber" type="tel" inputmode="tel" placeholder="Leave blank for all customers" /></label><button class="search" type="submit">Search history</button></form>
      @if (customerName()) { <div class="customer"><strong>{{ customerName() }}</strong><span>{{ mobileNumber }}</span><span>{{ rows().length }} sale(s)</span></div> }
      @if (loading()) { <div class="state">Loading sales history...</div> } @else if (error()) { <div class="state error">{{ error() }}</div> } @else if (!rows().length) { <div class="state">No sales found for this customer.</div> } @else { <div class="table-wrap"><table><thead><tr><th>Date</th><th>Invoice</th><th>Customer</th><th>Type</th><th>Details</th><th>Rate</th><th>Total</th><th>Payment</th></tr></thead><tbody>@for (row of rows(); track row.INVOICE_NUMBER) { <tr><td>{{ row.SALE_DATE | date:'dd MMM yyyy' }}</td><td>{{ row.INVOICE_NUMBER }}</td><td>{{ row.CUSTOMER_NAME }}<small>{{ row.MOBILE_NUMBER }}</small></td><td><span class="badge" [class.eggs]="row.SALE_TYPE === 'EGGS'">{{ row.SALE_TYPE }}</span></td><td>{{ row.SALE_TYPE === 'CHICKS' ? row.QUANTITY + ' birds' : row.QUANTITY + ' eggs' }}<small>{{ row.BATCH_NUMBER || 'Customer sale' }}</small></td><td>{{ row.RATE | number:'1.2-2' }}</td><td><strong>{{ row.TOTAL_AMOUNT | number:'1.2-2' }}</strong></td><td>{{ row.PAYMENT_MODE }}<small>{{ row.PAYMENT_STATUS }}</small></td></tr> }</tbody></table></div>}
    </section>
  `,
  styles: [`:host{display:block}.workspace{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.workspace-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.workspace h1{font-size:30px;margin:0;color:#203a2a}.description{color:#819087;font-size:14px;margin:8px 0 0}.refresh,.search{border:0;border-radius:10px;padding:11px 15px;font-weight:700;cursor:pointer}.refresh{background:#edf5ee;color:#376b4e}.search{background:#376b4e;color:#fff}.filter{display:flex;align-items:end;gap:12px;border:1px solid #e5ede7;background:#f8fbf8;border-radius:14px;padding:18px;margin-bottom:18px}.filter label{flex:1;font-size:11px;color:#6e8175;font-weight:700}.filter input{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #dce8df;border-radius:8px;padding:10px;background:#fff;font:inherit;font-size:13px}.customer{display:flex;gap:20px;align-items:center;margin-bottom:18px;padding:14px;border-radius:10px;background:#eaf5ec;color:#376b4e}.customer strong{color:#203a2a}.table-wrap{overflow:auto;border:1px solid #e7eee8;border-radius:12px}table{width:100%;border-collapse:collapse;min-width:800px}th,td{text-align:left;padding:13px 14px;border-bottom:1px solid #edf2ee;font-size:12px;color:#456052}th{background:#f5f9f6;color:#6e8175;font-size:11px;text-transform:uppercase;letter-spacing:.06em}tr:last-child td{border-bottom:0}small{display:block;color:#8a9a91;font-size:10px;margin-top:4px}.badge{display:inline-block;border-radius:999px;padding:4px 8px;background:#e8f2eb;color:#376b4e;font-size:10px;font-weight:700}.badge.eggs{background:#fff4d9;color:#8a681e}.state{padding:30px;text-align:center;color:#819087}.state.error{color:#a54f48}@media(max-width:700px){.filter{display:block}.search{margin-top:12px}.customer{align-items:flex-start;flex-direction:column;gap:5px}}`]
})
export class SalesHistoryComponent {
  private readonly api = inject(ApiService);
  readonly rows = signal<HistoryRow[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly customerName = signal('');
  mobileNumber = '';

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set('');
    const mobile = this.mobileNumber.trim();
    this.api.get<HistoryRow[]>(mobile ? `/sales-history?mobile_number=${encodeURIComponent(mobile)}` : '/sales-history').subscribe({ next: (response) => { const records = response.data ?? []; this.rows.set(records); this.customerName.set(records[0]?.CUSTOMER_NAME ?? ''); this.loading.set(false); }, error: (error) => { this.loading.set(false); this.rows.set([]); this.error.set(error?.error?.message || 'Unable to load sales history.'); } });
  }
}
