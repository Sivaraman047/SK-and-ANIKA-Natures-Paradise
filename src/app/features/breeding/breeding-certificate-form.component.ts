import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { BreedingApiService } from './breeding-api.service';

@Component({
  selector: 'app-breeding-certificate-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Subject ID (bird/chick)</mat-label><input matInput formControlName="subjectId"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Type</mat-label><input matInput formControlName="type"/></mat-form-field>
      <mat-form-field appearance="fill" style="width:100%"><mat-label>Issued date</mat-label><input matInput type="date" formControlName="issuedDate"/></mat-form-field>
      <div style="display:flex;justify-content:flex-end"><button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Issue</button></div>
    </form>
  `
})
export class BreedingCertificateFormComponent {
  @Output() saved = new EventEmitter<any>();
  @Input() certificate: any | null = null;
  private fb = inject(FormBuilder);
  private api = inject(BreedingApiService);
  form = this.fb.group({ subjectId: ['', Validators.required], type: ['', Validators.required], issuedDate: ['', Validators.required] });
  ngOnInit() {
    if (this.certificate) this.form.patchValue({ subjectId: this.certificate.SUBJECT_ID ?? this.certificate.subjectId ?? this.certificate.subject_id, type: this.certificate.TYPE ?? this.certificate.type, issuedDate: this.certificate.ISSUE_DATE ?? this.certificate.issuedDate ?? this.certificate.issue_date });
  }

  submit() { if (this.form.invalid) return; const payload = this.form.value; if (this.certificate && (this.certificate.CERTIFICATE_ID || this.certificate.certificate_id || this.certificate.id)) { const id = this.certificate.CERTIFICATE_ID ?? this.certificate.certificate_id ?? this.certificate.id; this.api.updateCertificate(id, payload).subscribe(r => this.saved.emit(r)); } else { this.api.createCertificate(payload).subscribe(r => this.saved.emit(r)); } }
}
