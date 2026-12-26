import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-incubation-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Egg IDs (comma separated)</mat-label><input matInput formControlName="eggs"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Start date</mat-label><input matInput type="date" formControlName="startDate"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Expected hatch date</mat-label><input matInput type="date" formControlName="expectedHatchDate"/></mat-form-field>
      <div style="display:flex;justify-content:flex-end"><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Create batch</button></div>
    </form>
  `
})
export class BreedingIncubationFormComponent {
  @Output() saved = new EventEmitter<any>();
  @Input() batch: any | null = null;
  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);
  form = this.fb.group({ eggs: ['', Validators.required], startDate: ['', Validators.required], expectedHatchDate: ['', Validators.required] });

  ngOnInit() {
    if (this.batch) {
      // patch form values from existing batch (eggs may be array)
      this.form.patchValue({ eggs: Array.isArray(this.batch.eggs) ? this.batch.eggs.join(', ') : (this.batch.EGGS_SET ?? this.batch.eggs ?? ''), startDate: this.batch.START_DATE ?? this.batch.startDate, expectedHatchDate: this.batch.EXPECTED_HATCH_DATE ?? this.batch.expectedHatchDate });
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = { eggs: (this.form.value.eggs as string).split(',').map(s => s.trim()), startDate: this.form.value.startDate, expectedHatchDate: this.form.value.expectedHatchDate };
    if (this.batch && (this.batch.BATCH_ID || this.batch.batch_id || this.batch.id)) {
      const id = this.batch.BATCH_ID ?? this.batch.batch_id ?? this.batch.id;
      this.api.updateIncubation(id, v).subscribe(r => this.saved.emit(r));
    } else {
      this.api.createIncubation(v).subscribe(r => this.saved.emit(r));
    }
  }
}
