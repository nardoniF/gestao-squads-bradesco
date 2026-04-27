import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CandidatosService } from './candidatos.service';
import { CandidatosController } from './candidatos.controller';
import { Candidato } from './candidato.entity';
import { Configuracao } from '../config/configuracao.entity'; // Aponta para a sua pasta config original

@Module({
  imports: [
    // Registra as entidades necessárias para o Service acima funcionar
    TypeOrmModule.forFeature([Candidato, Configuracao]) 
  ],
  controllers: [CandidatosController],
  providers: [CandidatosService],
  exports: [CandidatosService]
})
export class CandidatosModule {}