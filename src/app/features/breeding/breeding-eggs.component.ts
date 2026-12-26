import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';
import { BreedingEggFormComponent } from './breeding-egg-form.component';

@Component({
  selector: 'app-breeding-eggs',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingEggFormComponent],
  template: `
    <section class="page-heading"><h1>Hatchery eggs</h1><p class="subtitle">Collected eggs and selection status.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Eggs</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'New Egg'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-egg-form (saved)="onSaved($event)"></app-breeding-egg-form>
      </div>
      <table>
        <thead><tr><th>Egg ID</th><th>Family</th><th>Collection Date</th><th>Status</th></tr></thead>
        <tbody>
          <tr *ngFor="let e of eggs">
            <td>{{e.EGG_ID ?? e.egg_id}}</td>
            <td>{{e.FAMILY_ID ?? e.family_id}}</td>
            <td>{{e.COLLECTION_DATE ?? e.collection_date}}</td>
            <td>{{e.STATUS ?? e.status}}</td>
          </tr>
        </tbody>
      </table>
    </section>
  `
})
export class BreedingEggsComponent implements OnInit {
  private api = inject(BreedingApiService);
  eggs: any[] = [];
  showForm = false;
  ngOnInit(): void { this.api.listEggs().subscribe((res:any)=> this.eggs = res.data ?? res); }
  onSaved(_: any) { this.showForm = false; this.api.listEggs().subscribe((res:any)=> this.eggs = res.data ?? res); }
}
