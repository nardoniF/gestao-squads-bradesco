import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Candidato } from './candidato.entity';

@Injectable()
export class CandidatosService {
  constructor(
    @InjectRepository(Candidato)
    private repo: Repository<Candidato>,
  ) {}

  async criar(dto: any) {
    return this.repo.save(this.repo.create(dto));
  }

  async listar() {
    return this.repo.find({ relations: ['demanda'] });
  }

  async decidir(id: number, acao: string, grade: string, justificativa: string) {
    const status = acao === 'APROVAR' ? 'APROVADO' : 'REPROVAR';
    
    // CORREÇÃO DO ERRO AQUI: 
    // Usando o nome exato que está na entidade (justificativaCoordenador)
    await this.repo.update(id, { 
      status: status,
      justificativaCoordenador: justificativa 
    });
    
    return { status: 'OK' };
  }
}