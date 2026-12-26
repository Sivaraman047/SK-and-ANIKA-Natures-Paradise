import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-egg-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Laying bird ID</mat-label><input matInput formControlName="layingBirdId"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Date laid</mat-label><input matInput type="date" formControlName="dateLaid"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Notes</mat-label><input matInput formControlName="notes"/></mat-form-field>
      <div style="display:flex;justify-content:flex-end"><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Record egg</button></div>
    </form>
  `
})
export class BreedingEggFormComponent {
  @Output() saved = new EventEmitter<any>();
  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);
  form = this.fb.group({ layingBirdId: ['', Validators.required], dateLaid: ['', Validators.required], notes: [''] });
  submit() { if (this.form.invalid) return; this.api.createEgg(this.form.value).subscribe(r => this.saved.emit(r)); }
}
