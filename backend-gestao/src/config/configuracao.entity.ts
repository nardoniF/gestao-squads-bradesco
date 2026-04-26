import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('configuracoes')
export class Configuracao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ default: 'fabionardoni@gmail.com' })
  emailCoordenador: string;

  @Column({ default: 'rh-bradesco@empresa.com' })
  emailRh: string;
}