import { ConfigService } from '@nestjs/config';
import createServer from 'next';
import { NextServer } from 'next/dist/server/next';
import { Request, Response } from 'express';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { prisma } from '../lib/prisma';

@Injectable()
export class ViewService implements OnModuleInit {
  private server;

  constructor(private configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    try {
      this.server = createServer({
        dev: this.configService.get<string>('NODE_ENV') !== 'production',
        dir: './src/client',
      });
      await this.server.prepare();
    } catch (error) {
      console.error(error);
    }
  }

  async getUsers() {
    return prisma.user.findMany({
        where: {
            is_email_confirmed: true,
            locale: { not: null }
        },
        include: {
            profile: {
                include: {
                    status_emoji_display_info: {
                        include: {
                            status_emoji_display_info: true
                        }
                    }
                }
            }
        }
    })
  }

  async handler(req: Request, res: Response) {
    const users = this.getUsers();
    req.body = { users };
    return this.server.getRequestHandler()(req, res);
  }
}