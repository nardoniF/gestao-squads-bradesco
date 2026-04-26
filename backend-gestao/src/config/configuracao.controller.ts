import { Controller, Get, Post, Body } from '@nestjs/common';
import { AppService } from '../app.service';

@Controller('configuracoes')
export class ConfiguracaoController {
  constructor(private readonly service: AppService) {}

  @Get()
  obter() { return this.service.obterConfig(); }

  @Post()
  salvar(@Body() dados: any) { return this.service.salvarConfig(dados); }
}