import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { ZodValidationPipe } from 'nestjs-zod'
import { AppModule } from './app.module'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)
	app.enableShutdownHooks()
	app.useGlobalPipes(new ZodValidationPipe())
	app.useGlobalFilters(new AllExceptionsFilter())

	const configService = app.get(ConfigService)
	const port = configService.getOrThrow<number>('PORT')

	await app.listen(port)
}
void bootstrap()
