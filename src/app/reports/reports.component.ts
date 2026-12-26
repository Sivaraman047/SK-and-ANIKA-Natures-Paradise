import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface ReportLink { title: string; description: string; icon: string; route: string; }

@Component({
  selector: 'app-reports',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="reports-page">
      <header class="reports-header"><div><p class="eyebrow">NKFMS REPORTS</p><h1>Farm reports</h1><p>Review operational, health, production, sales, and expense records.</p></div></header>
      <div class="report-grid">
        @for (report of reports; track report.route) {
          <a class="report-card" [routerLink]="report.route"><span class="icon">{{ report.icon }}</span><span><strong>{{ report.title }}</strong><small>{{ report.description }}</small></span><span class="arrow">→</span></a>
        }
      </div>
    </section>
  `,
  styles: [`:host{display:block}.reports-page{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.reports-header{margin-bottom:26px}.eyebrow{color:#789181;font-size:11px;font-weight:700;letter-spacing:.13em;margin:0 0 8px}.reports-header h1{color:#203a2a;font-size:30px;letter-spacing:-.04em;margin:0}.reports-header p:not(.eyebrow){color:#819087;font-size:14px;margin:8px 0 0}.report-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.report-card{align-items:center;border:1px solid #e4ece6;border-radius:14px;color:#294834;display:flex;gap:14px;padding:18px;text-decoration:none;transition:background .18s,border-color .18s,transform .18s}.report-card:hover{background:#f5faf6;border-color:#bdd4c2;transform:translateY(-2px)}.icon{align-items:center;background:#edf5ee;border-radius:10px;color:#376b4e;display:flex;font-size:12px;font-weight:800;height:38px;justify-content:center;width:38px}.report-card strong{display:block;font-size:14px}.report-card small{color:#819087;display:block;font-size:12px;margin-top:4px}.arrow{color:#71917b;font-size:20px;margin-left:auto}@media(max-width:700px){.reports-page{padding:18px}.reports-header h1{font-size:24px}.report-grid{grid-template-columns:1fr}}`]
})
export class ReportsComponent {
  readonly reports: ReportLink[] = [
    { title: 'Available Stocks', description: 'Feed stock balances and minimum levels', icon: 'ST', route: '/reports/available-stocks' },
    { title: 'Feed Consumption', description: 'Feed usage by batch and date', icon: 'FC', route: '/reports/feed-consumption' },
    { title: 'Vaccination', description: 'Schedules and vaccination status', icon: 'VA', route: '/reports/vaccination' },
    { title: 'Medicines', description: 'Medicine master and availability', icon: 'ME', route: '/reports/medicines' },
    { title: 'Treatments', description: 'Treatment records and costs', icon: 'TR', route: '/reports/treatments' },
    { title: 'Egg Production', description: 'Egg collection and sales records', icon: 'EP', route: '/reports/egg-production' },
    { title: 'Weight & Growth', description: 'Sample weights and growth tracking', icon: 'WG', route: '/reports/weight-growth' },
    { title: 'Customers', description: 'Customer master and contact records', icon: 'CU', route: '/reports/customers' },
    { title: 'Chicken Sales', description: 'Sales invoices and batch details', icon: 'CS', route: '/reports/chicken-sales' },
    { title: 'Expenses', description: 'Farm expenses and payment records', icon: 'EX', route: '/reports/expenses' },
    { title: 'Profitability', description: 'Batch-wise revenue, expenses and net profit', icon: 'PR', route: '/reports/profitability' }
  ];
}
