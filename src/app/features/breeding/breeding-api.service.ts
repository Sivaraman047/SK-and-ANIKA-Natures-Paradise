import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BreedingApiService {
  private http = inject(HttpClient);

  listBirds(): Observable<any> {
    return this.http.get('/api/breeding/birds');
  }

  getBird(id: string) {
    return this.http.get(`/api/breeding/birds/${id}`);
  }

  listFamilies() {
    return this.http.get('/api/breeding/families');
  }
  listEggs() { return this.http.get('/api/breeding/eggs'); }
  listIncubations() { return this.http.get('/api/breeding/incubations'); }
  listChicks() { return this.http.get('/api/breeding/chicks'); }
  listCertificates() { return this.http.get('/api/breeding/certificates'); }

  createBird(payload: any) {
    return this.http.post('/api/breeding/birds', payload);
  }

  updateBird(id: string, payload: any) {
    return this.http.put(`/api/breeding/birds/${id}`, payload);
  }

  deleteBird(id: string) {
    return this.http.delete(`/api/breeding/birds/${id}`);
  }

  createFamily(payload: any) { return this.http.post('/api/breeding/families', payload); }
  updateFamily(id: string, payload: any) { return this.http.put(`/api/breeding/families/${id}`, payload); }
  deleteFamily(id: string) { return this.http.delete(`/api/breeding/families/${id}`); }
  createEgg(payload: any) { return this.http.post('/api/breeding/eggs', payload); }
  updateEgg(id: string, payload: any) { return this.http.put(`/api/breeding/eggs/${id}`, payload); }
  deleteEgg(id: string) { return this.http.delete(`/api/breeding/eggs/${id}`); }
  createIncubation(payload: any) { return this.http.post('/api/breeding/incubations', payload); }
  updateIncubation(id: string, payload: any) { return this.http.put(`/api/breeding/incubations/${id}`, payload); }
  deleteIncubation(id: string) { return this.http.delete(`/api/breeding/incubations/${id}`); }
  createChick(payload: any) { return this.http.post('/api/breeding/chicks', payload); }
  updateChick(id: string, payload: any) { return this.http.put(`/api/breeding/chicks/${id}`, payload); }
  deleteChick(id: string) { return this.http.delete(`/api/breeding/chicks/${id}`); }
  createCertificate(payload: any) { return this.http.post('/api/breeding/certificates', payload); }
  updateCertificate(id: string, payload: any) { return this.http.put(`/api/breeding/certificates/${id}`, payload); }
  deleteCertificate(id: string) { return this.http.delete(`/api/breeding/certificates/${id}`); }
}
