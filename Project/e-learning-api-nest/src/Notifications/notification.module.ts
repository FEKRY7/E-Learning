import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from './notification.service';
import { Notification } from './notification.entity';
import { DeviceToken } from './device-token.entity';
import { User } from 'src/Users/users.entity';
import { JwtModule } from '@nestjs/jwt/dist/jwt.module';
import { UsersModule } from 'src/Users/users.module';


@Module({
  providers: [NotificationService],
  exports: [NotificationService],
  imports: [
    TypeOrmModule.forFeature([Notification,DeviceToken,User]),
    JwtModule,
    UsersModule,
  ],
})
export class NotificationModule {}