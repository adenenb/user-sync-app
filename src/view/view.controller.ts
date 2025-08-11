import { Controller, Get, Res, Req } from '@nestjs/common';
import express from 'express';
import { parse } from 'url';

import { ViewService } from './view.service';

@Controller('/')
export class ViewController {
  constructor(private viewService: ViewService) {}

  @Get('home')
  public async showHome(@Req() req: express.Request, @Res() res: express.Response) {
    await this.viewService.handler(req, res);
  }

  @Get('_next/*path')
  public async assets(@Req() req: express.Request, @Res() res: express.Response) {
    await this.viewService.handler(req, res);
  }

  @Get('favicon.ico')
  public async favicon(@Req() req: express.Request, @Res() res: express.Response) {
    await this.viewService.handler(req, res);
  }

  @Get('users')
  public async getUsers() {
    return await this.viewService.getUsers();
  }
}