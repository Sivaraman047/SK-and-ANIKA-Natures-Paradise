import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-chick-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Source egg ID</mat-label><input matInput formControlName="sourceEggId"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Hatch date</mat-label><input matInput type="date" formControlName="hatchDate"/></mat-form-field>
      <div style="display:flex;justify-content:flex-end"><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Create chick</button></div>
    </form>
  `
})
export class BreedingChickFormComponent {
  @Output() saved = new EventEmitter<any>();
  @Input() chick: any | null = null;
  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);
  form = this.fb.group({ sourceEggId: ['', Validators.required], hatchDate: ['', Validators.required] });
  ngOnInit() {
    if (this.chick) this.form.patchValue({ sourceEggId: this.chick.SOURCE_EGG_ID ?? this.chick.sourceEggId ?? this.chick.source_egg_id, hatchDate: this.chick.HATCH_DATE ?? this.chick.hatchDate ?? this.chick.hatch_date });
  }

  submit() { if (this.form.invalid) return; const payload = this.form.value; if (this.chick && (this.chick.CHICK_ID || this.chick.chick_id || this.chick.id)) { const id = this.chick.CHICK_ID ?? this.chick.chick_id ?? this.chick.id; this.api.updateChick(id, payload).subscribe(r => this.saved.emit(r)); } else { this.api.createChick(payload).subscribe(r => this.saved.emit(r)); } }
}
