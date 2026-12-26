import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';
import { BreedingFamilyFormComponent } from './breeding-family-form.component';

@Component({
  selector: 'app-breeding-families',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingFamilyFormComponent],
  template: `
    <section class="page-heading"><h1>Breeding families</h1><p class="subtitle">Create and manage controlled family allocations.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Families</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'New Family'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-family-form (saved)="onSaved($event)"></app-breeding-family-form>
      </div>
      <ul>
        <li *ngFor="let f of families" style="display:flex;justify-content:space-between;align-items:center">
          <span>{{f.FAMILY_ID ?? f.family_id}} — {{f.FAMILY_NAME ?? f.family_name}} — {{f.STATUS ?? f.status}}</span>
          <span style="display:flex;gap:8px">
            <button mat-stroked-button color="primary" (click)="editFamily(f)">Edit</button>
            <button mat-stroked-button color="warn" (click)="deleteFamily(f)">Delete</button>
          </span>
        </li>
      </ul>
    </section>
  `
})
export class BreedingFamiliesComponent implements OnInit {
  private api = inject(BreedingApiService);
  families: any[] = [];
  showForm = false;
  editingFamily: any = null;

  ngOnInit(): void {
    this.api.listFamilies().subscribe((res: any) => this.families = res.data ?? res);
  }

  onSaved(_: any) {
    this.showForm = false;
    this.editingFamily = null;
    this.api.listFamilies().subscribe((res: any) => this.families = res.data ?? res);
  }

  editFamily(f: any) {
    const id = f.FAMILY_ID ?? f.family_id ?? f.id;
    this.editingFamily = { ...f, id };
    this.showForm = true;
  }

  deleteFamily(f: any) {
    const id = f.FAMILY_ID ?? f.family_id ?? f.id;
    if (!confirm('Delete this family?')) return;
    this.api.deleteFamily(id).subscribe(() => this.api.listFamilies().subscribe((res:any)=> this.families = res.data ?? res));
  }
}
