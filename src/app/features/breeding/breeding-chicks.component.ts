import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { BreedingApiService } from './breeding-api.service';
import { MatButtonModule } from '@angular/material/button';
import { BreedingChickFormComponent } from './breeding-chick-form.component';

@Component({
  selector: 'app-breeding-chicks',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingChickFormComponent],
  template: `
    <section class="page-heading"><h1>Chicks</h1><p class="subtitle">Hatched chicks and availability.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Chicks</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'New Chick'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-chick-form [chick]="editingChick" (saved)="onSaved($event)"></app-breeding-chick-form>
      </div>
      <table>
        <thead><tr><th>Chick ID</th><th>Family</th><th>Hatch Date</th><th>Status</th></tr></thead>
        <tbody>
          <tr *ngFor="let c of chicks">
            <td>{{c.CHICK_ID ?? c.chick_id}}</td>
            <td>{{c.FAMILY_ID ?? c.family_id}}</td>
            <td>{{c.HATCH_DATE ?? c.hatch_date}}</td>
            <td>{{c.STATUS ?? c.status}}</td>
            <td style="display:flex;gap:8px;justify-content:flex-end">
              <button mat-stroked-button color="primary" (click)="editChick(c)">Edit</button>
              <button mat-stroked-button color="warn" (click)="deleteChick(c)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  `
})
export class BreedingChicksComponent implements OnInit {
  private api = inject(BreedingApiService);
  chicks: any[] = [];
  showForm = false;
  editingChick: any = null;
  ngOnInit(): void { this.api.listChicks().subscribe((res:any)=> this.chicks = res.data ?? res); }
  onSaved(_: any) { this.showForm = false; this.editingChick = null; this.api.listChicks().subscribe((res:any)=> this.chicks = res.data ?? res); }
  deleteChick(c: any) { const id = c.CHICK_ID ?? c.chick_id ?? c.id; if (!confirm('Delete this chick?')) return; this.api.deleteChick(id).subscribe(()=> this.api.listChicks().subscribe((res:any)=> this.chicks = res.data ?? res)); }
  editChick(c: any) { const id = c.CHICK_ID ?? c.chick_id ?? c.id; this.editingChick = { ...c, id }; this.showForm = true; }
}
