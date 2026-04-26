import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CandidatoService {
  private apiUrl = 'http://localhost:3000/candidatos';

  constructor(private http: HttpClient) {}

  listarCandidatos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  cadastrar(nome: string, grade: string, dataEntrevista: string, horaEntrevista: string, linkReuniao: string): Observable<any> {
    return this.http.post(this.apiUrl, { 
      nome, 
      grade, 
      dataEntrevista, 
      horaEntrevista, 
      linkReuniao 
    });
  }
}