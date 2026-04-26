import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Demanda } from '../demanda.entity';

@Entity('candidatos')
export class Candidato {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nome: string;

  @Column({ nullable: true })
  linkedin: string;

  @Column({ nullable: true })
  gradeAvaliadaRh: string; 

  @Column({ type: 'text', nullable: true })
  descricaoRh: string; 

  @Column({ nullable: true })
  curriculoUrl: string; 

  @Column({ default: 'TRIAGEM' })
  status: string;

  @Column({ type: 'text', nullable: true })
  justificativaCoordenador: string;

  @ManyToOne(() => Demanda, (demanda) => demanda.candidatos, { onDelete: 'CASCADE' })
  demanda: Demanda;

  // AQUI ESTÁ A CHAVE: nullable true para o Postgres não travar no boot
  @Column({ nullable: true })
  demandaId: number;
}