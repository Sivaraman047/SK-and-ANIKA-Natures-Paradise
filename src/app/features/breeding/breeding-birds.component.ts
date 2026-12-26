import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';
import { BreedingBirdFormComponent } from './breeding-bird-form.component';

@Component({
  selector: 'app-breeding-birds',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingBirdFormComponent],
  template: `
    <section class="page-heading"><h1>Bird master</h1><p class="subtitle">Manage individual bird records and pedigree.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Records</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'New Bird'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-bird-form (saved)="onSaved($event)"></app-breeding-bird-form>
      </div>
      <table>
        <thead><tr><th>Bird ID</th><th>Breed</th><th>Sex</th><th>Status</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let b of birds">
            <td>{{b.BIRD_ID ?? b.bird_id}}</td>
            <td>{{b.BREED ?? b.breed}}</td>
            <td>{{b.SEX ?? b.sex}}</td>
            <td>{{b.CURRENT_STATUS ?? b.current_status}}</td>
            <td style="display:flex;gap:8px;justify-content:flex-end">
              <button mat-stroked-button color="primary" (click)="editBird(b)">Edit</button>
              <button mat-stroked-button color="warn" (click)="deleteBird(b)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  `
})
export class BreedingBirdsComponent implements OnInit {
  private api = inject(BreedingApiService);
  birds: any[] = [];
  showForm = false;
  editingBird: any = null;

  ngOnInit(): void {
    this.api.listBirds().subscribe((res: any) => this.birds = res.data ?? res);
  }

  onSaved(_: any) {
    this.showForm = false;
    this.editingBird = null;
    this.api.listBirds().subscribe((res: any) => this.birds = res.data ?? res);
  }

  editBird(b: any) {
    const id = b.BIRD_ID ?? b.bird_id ?? b.id;
    this.editingBird = { ...b, id };
    this.showForm = true;
  }

  deleteBird(b: any) {
    const id = b.BIRD_ID ?? b.bird_id ?? b.id;
    if (!confirm('Delete this bird?')) return;
    this.api.deleteBird(id).subscribe(() => this.api.listBirds().subscribe((res:any)=> this.birds = res.data ?? res));
  }
}
