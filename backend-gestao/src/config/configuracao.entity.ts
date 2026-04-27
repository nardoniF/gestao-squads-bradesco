import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('configuracoes')
export class Configuracao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 'fabio.nardoni.893@gmail.com', nullable: true })
  emailCoordenador: string;

  @Column({ default: 'f.nardoni@outlook.com.br', nullable: true })
  emailRh: string;

  @Column({ default: '[NOVO CANDIDATO] - {nome} para a Squad {squad}', nullable: true })
  assuntoCoordenador: string;

  @Column({ default: '[STATUS] - Avaliação do Candidato {nome}', nullable: true })
  assuntoRh: string;

  @Column({ 
    type: 'text', 
    nullable: true,
    default: 'Olá Coordenador,\n\nUm novo candidato foi enviado para sua triagem:\n\nNome: {nome}\nSquad: {squad}\nLink: {linkedin}\n\nPor favor, acesse o sistema para avaliar.' 
  })
  corpoCoordenador: string;

  @Column({ 
    type: 'text', 
    nullable: true,
    default: 'Olá RH,\n\nA avaliação técnica do candidato {nome} foi concluída.\n\nStatus: {status}\nJustificativa: {justificativa}' 
  })
  corpoRh: string;
}