import { Controller, Get, Post, Body, Delete, Param } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('demandas')
export class AppController {
  constructor(private readonly service: AppService) {}

  @Post()
  criar(@Body() dto: any) { return this.service.criar(dto); }

  @Get()
  listar() { return this.service.listar(); }

  @Get('reset-total')
  resetTotal() { return this.service.limparBancoTotal(); }

  @Delete(':id')
  remover(@Param('id') id: string) { return this.service.remover(+id); }

  @Post('notificar')
  notificar() { return this.service.notificarRH(); }
}