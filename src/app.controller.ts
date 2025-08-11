import { Controller, Get, Next, Post, Req, Res } from '@nestjs/common';
import { AppService } from './app.service';
import { SlackApp } from './slack-app';
import { createProxyMiddleware } from 'http-proxy-middleware';

const proxy = createProxyMiddleware({
  router: (req) => {
    return 'http://localhost:3001';
  },
});

@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private readonly slackApp: SlackApp) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // @Post('slack/events')
  // async forwardRequestToSlackApp(@Req() req, @Res() res, @Next() next) {
  //   return proxy(req, res, next);
  // }
}
