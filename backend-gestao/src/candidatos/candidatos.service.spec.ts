import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Candidato } from './candidato.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { Configuracao } from '../configuracoes/configuracao.entity'; // Certifique-se que o caminho está correto

@Injectable()
export class CandidatosService {
  constructor(
    @InjectRepository(Candidato)
    private repo: Repository<Candidato>,
    
    @InjectRepository(Configuracao)
    private configRepo: Repository<Configuracao>,
    
    private mailerService: MailerService,
  ) {}

  async criar(dto: any) {
    const novoCandidato = await this.repo.save(this.repo.create(dto));

    // BUSCA DINÂMICA: Pega o e-mail que o Fábio salvou na aba de Configuração
    const config = await this.configRepo.findOne({ where: { id: 1 } });

    if (config && config.emailCoordenador) {
      try {
        await this.mailerService.sendMail({
          to: config.emailCoordenador,
          subject: config.assuntoCoordenador || '[NOVO CANDIDATO] Para Avaliação',
          text: `Olá Coordenador, o candidato ${novoCandidato.nome} foi enviado pelo RH para a Squad. Acesse o painel para avaliar.`,
        });
        console.log(`[NOTIFICAÇÃO] E-mail enviado para o Coordenador: ${config.emailCoordenador}`);
      } catch (error) {
        console.error('[ERRO EMAIL] Falha ao disparar notificação:', error);
      }
    }

    return novoCandidato;
  }

  async listar() {
    return this.repo.find({ relations: ['demanda'] });
  }

  async decidir(id: number, acao: string, grade: string, justificativa: string) {
    const status = acao === 'APROVAR' ? 'APROVADO' : 'REPROVAR';
    
    await this.repo.update(id, { 
      status: status,
      justificativaCoordenador: justificativa 
    });
    
    return { status: 'OK' };
  }
}