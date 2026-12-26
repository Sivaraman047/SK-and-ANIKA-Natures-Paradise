import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/services/api.service';

interface User { USER_ID: number; USERNAME: string; DISPLAY_NAME: string; EMAIL?: string; MOBILE_NUMBER?: string; STATUS: string; ROLES?: string | null; }
interface Role { ROLE_ID: number; ROLE_CODE: string; ROLE_NAME: string; DESCRIPTION?: string | null; STATUS: string; }
interface UserForm { username: string; password: string; display_name: string; email: string; mobile_number: string; status: string; }
interface RoleForm { role_code: string; role_name: string; description: string; status: string; }
interface AssignmentForm { user_id: number | undefined; role_id: number | undefined; }

@Component({
  selector: 'app-administration',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="workspace">
      <header class="workspace-header">
        <div><p class="eyebrow">System administration</p><h1>User and role management</h1><p class="description">Manage user IDs, role IDs, and access assignments.</p></div>
        <button class="refresh" type="button" (click)="load()">↻ Refresh</button>
      </header>

      @if (error()) { <div class="error">{{ error() }}</div> }

      <div class="management-grid">
        <form class="create-form" (ngSubmit)="createUser()">
          <h2>Create user ID</h2>
          <div class="form-grid">
            <label>Username<input [(ngModel)]="userForm.username" name="username" required /></label>
            <label>Display name<input [(ngModel)]="userForm.display_name" name="display_name" required /></label>
            <label>Password<input [(ngModel)]="userForm.password" name="password" type="password" minlength="8" required /></label>
            <label>Email<input [(ngModel)]="userForm.email" name="email" type="email" /></label>
            <label>Mobile number<input [(ngModel)]="userForm.mobile_number" name="mobile_number" /></label>
            <label>Status<select [(ngModel)]="userForm.status" name="user_status"><option value="ACTIVE">ACTIVE</option><option value="INACTIVE">INACTIVE</option><option value="LOCKED">LOCKED</option></select></label>
          </div>
          <button class="submit" type="submit" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Create user' }}</button>
        </form>

        <form class="create-form" (ngSubmit)="createRole()">
          <h2>Create role ID</h2>
          <div class="form-grid">
            <label>Role code<input [(ngModel)]="roleForm.role_code" name="role_code" placeholder="FARM_VIEWER" required /></label>
            <label>Role name<input [(ngModel)]="roleForm.role_name" name="role_name" required /></label>
            <label>Description<input [(ngModel)]="roleForm.description" name="role_description" /></label>
            <label>Status<select [(ngModel)]="roleForm.status" name="role_status"><option value="ACTIVE">ACTIVE</option><option value="INACTIVE">INACTIVE</option></select></label>
          </div>
          <button class="submit" type="submit" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Create role' }}</button>
        </form>

        <form class="create-form assignment" (ngSubmit)="assignRole()">
          <h2>Assign role to user</h2>
          <div class="form-grid">
            <label>User ID<input [(ngModel)]="assignmentForm.user_id" name="assignment_user_id" type="number" min="1" required /></label>
            <label>Role ID<input [(ngModel)]="assignmentForm.role_id" name="assignment_role_id" type="number" min="1" required /></label>
          </div>
          <button class="submit" type="submit" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Assign role' }}</button>
        </form>
      </div>

      <div class="tables">
        <section class="table-section"><h2>User IDs</h2><div class="table-wrap"><table><thead><tr><th>User ID</th><th>Username</th><th>Display name</th><th>Email</th><th>Status</th><th>Roles</th></tr></thead><tbody>@for (user of users(); track user.USER_ID) {<tr><td>{{ user.USER_ID }}</td><td>{{ user.USERNAME }}</td><td>{{ user.DISPLAY_NAME }}</td><td>{{ user.EMAIL || '—' }}</td><td>{{ user.STATUS }}</td><td>{{ user.ROLES || '—' }}</td></tr>} @empty {<tr><td colspan="6">No users found.</td></tr>}</tbody></table></div></section>
        <section class="table-section"><h2>Role IDs</h2><div class="table-wrap"><table><thead><tr><th>Role ID</th><th>Role code</th><th>Role name</th><th>Description</th><th>Status</th></tr></thead><tbody>@for (role of roles(); track role.ROLE_ID) {<tr><td>{{ role.ROLE_ID }}</td><td>{{ role.ROLE_CODE }}</td><td>{{ role.ROLE_NAME }}</td><td>{{ role.DESCRIPTION || '—' }}</td><td>{{ role.STATUS }}</td></tr>} @empty {<tr><td colspan="5">No roles found.</td></tr>}</tbody></table></div></section>
      </div>
    </section>
  `,
  styles: [`
    :host{display:block}.workspace{background:#fff;border:1px solid #e8eee9;border-radius:20px;padding:28px;box-shadow:0 4px 16px #315f4208}.workspace-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:11px;font-weight:700;color:#799082;margin:0 0 7px}.workspace h1{font-size:30px;margin:0;color:#203a2a;letter-spacing:-.04em}.description{color:#819087;font-size:14px;margin:8px 0 0}.refresh,.submit{border:0;border-radius:10px;padding:10px 15px;font-weight:700}.refresh{background:#edf5ee;color:#376b4e}.submit{background:#376b4e;color:#fff;margin-top:18px}.submit:disabled{opacity:.6}.management-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.create-form{border:1px solid #e5ede7;background:#f8fbf8;border-radius:14px;padding:18px}.create-form h2,.table-section h2{font-size:16px;color:#355340;margin:0 0 15px}.assignment{grid-column:1/-1}.form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}label{font-size:11px;color:#6e8175;font-weight:700}input,select{display:block;width:100%;margin-top:6px;border:1px solid #dce8df;border-radius:8px;padding:10px;background:#fff;font:inherit;font-size:13px}.error{padding:12px 14px;margin-bottom:18px;color:#8e453d;background:#fff4f1;border:1px solid #f1d6d0;border-radius:10px}.tables{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:22px}.table-section{min-width:0}.table-wrap{overflow:auto;border:1px solid #e7eee8;border-radius:12px}table{border-collapse:collapse;width:100%;min-width:560px}th,td{text-align:left;padding:13px 15px;border-bottom:1px solid #edf1ee;font-size:12px}th{background:#f7faf7;color:#5a7464;text-transform:uppercase;font-size:10px;letter-spacing:.06em}td{color:#405b49}@media(max-width:900px){.management-grid,.tables{grid-template-columns:1fr}.assignment{grid-column:auto}}@media(max-width:700px){.workspace{padding:18px}.workspace h1{font-size:24px}.form-grid{grid-template-columns:1fr}}
  `]
})
export class AdministrationComponent {
  private readonly api = inject(ApiService);
  private readonly platformId = inject(PLATFORM_ID);
  readonly users = signal<User[]>([]);
  readonly roles = signal<Role[]>([]);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly userForm: UserForm = { username: '', password: '', display_name: '', email: '', mobile_number: '', status: 'ACTIVE' };
  readonly roleForm: RoleForm = { role_code: '', role_name: '', description: '', status: 'ACTIVE' };
  readonly assignmentForm: AssignmentForm = { user_id: undefined, role_id: undefined };

  constructor() { if (isPlatformBrowser(this.platformId)) this.load(); }

  load(): void {
    this.error.set('');
    this.api.get<User[]>('/auth/users').subscribe({ next: (response) => this.users.set(response.data ?? []), error: (error) => this.showError(error) });
    this.api.get<Role[]>('/auth/roles').subscribe({ next: (response) => this.roles.set(response.data ?? []), error: (error) => this.showError(error) });
  }

  createUser(): void {
    this.saving.set(true);
    this.api.post('/auth/users', this.userForm).subscribe({ next: () => { this.saving.set(false); this.clear(this.userForm, 'ACTIVE'); this.load(); }, error: (error) => this.finishWithError(error) });
  }

  createRole(): void {
    this.saving.set(true);
    this.api.post('/auth/roles', this.roleForm).subscribe({ next: () => { this.saving.set(false); this.clear(this.roleForm, 'ACTIVE'); this.load(); }, error: (error) => this.finishWithError(error) });
  }

  assignRole(): void {
    this.saving.set(true);
    const userId = Number(this.assignmentForm.user_id);
    const roleId = Number(this.assignmentForm.role_id);
    this.api.post(`/auth/users/${userId}/roles`, { role_id: roleId }).subscribe({ next: () => { this.saving.set(false); this.clear(this.assignmentForm); this.load(); }, error: (error) => this.finishWithError(error) });
  }

  private clear(form: object, status?: string): void { Object.keys(form).forEach((key) => delete (form as Record<string, unknown>)[key]); if (status) (form as { status: string }).status = status; }
  private finishWithError(error: { error?: { message?: string }; message?: string }): void { this.saving.set(false); this.showError(error); }
  private showError(error: { error?: { message?: string }; message?: string }): void { this.error.set(error?.error?.message || error?.message || 'Unable to complete the administration request.'); }
}
