import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailerModule } from '@nestjs-modules/mailer';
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
    // Configuração do Banco de Dados Postgres no Docker
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres_password',
      database: 'gestao_squads',
      entities: [Demanda, Candidato, Usuario, Configuracao],
      synchronize: true, // Mantém o banco sincronizado com as entidades
    }),
    
    // Registro das entidades para injeção nos Services
    TypeOrmModule.forFeature([Demanda, Candidato, Usuario, Configuracao]),
    
    // Configuração do Motor de E-mail com a sua Senha de App
    MailerModule.forRoot({
      transport: {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // TLS
        auth: {
          user: 'fabio.nardoni.893@gmail.com', // Seu e-mail de envio
          pass: 'whbczteaodxkbsne',             // Senha de App de 16 dígitos
        },
      },
      defaults: {
        from: '"Gestão Squads Bradesco" <fabio.nardoni.893@gmail.com>',
      },
    }),
  ],
  controllers: [
    AppController, 
    CandidatosController, 
    ConfiguracaoController
  ],
  providers: [
    AppService, 
    CandidatosService
  ],
})
export class AppModule {}