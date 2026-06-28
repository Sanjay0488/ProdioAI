import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { AppModule } from './app.module';
import { FactoryService } from './modules/factory/factory.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({ origin: process.env['APP_ORIGIN'] ?? 'http://localhost:4200' });
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );

  const port = Number(process.env['API_PORT'] ?? 3000);
  await app.listen(port);

  const factoryService = app.get(FactoryService);
  const io = new Server(app.getHttpServer(), {
    cors: {
      origin: process.env['APP_ORIGIN'] ?? 'http://localhost:4200',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    socket.emit('factory:update', factoryService.getState());
  });

  setInterval(() => {
    io.emit('factory:update', factoryService.tick());
  }, 4000);
}

void bootstrap();
