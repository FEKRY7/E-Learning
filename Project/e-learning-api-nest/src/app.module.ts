import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { User } from './Users/users.entity';
import { Token } from './Token/token.entity';
import { Document } from './Document/document.entity';
import { Notification } from './Notifications/notification.entity';
import { UsersModule } from './Users/users.module';
import { TokenModule } from './Token/token.module';
import { CloudinaryModule } from './Cloudinary/cloudinary.module';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { DeviceToken } from './Notifications/device-token.entity';
import { WalletModule } from './Wallet/wallet.module';
import { VideosModule } from './Video/video.module';
import { SectionssModule } from './Section/section.module';
import { QuizsModule } from './Quiz/quiz.module';
import { QuestionModule } from './Question/question.module';
import { PaymentsModule } from './Payment/payment.module';
import { NotificationModule } from './Notifications/notification.module';
import { NotesModule } from './Note/note.module';
import { LevelsModule } from './Level/level.module';
import { LessonsModule } from './Lesson/lesson.module';
import { EnrollmentsModule } from './Enrollment/enrollment.module';
import { DocumentsModule } from './Document/document.module';
import { CourseModule } from './Course/course.module';
import { CouponsModule } from './Coupon/coupon.module';
import { CategorysModule } from './Category/category.module';
import { AnswersModule } from './Answer/answer.module';
import { MailModule } from './mail/mail.module';
import { Wallet } from './Wallet/wallet.entity';
import { Answer } from './Answer/answer.entity';
import { Category } from './Category/category.entity';
import { Coupon } from './Coupon/coupon.entity';
import { Course } from './Course/course.entity';
import { Enrollment } from './Enrollment/enrollment.entity';
import { Lesson } from './Lesson/lesson.entity';
import { Level } from './Level/level.entity';
import { Note } from './Note/note.entity';
import { Payment } from './Payment/payment.entity';
import { Question } from './Question/question.entity';
import { QuizResult } from './Quiz/quiz-result.entity';
import { Quiz } from './Quiz/quiz.entity';
import { Section } from './Section/section.entity';
import { Video } from './Video/video.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env.development',
    }),
    CacheModule.registerAsync({
      useFactory: async () => ({
        store: await redisStore({
          socket: {
            host: 'localhost',
            port: 6379,
          },
          ttl: 3600,
        }),

      }), 
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      port: parseInt(process.env.DB_PORT, 10),
      host: 'localhost',
      database: process.env.DB_DATABASE,
      synchronize: true, 
      entities: [
        Token,
        User,
        Answer, 
        Category,
        Coupon,
        Course,
        Document,
        Enrollment,
        Lesson,
        Level,
        Note,    
        DeviceToken,
        Notification,
        Payment,
        Question,
        QuizResult,
        Quiz,
        Section,
        Video,
        Wallet,
      ],
    }),
    TokenModule,
    UsersModule,
    CloudinaryModule,
    MailModule,
    AnswersModule,
    CategorysModule,
    CouponsModule,
    CourseModule,
    DocumentsModule,
    EnrollmentsModule,
    LessonsModule,
    LevelsModule,
    NotesModule,
    NotificationModule,
    PaymentsModule,
    QuestionModule,
    QuizsModule,
    SectionssModule,
    VideosModule,
    WalletModule,
  ],
})
export class AppModule { }
 