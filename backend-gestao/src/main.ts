import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { json, urlencoded } from 'express'; // Importante importar do express

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // AQUI ESTÁ A SOLUÇÃO: Liberando 50MB para os anexos de currículo
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));
  
  app.enableCors(); // Mantém o acesso do Angular liberado
  await app.listen(3000);
  
  console.log('🚀 Backend rodando com limite de 50MB para anexos!');
}
bootstrap();