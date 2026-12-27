import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { LOGGER } from './utils';

const PORT = process.env.PORT || 9000 || 3000;

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    app.enableCors({ origin: '*', credentials: true });
    app.use((req: any, res: any, next: any) => {
      console.log(
        `[REQ] ${req.method} ${req.url} auth=${req.headers['authorization'] || 'none'} cookies=${req.headers['cookie'] || 'none'}`,
      );
      next();
    });
    await app.listen(PORT);
    LOGGER.log('🚀 API listening on port ' + PORT);
  } catch (e) {
    console.log('Failed to start:', e && e.message);
    process.exit(1);
  }
}

bootstrap();

process.on('uncaughtException', (err: any) => {
  console.log('uncaughtException: ' + err);
});
process.on('unhandledRejection', (reason: any) => {
  console.log('unhandledRejection: ' + reason);
});
