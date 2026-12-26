import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ReportExportService } from '../../core/services/report-export.service';

type Customer = { CUSTOMER_ID: number; CUSTOMER_NAME: string; MOBILE_NUMBER: string; EMAIL?: string; ADDRESS?: string };
type EggSale = { sale_date: string; mobile_number: string; quantity: number; rate_per_egg: number; payment_mode: 'CASH' | 'UPI' | 'BANK' | 'CREDIT'; payment_status: 'PAID' | 'PARTIAL' | 'PENDING'; remarks?: string };
type Farm = { FARM_NAME: string; ADDRESS?: string; VILLAGE?: string; TALUK?: string; DISTRICT?: string; STATE?: string; PIN_CODE?: string };

@Component({
  selector: 'app-egg-sales',
  imports: [FormsModule, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="workspace">
      <header class="workspace-header"><div><p class="eyebrow">Sales & finance</p><h1>Egg sales</h1><p class="description">Find a customer by mobile number and complete an egg sale.</p></div></header>
      <form class="sale-form" (ngSubmit)="completeSale()">
        <div class="lookup-row"><label>Customer mobile number<input [(ngModel)]="sale.mobile_number" name="mobileNumber" type="tel" inputmode="tel" placeholder="Enter mobile number" required /></label><button class="lookup" type="button" (click)="findCustomer()" [disabled]="lookingUp()">{{ lookingUp() ? 'Searching...' : 'Find customer' }}</button></div>
        @if (customer(); as foundCustomer) { <div class="customer-result"><strong>{{ foundCustomer.CUSTOMER_NAME }}</strong><span>{{ foundCustomer.MOBILE_NUMBER }}</span><span>{{ foundCustomer.EMAIL || 'No email' }}</span><span>{{ foundCustomer.ADDRESS || 'No address' }}</span></div> }
        @if (message()) { <div class="message" [class.error]="hasError()">{{ message() }}</div> }
        <div class="form-grid"><label>Sale date<input [(ngModel)]="sale.sale_date" name="sale_date" type="date" required /></label><label>Egg quantity<input [(ngModel)]="sale.quantity" name="quantity" type="number" min="1" required /></label><label>Rate per egg<input [(ngModel)]="sale.rate_per_egg" name="rate_per_egg" type="number" min="0" step="0.01" required /></label><label>Payment mode<select [(ngModel)]="sale.payment_mode" name="payment_mode"><option value="CASH">Cash</option><option value="UPI">UPI</option><option value="BANK">Bank</option><option value="CREDIT">Credit</option></select></label><label>Payment status<select [(ngModel)]="sale.payment_status" name="payment_status"><option value="PAID">Paid</option><option value="PARTIAL">Partial</option><option value="PENDING">Pending</option></select></label><label>Remarks<input [(ngModel)]="sale.remarks" name="remarks" type="text" /></label></div>
        <div class="total"><span>Total amount</span><strong>{{ totalAmount() | number:'1.2-2' }}</strong></div>
        <button class="submit" type="submit" [disabled]="saving() || !customer()">{{ saving() ? 'Completing sale...' : 'Complete egg sale' }}</button>
      </form>
      @if (receipt(); as completedSale) { <div class="receipt"><h2>Egg Sale Bill</h2><span>Invoice {{ completedSale.invoiceNumber }}</span><span>Date {{ sale.sale_date }}</span><span>Customer {{ customer()?.CUSTOMER_NAME }}</span><span>Mobile {{ customer()?.MOBILE_NUMBER }}</span><span>{{ sale.quantity }} eggs x {{ sale.rate_per_egg | number:'1.2-2' }}</span><strong>Total {{ completedSale.totalAmount | number:'1.2-2' }}</strong><button class="print" type="button" (click)="printBill()">Print bill</button><button class="print" type="button" (click)="downloadPdf()">Download PDF</button></div> }
    </section>
  `,
  styles: [`:host{display:block}.workspace{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.workspace-header{margin-bottom:24px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.workspace h1{font-size:30px;margin:0;color:#203a2a}.description{color:#819087;font-size:14px;margin:8px 0 0}.sale-form{border:1px solid #e5ede7;background:#f8fbf8;border-radius:14px;padding:20px}.lookup-row{display:flex;align-items:end;gap:12px}.lookup-row label{flex:1}.form-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:18px}label{font-size:11px;color:#6e8175;font-weight:700}input,select{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid #dce8df;border-radius:8px;padding:10px;background:#fff;font:inherit;font-size:13px}.lookup,.submit,.print{border:0;border-radius:10px;padding:11px 15px;font-weight:700;cursor:pointer}.lookup{background:#edf5ee;color:#376b4e}.submit{background:#376b4e;color:#fff;margin-top:18px}.print{background:#376b4e;color:#fff}.lookup:disabled,.submit:disabled{opacity:.6;cursor:not-allowed}.customer-result,.receipt{display:flex;gap:18px;flex-wrap:wrap;margin-top:16px;padding:14px;border-radius:10px;background:#eaf5ec;color:#376b4e;font-size:13px}.customer-result strong,.receipt strong{color:#203a2a}.receipt h2{width:100%;margin:0;color:#203a2a}.message{margin-top:14px;color:#376b4e;font-size:13px}.message.error{color:#a54f48}.total{display:flex;justify-content:space-between;align-items:center;margin-top:20px;padding-top:16px;border-top:1px solid #dce8df;color:#6e8175}.total strong{font-size:24px;color:#203a2a}.receipt{margin-top:20px;background:#eff8f0}@media(max-width:700px){.lookup-row{display:block}.lookup{margin-top:12px}.form-grid{grid-template-columns:1fr}}@media print{.workspace> :not(.receipt){display:none}.receipt{display:flex!important;border:0;background:#fff;color:#000;box-shadow:none;margin:0;padding:0}.receipt h2,.receipt strong{color:#000}.print{display:none}}`]
})
export class EggSalesComponent {
  private readonly api = inject(ApiService);
  private readonly reportExport = inject(ReportExportService);
  readonly lookingUp = signal(false);
  readonly saving = signal(false);
  readonly customer = signal<Customer | null>(null);
  readonly message = signal('');
  readonly hasError = signal(false);
  readonly receipt = signal<{ invoiceNumber: string; totalAmount: number } | null>(null);
  readonly farm = signal<Farm | null>(null);
  sale: EggSale = { sale_date: new Date().toISOString().slice(0, 10), mobile_number: '', quantity: 1, rate_per_egg: 0, payment_mode: 'CASH', payment_status: 'PAID' };

  constructor() { this.api.get<Farm[]>('/farms').subscribe({ next: (response) => this.farm.set(response.data?.[0] ?? null) }); }
  totalAmount(): number { return Number(this.sale.quantity || 0) * Number(this.sale.rate_per_egg || 0); }
  findCustomer(): void {
    const mobile = this.sale.mobile_number.trim();
    if (!mobile) return;
    this.lookingUp.set(true); this.message.set(''); this.customer.set(null);
    this.api.get<Customer[]>('/customers').subscribe({ next: (response) => { const found = (response.data ?? []).find((item) => item.MOBILE_NUMBER?.trim() === mobile); this.customer.set(found ?? null); this.lookingUp.set(false); if (!found) { this.hasError.set(true); this.message.set('No active customer found for this mobile number.'); } }, error: () => { this.lookingUp.set(false); this.hasError.set(true); this.message.set('Customer lookup failed.'); } });
  }
  completeSale(): void {
    if (!this.customer()) return;
    this.saving.set(true); this.message.set(''); this.receipt.set(null);
    this.api.post<EggSale, { eggSaleId: number; invoiceNumber: string; totalAmount: number }>('/egg-sales', { ...this.sale, mobile_number: this.sale.mobile_number.trim() }).subscribe({ next: (response) => { this.saving.set(false); this.receipt.set(response.data); this.hasError.set(false); this.message.set(''); }, error: (error) => { this.saving.set(false); this.hasError.set(true); this.message.set(error?.error?.message || 'Unable to complete the egg sale.'); } });
  }
  printBill(): void { const customer = this.customer(); const farm = this.farm(); const receipt = this.receipt(); if (!customer || !farm || !receipt) return; this.reportExport.printInvoice({ type: 'Egg Sale', invoiceNumber: receipt.invoiceNumber, saleDate: this.sale.sale_date, farm: { name: farm.FARM_NAME, address: [farm.ADDRESS, farm.VILLAGE, farm.TALUK, farm.DISTRICT, farm.STATE, farm.PIN_CODE].filter(Boolean).join(', ') }, customer: { name: customer.CUSTOMER_NAME, address: customer.ADDRESS ?? '', mobile: customer.MOBILE_NUMBER }, details: [{ item: 'Eggs', quantity: String(this.sale.quantity), rate: this.sale.rate_per_egg.toFixed(2), amount: receipt.totalAmount.toFixed(2) }], totalAmount: receipt.totalAmount, paymentMode: this.sale.payment_mode, paymentStatus: this.sale.payment_status }); }
  async downloadPdf(): Promise<void> { const customer = this.customer(); const farm = this.farm(); const receipt = this.receipt(); if (!customer || !farm || !receipt) return; await this.reportExport.exportInvoicePdf({ type: 'Egg Sale', invoiceNumber: receipt.invoiceNumber, saleDate: this.sale.sale_date, farm: { name: farm.FARM_NAME, address: [farm.ADDRESS, farm.VILLAGE, farm.TALUK, farm.DISTRICT, farm.STATE, farm.PIN_CODE].filter(Boolean).join(', ') }, customer: { name: customer.CUSTOMER_NAME, address: customer.ADDRESS ?? '', mobile: customer.MOBILE_NUMBER }, details: [{ item: 'Eggs', quantity: String(this.sale.quantity), rate: this.sale.rate_per_egg.toFixed(2), amount: receipt.totalAmount.toFixed(2) }], totalAmount: receipt.totalAmount, paymentMode: this.sale.payment_mode, paymentStatus: this.sale.payment_status }); }
}
