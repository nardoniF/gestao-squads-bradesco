import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Demanda } from './demanda.entity';
import { Candidato } from './candidatos/candidato.entity';
import { CandidatosController } from './candidatos/candidatos.controller';
import { CandidatosService } from './candidatos/candidatos.service';
import { Usuario } from './usuarios/usuario.entity';
import { Configuracao } from './config/configuracao.entity';
import { ConfiguracaoController } from './config/configuracao.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres_password',
      database: 'gestao_squads',
      entities: [Demanda, Candidato, Usuario, Configuracao],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Demanda, Candidato, Usuario, Configuracao]), 
  ],
  controllers: [AppController, CandidatosController, ConfiguracaoController],
  providers: [AppService, CandidatosService],
})
export class AppModule {}