import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';
import { BreedingIncubationFormComponent } from './breeding-incubation-form.component';

@Component({
  selector: 'app-breeding-incubation',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingIncubationFormComponent],
  template: `
    <section class="page-heading"><h1>Incubation batches</h1><p class="subtitle">Monitor incubation batches and hatch dates.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Batches</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'New Batch'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-incubation-form [batch]="editingBatch" (saved)="onSaved($event)"></app-breeding-incubation-form>
      </div>
      <ul>
        <li *ngFor="let b of batches" style="display:flex;justify-content:space-between;align-items:center">
          <span>{{b.BATCH_ID ?? b.batch_id}} — Eggs set: {{b.EGGS_SET ?? b.eggs_set}} — Expected hatch: {{b.EXPECTED_HATCH_DATE ?? b.expected_hatch_date}}</span>
          <span style="display:flex;gap:8px">
            <button mat-stroked-button color="primary" (click)="editBatch(b)">Edit</button>
            <button mat-stroked-button color="warn" (click)="deleteBatch(b)">Delete</button>
          </span>
        </li>
      </ul>
    </section>
  `
})
export class BreedingIncubationComponent implements OnInit {
  private api = inject(BreedingApiService);
  batches: any[] = [];
  showForm = false;
  editingBatch: any = null;
  ngOnInit(): void { this.api.listIncubations().subscribe((res:any)=> this.batches = res.data ?? res); }
  onSaved(_: any) { this.showForm = false; this.api.listIncubations().subscribe((res:any)=> this.batches = res.data ?? res); }
  deleteBatch(b: any) { const id = b.BATCH_ID ?? b.batch_id ?? b.id; if (!confirm('Delete this incubation batch?')) return; this.api.deleteIncubation(id).subscribe(()=> this.api.listIncubations().subscribe((res:any)=> this.batches = res.data ?? res)); }
  editBatch(b: any) { const id = b.BATCH_ID ?? b.batch_id ?? b.id; this.editingBatch = { ...b, id }; this.showForm = true; }
}
