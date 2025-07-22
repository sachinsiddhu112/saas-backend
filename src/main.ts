import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import * as compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security middleware
  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());

  // Enable CORS
  app.enableCors({
    origin:
      process.env.NODE_ENV === 'production' ? ['https://yourdomain.com'] : true,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api');

  // Swagger documentation
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Social Media Publishing Platform API')
      .setDescription(
        `
        Comprehensive API for social media content management, publishing, and analytics.
        
        Features:
        - User authentication with JWT
        - Social media account management
        - Content creation and scheduling
        - Media file management
        - Analytics and performance tracking
        - Background job processing
        
        Authentication:
        - Register/Login to get access token
        - Use Bearer token for protected endpoints
        - Refresh tokens are handled via HTTP-only cookies
      `,
      )
      .setVersion('1.0.0')
      .setContact(
        'Social Media Platform API',
        'https://github.com/yourusername/social-media-platform',
        'support@yourdomain.com',
      )
      .setLicense('MIT', 'https://opensource.org/licenses/MIT')
      .addServer('http://localhost:3000', 'Development server')
      .addServer('https://api.yourdomain.com', 'Production server')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addCookieAuth('refreshToken', {
        type: 'apiKey',
        in: 'cookie',
        name: 'refreshToken',
        description: 'Refresh token stored in HTTP-only cookie',
      })
      .addTag(
        'Authentication',
        'User registration, login, and token management',
      )
      .addTag('Posts', 'Content creation, management, and publishing')
      .addTag(
        'Social Media Accounts',
        'Connect and manage social media platform accounts',
      )
      .addTag('Media Management', 'Upload, organize, and manage media files')
      .addTag('Analytics', 'Performance tracking and insights')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
      customSiteTitle: 'Social Media Platform API Documentation',
      customCss: `
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info .title { color: #3b82f6; }
      `,
    });
  }

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
