# Social Media Publishing Platform - Backend

A comprehensive backend application for a social media publishing platform that enables users to manage, schedule, and publish content across multiple social media platforms.

## 🚀 Technology Stack

- **Framework**: NestJS with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Caching**: Redis
- **Authentication**: JWT with refresh tokens
- **File Storage**: AWS S3 (configurable)
- **Queue System**: Bull Queue with Redis
- **Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest
- **Containerization**: Docker with docker-compose

## 📋 Features

### Core Features

- ✅ User authentication with JWT and refresh tokens
- ✅ Post creation and management
- ✅ Multi-platform publishing support
- ✅ Content scheduling system
- ✅ Media file management
- ✅ Analytics and reporting
- ✅ RESTful API with comprehensive documentation

### Supported Platforms

- Twitter/X
- Instagram
- Facebook
- LinkedIn
- TikTok
- YouTube

## 🏗️ Database Schema

The application uses MongoDB with the following main collections:

- **Users**: User accounts and profiles
- **SocialMediaAccounts**: Connected social media platform accounts
- **Posts**: Content posts with metadata
- **ScheduledPosts**: Scheduling information for posts
- **Media**: File uploads and media management
- **Analytics**: Performance metrics and engagement data
- **RefreshTokens**: JWT refresh token management

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 18+
- MongoDB 6+
- Redis 6+
- Docker & Docker Compose (optional)

### Environment Variables

Copy the `.env` file and update the following variables:

```bash
# Database
DATABASE_URL="mongodb://localhost:27017/social-media-platform"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-s3-bucket-name"

# Social Media API Keys (configure as needed)
TWITTER_API_KEY="your-twitter-api-key"
FACEBOOK_APP_ID="your-facebook-app-id"
# ... other platform credentials
```

### Local Development Setup

1. **Install dependencies**:

```bash
npm install
```

2. **Start MongoDB and Redis** (using Docker):

```bash
docker-compose up -d mongodb redis
```

3. **Generate Prisma client**:

```bash
npm run prisma:generate
```

4. **Seed the database** (optional):

```bash
npm run prisma:seed
```

5. **Start the development server**:

```bash
npm run start:dev
```

The application will be available at:

- API: http://localhost:3000/api
- Documentation: http://localhost:3000/api/docs

### Docker Setup

Run the entire application with Docker:

```bash
docker-compose up -d
```

This will start:

- MongoDB on port 27017
- Redis on port 6379
- NestJS API on port 3000

## 📚 API Documentation

The API documentation is automatically generated using Swagger and is available at `/api/docs` when running in development mode.

### Main API Endpoints

#### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

#### Posts Management

- `GET /api/posts` - Get all posts (paginated)
- `POST /api/posts` - Create a new post
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/schedule` - Schedule post for publishing
- `GET /api/posts/:id/analytics` - Get post analytics

#### Social Media Accounts

- `GET /api/accounts` - Get connected accounts
- `POST /api/accounts/connect/:platform` - Connect platform account
- `DELETE /api/accounts/:id` - Disconnect account

#### Media Management

- `POST /api/media/upload` - Upload media files
- `GET /api/media/:id` - Get media file
- `DELETE /api/media/:id` - Delete media file

## 🧪 Testing

Run the test suite:

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📊 Database Operations

### Prisma Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Push schema changes to database
npm run prisma:push

# Open Prisma Studio (database GUI)
npm run prisma:studio

# Seed database with sample data
npm run prisma:seed
```

## 🚀 Deployment

### Environment Variables for Production

Ensure all environment variables are properly set for production:

- Set strong, unique JWT secrets
- Configure production database connection
- Set up AWS S3 credentials
- Configure social media platform API keys
- Set `NODE_ENV=production`

### Docker Production Deployment

1. Build the production image:

```bash
docker build -t social-media-platform .
```

2. Run with production docker-compose:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🔒 Security Features

- JWT authentication with short-lived access tokens
- Secure HTTP-only cookies for refresh tokens
- Password hashing with bcrypt
- Helmet.js for security headers
- CORS configuration
- Input validation and sanitization
- Rate limiting (configurable)

## 🔄 Background Jobs

The application uses Bull Queue for background processing:

- Post scheduling and publishing
- Media processing and optimization
- Analytics data collection
- Email notifications
- Social media account synchronization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:

- Check the API documentation at `/api/docs`
- Review the GitHub issues
- Create a new issue with detailed information

## 🗺️ Roadmap

- [ ] Social media platform integrations
- [ ] Advanced analytics dashboard
- [ ] Team collaboration features
- [ ] Content templates and reusable components
- [ ] A/B testing for posts
- [ ] Advanced scheduling (best time to post)
- [ ] Webhook support for real-time updates
- [ ] Content approval workflows
