import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Candidato } from './candidatos/candidato.entity';

@Entity('demandas')
export class Demanda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  iniciativa: string;

  @Column()
  squad: string;

  @Column({ nullable: true })
  gradeNecessaria: string;

  // ESTA LINHA É A QUE ESTÁ FALTANDO E CAUSA O ERRO NO SERVICE
  @Column({ default: false })
  notificado: boolean;

  @OneToMany(() => Candidato, (candidato) => candidato.demanda)
  candidatos: Candidato[];
}