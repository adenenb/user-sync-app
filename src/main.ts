import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SlackApp } from './slack-app';
import { createProxyMiddleware } from 'http-proxy-middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  const slackApp = app.get(SlackApp);
  await slackApp.initUsers();
  await slackApp.startApp();

  app.use('/slack/events', slackApp.use());

  await app.listen(3000);
}
bootstrap();
