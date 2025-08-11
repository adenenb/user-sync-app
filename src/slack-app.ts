import { App, ExpressReceiver, HTTPReceiver, Receiver } from '@slack/bolt';
import { prisma, PrismaTypes } from './lib/prisma';
import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InputJsonValue } from '@prisma/client/runtime/library';
import { innerFrom } from 'rxjs/internal/observable/innerFrom';
import { disconnect } from 'process';

@Injectable()
export class SlackApp {
    private users;
    private app: App;
    private receiver: ExpressReceiver;

    constructor( private readonly configService: ConfigService) {
        const nodeEnv = process.env.NODE_ENV;
        const signingSecretNode = process.env.SLACK_SIGNING_SECRET;
        const token = this.configService.get<string>('SLACK_TOKEN');
        const signingSecret = this.configService.get<string>('SLACK_SIGNING_SECRET')!;
        console.log(nodeEnv);
        console.log(token);
        console.log(signingSecret);
        console.log(signingSecretNode);
        this.receiver = new ExpressReceiver({ 
          signingSecret,
          endpoints: '/',
        })
        this.app = new App({
            token,
            receiver: this.receiver,
        });
        
    }

    use = () => {
      return this.receiver.app;
    }
    
    public initUsers = async () => {
      const dbUsers = await prisma.user.findMany({
        include: {
            profile: {
              include: {
                status_emoji_display_info: true
              }
            }
        }
      });
      const slackUsers = ((await this.app.client.users.list({}).then(response => response.members)
        .catch(e => {
            console.error('Cannot connect to Slack!', e);
            throw Error('Cannot connect to Slack!', e);

        })) || []).filter(user => !user.is_bot);

        const syncUserPromises = slackUsers.map(async (slackUser) => {
            const dbUser = dbUsers.find((user) => user.slack_id === slackUser.id);
            if (slackUser.deleted) {
                if (dbUser) {
                    await prisma.user.delete({
                        where: {
                            id: dbUser.id
                        }
                    })
                }
                return;
            } 

            delete slackUser.deleted


            if (dbUser) {
                await prisma.user.update({
                    where: {
                        id: dbUser.id,
                    },
                    data: {
                        ...slackUser,
                        id: undefined,
                        ...(slackUser.updated ? {updated: new Date(slackUser.updated) } : { updated: undefined } ),
                        profile: { update: {
                            where: {
                                id: dbUser.profile?.id
                            },
                            data: {
                                ...slackUser.profile,
                                fields: (slackUser.profile?.fields || {}) as unknown as InputJsonValue,
                                ...(slackUser.profile?.status_emoji_display_info?.length ? { status_emoji_display_info: {
                                    create: slackUser.profile?.status_emoji_display_info?.map((info) => ({
                                       status_emoji_display_info: {
                                        connectOrCreate: {
                                             where: {
                                                  display_url_emoji_name: {
                                                        display_url: info.display_url!,
                                                        emoji_name: info.emoji_name!,
                                                  }
                                            },
                                            
                                        create: info
                                      }
                                    }
                                }))
                                }} : { status_emoji_display_info: { deleteMany: dbUser.profile?.status_emoji_display_info.map(info => ({
                                  id: info.id
                                })) }})
                             },
                         } },
                          ...(slackUser.enterprise_user ? {
                            enterprise_user: { connectOrCreate: {
                              where: {
                                id: slackUser.enterprise_user.id
                              },
                              create: {
                                id: slackUser.enterprise_user.id!,
                                is_admin: slackUser.enterprise_user.is_admin!,
                                enterprise_id: slackUser.enterprise_user.enterprise_id!,
                                enterprise_name: slackUser.enterprise_user.enterprise_name!,
                                is_owner: slackUser.enterprise_user.is_owner!,
                              }
                            }
                        }} : {enterprise_user: {
                          disconnect: true
                        }}),
                    }
                });
            } else {
                await prisma.user.create({
                    data: {
                       ...slackUser,
                        slack_id: slackUser.id!,
                        id: undefined,
                        ...(slackUser.updated ? {updated: new Date(slackUser.updated) } : { updated: undefined } ),
                        profile: { create: {
                            ...slackUser.profile!,
                            fields: (slackUser.profile?.fields || {}) as unknown as InputJsonValue,
                            status_emoji_display_info: {
                              create: slackUser.profile?.status_emoji_display_info?.map((info) => ({
                                       status_emoji_display_info: {
                                        connectOrCreate: {
                                             where: {
                                                  display_url_emoji_name: {
                                                        display_url: info.display_url!,
                                                        emoji_name: info.emoji_name!,
                                                  }
                                            },
                                            
                                        create: info
                                      }
                                    }
                                }))
                            }
                        }},
                        ...(slackUser.enterprise_user ? {
                            enterprise_user: { connectOrCreate: {
                              where: {
                                id: slackUser.enterprise_user.id
                              },
                              create: {
                                id: slackUser.enterprise_user.id!,
                                is_admin: slackUser.enterprise_user.is_admin!,
                                enterprise_id: slackUser.enterprise_user.enterprise_id!,
                                enterprise_name: slackUser.enterprise_user.enterprise_name!,
                                is_owner: slackUser.enterprise_user.is_owner!,
                              }
                            }
                        }} : {enterprise_user: undefined}),
                        } 
                    });
                }

                await prisma.profile

                return;
            });
            await Promise.all(syncUserPromises);
      
    }

    startApp = async () => {
        // Start your app
    //  await this.app.start(3001);

     this.app.logger.info('⚡️ Bolt app is running!');

     this.app.event('team_join', async ({ event, client, logger }) => {
       try {
          const slackUser = { ...event.user, deleted: undefined }
          delete slackUser.deleted;
          // Call chat.postMessage with the built-in client
          const result = await prisma.user.create({
                    data: {
                       ...slackUser,
                        slack_id: slackUser.id!,
                        id: undefined,
                        ...(slackUser.updated ? {updated: new Date(slackUser.updated) } : { updated: undefined } ),
                        profile: { create: {
                            ...slackUser.profile!,
                            fields: (slackUser.profile?.fields || {}) as unknown as InputJsonValue,
                            status_emoji_display_info: {
                              create: slackUser.profile?.status_emoji_display_info?.map((info) => ({
                                       status_emoji_display_info: {
                                        connectOrCreate: {
                                             where: {
                                                  display_url_emoji_name: {
                                                        display_url: info.display_url!,
                                                        emoji_name: info.emoji_name!,
                                                  }
                                            },
                                            
                                        create: info
                                      }
                                    }
                                }))
                            }
                        }},
                        ...(slackUser.enterprise_user ? {
                            enterprise_user: { connectOrCreate: {
                              where: {
                                id: slackUser.enterprise_user.id
                              },
                              create: slackUser.enterprise_user
                            }
                        }} : {enterprise_user: undefined}),
                        } 
                    });
          logger.info(result);
       }
       catch (error) {
         logger.error(error);
       }
     });

      this.app.event('user_change', async ({ event, client, logger }) => {
       try {
          const slackUser = { ...event.user, deleted: undefined };
          delete slackUser.deleted;
          // Call chat.postMessage with the built-in client
          const dbUser = await prisma.user.findUnique({
            include: {
                profile: {
                  include: {
                    status_emoji_display_info: true
                  }
                }
            },
            where: {
                slack_id: slackUser.id
            }
          }).catch(e => { throw Error(e) })
          let result;
          if (dbUser) {
            result = await prisma.user.update({
                    where: {
                        id: dbUser.id,
                    },
                    data: {
                        ...slackUser,
                        id: undefined,
                        ...(slackUser.updated ? {updated: new Date(slackUser.updated) } : { updated: undefined } ),
                        profile: { update: {
                            where: {
                                id: dbUser.profile?.id
                            },
                            data: {
                                ...slackUser.profile,
                                fields: (slackUser.profile?.fields || {}) as unknown as InputJsonValue,
                               ...(slackUser.profile?.status_emoji_display_info?.length ? { status_emoji_display_info: {
                                    create: slackUser.profile?.status_emoji_display_info?.map((info) => ({
                                       status_emoji_display_info: {
                                        connectOrCreate: {
                                             where: {
                                                  display_url_emoji_name: {
                                                        display_url: info.display_url!,
                                                        emoji_name: info.emoji_name!,
                                                  }
                                            },
                                            
                                        create: info
                                      }
                                    }
                                }))
                                }} : { status_emoji_display_info: { deleteMany: dbUser.profile?.status_emoji_display_info.map(info => ({
                                  id: info.id
                                })) }})
                             },
                            }},
                             ...(slackUser.enterprise_user ? {
                            enterprise_user: { connectOrCreate: {
                              where: {
                                id: slackUser.enterprise_user.id
                              },
                              create: slackUser.enterprise_user
                            }
                        }} : { enterprise_user: { disconnect: true } } ),
                    }
                });
            } else {
                result = await prisma.user.create({
                    data: {
                       ...slackUser,
                        slack_id: slackUser.id!,
                        id: undefined,
                        ...(slackUser.updated ? {updated: new Date(slackUser.updated) } : { updated: undefined } ),
                        profile: { create: {
                            ...slackUser.profile!,
                            fields: (slackUser.profile?.fields || {}) as unknown as InputJsonValue,
                            status_emoji_display_info: {
                              create: slackUser.profile?.status_emoji_display_info?.map((info) => ({
                                       status_emoji_display_info: {
                                        connectOrCreate: {
                                             where: {
                                                  display_url_emoji_name: {
                                                        display_url: info.display_url!,
                                                        emoji_name: info.emoji_name!,
                                                  }
                                            },
                                            
                                        create: info
                                      }
                                    }
                                }))
                            }
                        }},
                        ...(slackUser.enterprise_user ? {
                            enterprise_user: { connectOrCreate: {
                              where: {
                                id: slackUser.enterprise_user.id
                              },
                              create: slackUser.enterprise_user
                            }
                        }} : { enterprise_user: undefined }),
                        } 
                    });
            }
          logger.info(result);
       }
       catch (error) {
         logger.error(error);
       }
       
     });

    // Listen for users opening your App Home
  this.app.event('app_home_opened', async ({ event, client, logger }) => {
    try {
    // Call views.publish with the built-in client
    const result = await client.views.publish({
      // Use the user ID associated with the event
      user_id: event.user,
      view: {
        // Home tabs must be enabled in your app configuration page under "App Home"
        type: "home",
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "*Welcome home, <@" + event.user + "> :house:*"
            }
          },
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: "Learn how home tabs can be more useful and interactive <https://docs.slack.dev/surfaces/app-home|*in the documentation*>."
            }
          }
        ]
      }
    });

    logger.info(result);
  }
  catch (error) {
    logger.error(error);
  }
});
    }

}