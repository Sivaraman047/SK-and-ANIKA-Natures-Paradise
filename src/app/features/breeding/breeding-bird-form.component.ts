import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-bird-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Tag</mat-label>
        <input matInput formControlName="tag" />
      </mat-form-field>

      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Sex</mat-label>
        <input matInput formControlName="sex" />
      </mat-form-field>

      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Hatch date</mat-label>
        <input matInput type="date" formControlName="hatch_date" />
      </mat-form-field>

      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Notes</mat-label>
        <input matInput formControlName="notes" />
      </mat-form-field>

      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </div>
    </form>
  `,
})
export class BreedingBirdFormComponent {
  @Input() bird: any | null = null;
  @Output() saved = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);

  form = this.fb.group({
    tag: ['', Validators.required],
    sex: [''],
    hatch_date: [''],
    notes: [''],
  });

  ngOnInit() {
    if (this.bird) {
      this.form.patchValue(this.bird);
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    if (this.bird && this.bird.id) {
      this.api.updateBird(this.bird.id, v).subscribe(r => this.saved.emit(r));
    } else {
      this.api.createBird(v).subscribe(r => this.saved.emit(r));
    }
  }
}
