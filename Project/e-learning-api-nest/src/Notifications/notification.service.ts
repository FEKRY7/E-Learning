import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeviceToken } from './device-token.entity';
import { Notification } from './notification.entity';
import { readFileSync } from 'fs';
import { CreateNotificationDto } from './dtos/create-notification.dto';
import { User } from 'src/Users/users.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(DeviceToken)
    private deviceTokenRepo: Repository<DeviceToken>,

    @InjectRepository(Notification)
    private notificationRepo: Repository<Notification>,

  ) {

    const serviceAccount = JSON.parse(
      readFileSync('src/config/serviceAccountKey.json', 'utf8'),
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  }

  public async sendToUser(
    userId: number,
    createNotificationDto: CreateNotificationDto,
  ) {
    const { title, body } = createNotificationDto;

    const tokens = await this.deviceTokenRepo.find({
      where: { user: { id: userId } },
    });

    if (tokens.length > 0) {
      const messages = tokens.map((device) => ({
        notification: { title, body },
        token: device.token,
      }));
      await admin.messaging().sendEach(messages);
    }

    await this.notificationRepo
      .createQueryBuilder()
      .insert()
      .into(Notification)
      .values({
        title,
        body,
        user: { id: userId },
      })
      .execute();
  }

}
