import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { validateEnv } from './config/env.validation'
import { CoursesModule } from './courses/courses.module'
import { EnrollmentsModule } from './enrollments/enrollments.module'
import { PrismaModule } from './prisma/prisma.module'
import { StudentsModule } from './students/students.module'

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			validate: validateEnv
		}),
		PrismaModule,
		StudentsModule,
		CoursesModule,
		EnrollmentsModule
	],
	controllers: [AppController],
	providers: [AppService]
})
export class AppModule {}
