import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';
interface NavChild { label: string; route: string; }
interface NavItem { label: string; icon: string; route?: string; children?: NavChild[]; }
@Component({ selector: 'app-root', imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './app.html', styleUrl: './app.scss' })
export class App {
  protected readonly sidebarOpen = signal(true);
  protected readonly authService = inject(AuthService);
  protected readonly router = inject(Router);
  protected readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'grid_view', route: '/' },
    { label: 'Peruvedai breeding', icon: 'agriculture', children: [
      { label: 'Foundation flock', route: '/breeding/foundation' },
      { label: 'Bird master', route: '/breeding/birds' },
      { label: 'Breeding families', route: '/breeding/families' },
      { label: 'Breeder scoring', route: '/breeding/scoring' },
      { label: 'Hatchery', route: '/breeding/hatchery' }
    ] },
    { label: 'Farm management', icon: 'home_work', children: [{ label: 'Farm', route: '/farm' }, { label: 'Sheds', route: '/sheds' }, { label: 'Breeds', route: '/breeds' }] },
    { label: 'Chicken management', icon: 'pets', children: [{ label: 'Batches', route: '/batches' }, { label: 'Inventory', route: '/inventory' }, { label: 'Daily activity', route: '/daily-activity' }, { label: 'Mortality tracking', route: '/mortality' }] },
    { label: 'Feed management', icon: 'restaurant', children: [{ label: 'Feed master', route: '/feed' }, { label: 'Stock', route: '/feed-stock' }, { label: 'Consumption', route: '/feed-consumption' }] },
    { label: 'Health management', icon: 'health_and_safety', children: [{ label: 'Vaccination', route: '/vaccination' }, { label: 'Medicines', route: '/medicines' }, { label: 'Treatments', route: '/treatments' }] },
    { label: 'Production', icon: 'egg', children: [{ label: 'Egg production', route: '/egg-production' }, { label: 'Weight & growth', route: '/weight-growth' }] },
    { label: 'Sales & finance', icon: 'payments', children: [{ label: 'Customers', route: '/customers' }, { label: 'Chicks sales', route: '/chicken-sales' }, { label: 'Egg sales', route: '/egg-sales' }, { label: 'Sales history', route: '/sales-history' }, { label: 'Expenses', route: '/expenses' }] },
    { label: 'Reports', icon: 'assessment', children: [{ label: 'Reports home', route: '/reports' }, { label: 'Available stocks', route: '/reports/available-stocks' }, { label: 'Feed consumption', route: '/reports/feed-consumption' }, { label: 'Vaccination', route: '/reports/vaccination' }, { label: 'Medicines', route: '/reports/medicines' }, { label: 'Treatments', route: '/reports/treatments' }, { label: 'Egg production', route: '/reports/egg-production' }, { label: 'Weight & growth', route: '/reports/weight-growth' }, { label: 'Customers', route: '/reports/customers' }, { label: 'Chicken sales', route: '/reports/chicken-sales' }, { label: 'Expenses', route: '/reports/expenses' }, { label: 'Profitability', route: '/reports/profitability' }] }
  ];
  protected readonly showShell = computed(() => this.authService.isAuthenticated());
  protected readonly currentUser = computed(() => this.authService.currentUserProfile());

  getInitials(): string {
    const displayName = this.currentUser()?.displayName?.trim() ?? '';
    if (!displayName) return 'US';

    const initials = displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');

    return initials || 'US';
  }

  toggleSidebar(): void { this.sidebarOpen.update((open) => !open); }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
