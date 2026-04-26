import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Demanda } from './demanda.entity';
import { Configuracao } from './config/configuracao.entity';
import { Candidato } from './candidatos/candidato.entity';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AppService implements OnModuleInit {
  private transporter;

  constructor(
    @InjectRepository(Demanda) private repoDemanda: Repository<Demanda>,
    @InjectRepository(Configuracao) private repoConfig: Repository<Configuracao>,
    @InjectRepository(Candidato) private repoCandidato: Repository<Candidato>,
  ) {
    this.transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "fabio.nardoni.893@gmail.com", pass: "snby hxpn rcan sred" }
    });
  }

  async onModuleInit() {
    const config = await this.repoConfig.findOne({ where: { id: 1 } });
    if (!config) await this.repoConfig.save({ id: 1, emailCoordenador: 'fabio.nardoni.893@gmail.com', emailRh: 'fabio.nardoni.893@gmail.com' });
  }

  // --- MÉTODOS DE CONFIGURAÇÃO (Resolve o erro do ConfiguracaoController) ---
  async obterConfig() { return await this.repoConfig.findOne({ where: { id: 1 } }); }
  async salvarConfig(dados: any) { return await this.repoConfig.save({ id: 1, ...dados }); }

  // --- MÉTODOS DE DEMANDA ---
  listar() { 
    return this.repoDemanda.find({ order: { iniciativa: 'ASC', squad: 'ASC' }, relations: ['candidatos'] }); 
  }

  async criar(dto: any) { 
    return this.repoDemanda.save(this.repoDemanda.create({ ...dto, notificado: false })); 
  }

  // Resolve o erro do AppController
  async remover(id: number) { return this.repoDemanda.delete(id); }

  async limparBancoTotal() {
    await this.repoDemanda.query('TRUNCATE TABLE candidatos, demandas RESTART IDENTITY CASCADE;');
    return { message: 'Banco limpo com sucesso!' };
  }

  // --- NOTIFICAÇÃO AGRUPADA POR SQUAD ---
  async notificarRH() {
    const config = await this.obterConfig();
    const destino = config?.emailRh || "fabio.nardoni.893@gmail.com";
    const remetente = config?.emailCoordenador || "fabio.nardoni.893@gmail.com";

    const vagasNovas = await this.repoDemanda.find({ where: { notificado: false } });
    if (vagasNovas.length === 0) return { status: 'SEM_NOVIDADES' };

    const grupos = vagasNovas.reduce((acc: any, item: any) => {
      const chave = item.iniciativa || 'Geral';
      if (!acc[chave]) acc[chave] = [];
      acc[chave].push(item);
      return acc;
    }, {});

    for (const squadNome of Object.keys(grupos)) {
      const vagas = grupos[squadNome];
      const listaHtml = vagas.map((v: any) => `<li><b>${v.squad}</b></li>`).join('');

      await this.transporter.sendMail({
        from: `"Portal Squads" <${remetente}>`,
        to: [destino, remetente],
        subject: `🚨 NOVAS VAGAS: ${squadNome.toUpperCase()}`,
        html: `
          <div style="font-family: sans-serif; border: 1px solid #ddd; padding: 20px; border-radius: 8px;">
            <h2 style="color: #cc0000;">Squad: ${squadNome}</h2>
            <p>Olá RH, o coordenador Fábio abriu novas vagas para esta Squad:</p>
            <ul>${listaHtml}</ul>
            <p><a href="http://localhost:4200">Acesse o Portal aqui.</a></p>
          </div>`
      });

      const ids = vagas.map(v => v.id);
      await this.repoDemanda.update({ id: In(ids) }, { notificado: true });
    }
    return { status: 'OK' };
  }
}