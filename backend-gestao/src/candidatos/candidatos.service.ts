import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Candidato } from './candidato.entity';
import { Configuracao } from '../config/configuracao.entity';
import { MailerService } from '@nestjs-modules/mailer';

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
    // 1. Salva o candidato
    const novoCandidato = await this.repo.save(this.repo.create(dto)) as any;

    // 2. BUSCA CONFIGURAÇÃO E ENVIA E-MAIL PARA O COORDENADOR
    let config = await this.configRepo.findOne({ where: { id: 1 } });
    if (!config) {
        config = await this.configRepo.save(this.configRepo.create({}));
    }

    if (config && config.emailCoordenador) {
      const assunto = (config.assuntoCoordenador || '[NOVO CANDIDATO] - {nome}')
        .replace('{nome}', novoCandidato.nome)
        .replace('{squad}', dto.squad || 'Squad Geral');

      // 3. SEGUNDA COISA: ADICIONADO O LINK DO SISTEMA NO CORPO
      const linkSistema = 'http://localhost:4200/coordenador'; 
      const corpo = (config.corpoCoordenador || 'Novo candidato: {nome}')
        .replace('{nome}', novoCandidato.nome)
        .replace('{linkedin}', novoCandidato.linkedin || 'Não informado') +
        `\n\nAcesse o sistema para avaliar: ${linkSistema}`;

      try {
        await this.mailerService.sendMail({
          to: config.emailCoordenador,
          subject: assunto,
          text: corpo,
        });
        console.log(`[NOTIFICAÇÃO] E-mail enviado para Coordenador: ${config.emailCoordenador}`);
      } catch (e) {
        console.error('[ERRO EMAIL]', e.message);
      }
    }

    // 4. PRIMEIRA COISA: ZERAR O CAMPO CURRÍCULO APÓS O ENVIO
    // Retornamos o objeto com curriculoUrl nulo para o front limpar o estado
    return { ...novoCandidato, curriculoUrl: null };
  }

  async listar() {
    return this.repo.find({ relations: ['demanda'] });
  }

  async decidir(id: number, acao: string, grade: string, justificativa: string) {
    const status = acao === 'APROVAR' ? 'APROVADO' : 'REPROVADO';
    
    await this.repo.update(id, { 
      status: status,
      justificativaCoordenador: justificativa 
    });

    // 5. TERCEIRA COISA: MANDAR E-MAIL QUANDO APROVA OU REPROVA
    let config = await this.configRepo.findOne({ where: { id: 1 } });
    const candidato = await this.repo.findOne({ where: { id }, relations: ['demanda'] });

    if (config && config.emailRh && candidato) {
      const assunto = (config.assuntoRh || '[STATUS] - {nome}')
        .replace('{nome}', candidato.nome);

      const corpo = (config.corpoRh || 'Avaliação concluída para {nome}')
        .replace('{nome}', candidato.nome)
        .replace('{status}', status)
        .replace('{justificativa}', justificativa);

      try {
        await this.mailerService.sendMail({
          to: config.emailRh,
          subject: assunto,
          text: corpo,
        });
        console.log(`[NOTIFICAÇÃO RH] E-mail de ${status} enviado para: ${config.emailRh}`);
      } catch (e) {
        console.error('[ERRO EMAIL RH]', e.message);
      }
    }
    
    return { status: 'OK' };
  }
}