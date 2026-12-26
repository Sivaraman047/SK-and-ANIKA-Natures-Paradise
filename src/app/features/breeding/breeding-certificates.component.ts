import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { BreedingApiService } from './breeding-api.service';
import { MatButtonModule } from '@angular/material/button';
import { BreedingCertificateFormComponent } from './breeding-certificate-form.component';

@Component({
  selector: 'app-breeding-certificates',
  standalone: true,
  imports: [CommonModule, HttpClientModule, MatButtonModule, BreedingCertificateFormComponent],
  template: `
    <section class="page-heading"><h1>Certificates</h1><p class="subtitle">Issued chick certificates.</p></section>
    <section class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <h3>Certificates</h3>
        <button mat-flat-button color="primary" (click)="showForm = !showForm">{{showForm ? 'Close' : 'Issue'}}</button>
      </div>
      <div *ngIf="showForm" style="margin-bottom:12px">
        <app-breeding-certificate-form [certificate]="editingCert" (saved)="onSaved($event)"></app-breeding-certificate-form>
      </div>
      <ul>
        <li *ngFor="let c of certs" style="display:flex;justify-content:space-between;align-items:center">
          <span>{{c.CERTIFICATE_ID ?? c.certificate_id}} — Chick: {{c.CHICK_ID ?? c.chick_id}} — Issued: {{c.ISSUE_DATE ?? c.issue_date}}</span>
          <span style="display:flex;gap:8px">
            <button mat-stroked-button color="primary" (click)="editCert(c)">Edit</button>
            <button mat-stroked-button color="warn" (click)="deleteCert(c)">Delete</button>
          </span>
        </li>
      </ul>
    </section>
  `
})
export class BreedingCertificatesComponent implements OnInit {
  private api = inject(BreedingApiService);
  certs: any[] = [];
  showForm = false;
  editingCert: any = null;
  ngOnInit(): void { this.api.listCertificates().subscribe((res:any)=> this.certs = res.data ?? res); }
  onSaved(_: any) { this.showForm = false; this.editingCert = null; this.api.listCertificates().subscribe((res:any)=> this.certs = res.data ?? res); }
  deleteCert(c: any) { const id = c.CERTIFICATE_ID ?? c.certificate_id ?? c.id; if (!confirm('Delete this certificate?')) return; this.api.deleteCertificate(id).subscribe(()=> this.api.listCertificates().subscribe((res:any)=> this.certs = res.data ?? res)); }
  editCert(c: any) { const id = c.CERTIFICATE_ID ?? c.certificate_id ?? c.id; this.editingCert = { ...c, id }; this.showForm = true; }
}
