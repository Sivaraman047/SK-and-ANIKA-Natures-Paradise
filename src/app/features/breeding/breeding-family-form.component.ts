import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-family-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Family name</mat-label>
        <input matInput formControlName="name" />
      </mat-form-field>

      <mat-form-field appearance="fill" style="width:100%">
        <mat-label>Description</mat-label>
        <input matInput formControlName="description" />
      </mat-form-field>

      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Save</button>
      </div>
    </form>
  `,
})
export class BreedingFamilyFormComponent {
  @Input() family: any | null = null;
  @Output() saved = new EventEmitter<any>();

  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);

  form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
  });

  ngOnInit() {
    if (this.family) this.form.patchValue(this.family);
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    if (this.family && this.family.id) {
      this.api.updateFamily(this.family.id, v).subscribe(r => this.saved.emit(r));
    } else {
      this.api.createFamily(v).subscribe(r => this.saved.emit(r));
    }
  }
}
