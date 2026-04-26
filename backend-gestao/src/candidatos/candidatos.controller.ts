import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { CandidatosService } from './candidatos.service';

@Controller('candidatos')
export class CandidatosController {
  constructor(private readonly service: CandidatosService) {}

  @Post()
  criar(@Body() dto: any) {
    return this.service.criar(dto);
  }

  @Get()
  listar() {
    // Ajustado para 'listar' que é o nome que está no seu Service atual
    return this.service.listar();
  }

  @Patch(':id/decidir/:acao')
  decidir(
    @Param('id') id: string, 
    @Param('acao') acao: string, 
    @Body() body: { grade: string, justificativa: string }
  ) {
    // Agora passamos os 4 argumentos que o Service exige: id, acao, grade e justificativa
    return this.service.decidir(+id, acao, body.grade, body.justificativa);
  }
}