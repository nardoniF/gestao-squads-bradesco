import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  template: `
    <div style="padding: 20px; font-family: 'Segoe UI', sans-serif; background: #f4f7f6; min-height: 100vh;">
      
      <header style="background: #cc0000; color: white; padding: 15px 30px; display: flex; justify-content: space-between; align-items: center; border-radius: 8px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
        <h2 (click)="abaAtual = 'home'" style="margin: 0; cursor: pointer; font-weight: 800;">Bradesco - Gestão Squads</h2>
        <button (click)="perfil = null" *ngIf="perfil" style="background: white; color: #cc0000; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; font-weight: bold;">Sair</button>
      </header>

      <div *ngIf="abaAtual === 'home'">
        <div *ngIf="!perfil" style="max-width: 400px; margin: 100px auto; text-align: center; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.1);">
          <select [(ngModel)]="loginInput" style="width: 100%; padding: 15px; border-radius: 8px; font-size: 16px; margin-bottom: 20px; border: 1px solid #ddd;">
            <option [ngValue]="null">-- Selecione Perfil --</option>
            <option value="COORDENADOR">Coordenador (Fábio)</option>
            <option value="RH">Equipe RH</option>
          </select>
          <button (click)="perfil = loginInput; carregarDados()" style="width: 100%; background: #cc0000; color: white; border: none; padding: 15px; border-radius: 8px; font-weight: bold; cursor: pointer;">ENTRAR</button>
        </div>

        <div *ngIf="perfil === 'COORDENADOR'" style="max-width: 1200px; margin: 0 auto;">
          <section style="background: white; padding: 25px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <h3>🚀 Painel de Squads</h3>
            <div style="display: grid; grid-template-columns: 2fr 1fr auto; gap: 10px; align-items: end;">
              <div><label>Squad:</label><input [(ngModel)]="nomeSquadFixo" placeholder="Ex: Morro de São Paulo" style="width: 100%; padding: 10px; border-radius: 6px; border: 1px solid #ddd;"></div>
              <div><label>Grade:</label>
                <select [(ngModel)]="gradeSelecionada" style="width: 100%; padding: 10px; border-radius: 6px; border: 1px solid #ddd;">
                  <option value="N1">N1</option><option value="N2">N2</option><option value="N3">N3</option><option value="N4">N4</option>
                </select>
              </div>
              <button (click)="adicionarRecurso()" style="background: #333; color: white; padding: 11px 20px; border: none; border-radius: 6px; cursor: pointer; height: 42px;">+ Adicionar</button>
            </div>
            <button (click)="notificarRH()" style="width: 100%; background: #cc0000; color: white; padding: 15px; margin-top: 20px; border: none; border-radius: 8px; font-weight: bold; cursor: pointer;">ENVIAR PARA RH ✉️</button>
          </section>

          <h3>📋 Triagem Técnica</h3>
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f8f9fa;"><th style="padding: 15px; text-align: left;">Candidato / Dossiê</th><th style="padding: 15px;">Parecer</th><th style="padding: 15px; text-align: center;">Ação</th></tr>
              <tr *ngFor="let c of filtrarPendentesCoordenador()" style="border-bottom: 1px solid #eee;">
                <td style="padding: 15px;">
                  <strong>{{ c.nome }}</strong> ({{ c.demanda?.squad }})<br>
                  <a *ngIf="c.curriculoUrl" [href]="c.curriculoUrl" target="_blank" style="color: #cc0000; font-weight: bold;">📄 VER CURRÍCULO</a> | 
                  <a *ngIf="c.linkedin" [href]="c.linkedin" target="_blank">🔗 LinkedIn</a>
                  <div style="background: #f9f9f9; padding: 10px; margin-top: 8px; font-size: 13px; border-left: 3px solid #cc0000;">{{c.descricaoRh}}</div>
                </td>
                <td style="padding: 15px;"><textarea [(ngModel)]="c.tempJustificativa" style="width: 100%; height: 60px; border-radius: 4px; border: 1px solid #ddd;"></textarea></td>
                <td style="padding: 15px; text-align: center;">
                  <button (click)="decidir(c, 'APROVAR')" style="background: green; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer;">Aprovar</button>
                  <button (click)="decidir(c, 'REPROVAR')" style="background: red; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer; margin-top: 5px;">Reprovar</button>
                </td>
              </tr>
            </table>
          </div>
        </div>

        <div *ngIf="perfil === 'RH'" style="max-width: 1100px; margin: 0 auto;">
          <section style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-bottom: 30px;">
            <h3>👤 Novo Dossiê de Candidato</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
              <div style="grid-column: span 2;">
                <label>Vaga Selecionada:</label>
                <select [(ngModel)]="novoCandidato.demandaId" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                  <option [ngValue]="null">-- Escolha a Vaga --</option>
                  <option *ngFor="let d of obterDemandasEmAberto()" [value]="d.id">{{ d.squad }}</option>
                </select>
              </div>
              <div><label>Nome:</label><input [(ngModel)]="novoCandidato.nome" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px;"></div>
              <div><label>LinkedIn:</label><input [(ngModel)]="novoCandidato.linkedin" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px;"></div>
              <div style="grid-column: span 2;">
                <label><strong>Anexar Currículo (PDF):</strong></label><br>
                <input type="file" (change)="onFileSelected($event)" accept=".pdf" style="margin-top: 10px;">
              </div>
              <div style="grid-column: span 2;"><label>Histórico Técnico:</label>
                <textarea [(ngModel)]="novoCandidato.descricaoRh" placeholder="Resumo para o coordenador..." style="width: 100%; height: 80px; border: 1px solid #ddd; border-radius: 6px; padding: 10px;"></textarea>
              </div>
            </div>
            <button (click)="enviarCandidato()" [disabled]="!novoCandidato.demandaId || !novoCandidato.nome" style="width: 100%; background: #cc0000; color: white; padding: 18px; border: none; border-radius: 8px; font-weight: bold; margin-top: 20px; cursor: pointer; font-size: 16px;">ENVIAR PARA COORDENAÇÃO</button>
          </section>

          <h3>📊 Acompanhamento de Candidatos</h3>
          <div style="background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f8f9fa;">
                <th style="padding: 15px; text-align: left;">Nome</th>
                <th style="padding: 15px; text-align: left;">Squad / Grade</th>
                <th style="padding: 15px; text-align: center;">Status</th>
                <th style="padding: 15px; text-align: left;">Justificativa</th>
              </tr>
              <tr *ngFor="let c of candidatos" style="border-bottom: 1px solid #eee;">
                <td style="padding: 15px;"><strong>{{ c.nome }}</strong></td>
                <td style="padding: 15px;">{{ c.demanda?.squad }}</td>
                <td style="padding: 15px; text-align: center;">
                  <span [style.background]="c.status === 'APROVADO' ? '#d4edda' : c.status === 'REPROVADO' ? '#f8d7da' : '#fff3cd'" 
                        [style.color]="c.status === 'APROVADO' ? '#155724' : c.status === 'REPROVADO' ? '#721c24' : '#856404'"
                        style="padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; border: 1px solid;">
                    {{ c.status === 'TRIAGEM' ? 'EM ANÁLISE' : c.status }}
                  </span>
                </td>
                <td style="padding: 15px; font-size: 13px; color: #666;">
                  {{ c.justificativaCoordenador || 'Aguardando avaliação...' }}
                </td>
              </tr>
              <tr *ngIf="candidatos.length === 0">
                <td colspan="4" style="padding: 30px; text-align: center; color: #999;">Nenhum candidato enviado ainda.</td>
              </tr>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AppComponent implements OnInit {
  perfil: string | null = null; loginInput: string | null = null; abaAtual: 'home' | 'config' = 'home';
  demandas: any[] = []; candidatos: any[] = [];
  nomeSquadFixo = ''; gradeSelecionada = 'N3';
  novoCandidato: any = { nome: '', linkedin: '', demandaId: null, descricaoRh: '', curriculoUrl: '' };
  apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.carregarDados(); }

  carregarDados() {
    this.http.get<any[]>(`${this.apiUrl}/demandas`).subscribe(res => {
      this.demandas = res.sort((a, b) => a.squad.localeCompare(b.squad));
    });
    this.http.get<any[]>(`${this.apiUrl}/candidatos`).subscribe(res => {
      this.candidatos = res.map(c => ({ 
        ...c, 
        status: c.status.replace('_COORDENADOR', ''),
        // Mapeia a justificativa se ela vier do backend
        justificativaCoordenador: c.justificativaCoordenador 
      })).reverse(); // Mostra os mais recentes primeiro
      this.cdr.detectChanges();
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => { this.novoCandidato.curriculoUrl = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  adicionarRecurso() {
    if(!this.nomeSquadFixo) return alert('Dê um nome!');
    this.http.post(`${this.apiUrl}/demandas`, { squad: `${this.nomeSquadFixo} - ${this.gradeSelecionada}`, iniciativa: this.nomeSquadFixo }).subscribe(() => this.carregarDados());
  }

  enviarCandidato() {
    this.http.post(`${this.apiUrl}/candidatos`, this.novoCandidato).subscribe({
      next: () => { 
        alert('Dossiê enviado para a Coordenação!'); 
        this.novoCandidato = { nome: '', linkedin: '', demandaId: null, descricaoRh: '', curriculoUrl: '' }; 
        this.carregarDados(); 
      },
      error: (err) => { if(err.status === 413) alert('Arquivo muito grande!'); else alert('Erro ao enviar!'); }
    });
  }

  obterDemandasEmAberto() { return this.demandas.filter(d => !this.candidatos.some(c => c.demandaId === d.id && c.status === 'APROVADO')); }
  filtrarPendentesCoordenador() { return this.candidatos.filter(c => c.status === 'TRIAGEM'); }
  notificarRH() { this.http.post(`${this.apiUrl}/demandas/notificar`, {}).subscribe(() => alert('RH Notificado!')); }
  removerDemanda(id: number) { this.http.delete(`${this.apiUrl}/demandas/${id}`).subscribe(() => this.carregarDados()); }
  
  decidir(c: any, acao: string) {
    const just = (acao === 'APROVAR' && !c.tempJustificativa) ? 'Grade OK' : c.tempJustificativa;
    this.http.patch(`${this.apiUrl}/candidatos/${c.id}/decidir/${acao}`, { grade: 'N/A', justificativa: just }).subscribe(() => this.carregarDados());
  }
}