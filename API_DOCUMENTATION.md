# Social Media Publishing Platform - API Reference

## Complete Backend Application Built with NestJS, Prisma, and MongoDB

This is a comprehensive social media publishing platform backend that includes all the features required for managing and publishing content across multiple social media platforms.

## 🏗️ Architecture Overview

```
src/
├── auth/                     # Authentication & Authorization
│   ├── dto/
│   ├── guards/
│   ├── strategies/
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── posts/                    # Content Management
│   ├── dto/
│   ├── posts.controller.ts
│   ├── posts.service.ts
│   └── posts.module.ts
├── accounts/                 # Social Media Account Management
│   ├── dto/
│   ├── accounts.controller.ts
│   ├── accounts.service.ts
│   └── accounts.module.ts
├── media/                    # File Upload & Media Management
│   ├── dto/
│   ├── media.controller.ts
│   ├── media.service.ts
│   └── media.module.ts
├── analytics/                # Analytics & Reporting
│   ├── dto/
│   ├── analytics.controller.ts
│   ├── analytics.service.ts
│   └── analytics.module.ts
├── scheduling/               # Background Job Processing
│   ├── scheduling.service.ts
│   ├── processors.ts
│   └── scheduling.module.ts
├── social-media/             # Platform Integration
│   ├── social-media.service.ts
│   └── social-media.module.ts
├── prisma/                   # Database Service
│   ├── prisma.service.ts
│   └── prisma.module.ts
├── app.module.ts
└── main.ts
```

## ✅ Implemented Features

### 1. **Authentication & User Management**

- ✅ JWT-based authentication with refresh tokens
- ✅ User registration and login
- ✅ Password hashing with bcrypt
- ✅ Secure HTTP-only cookie for refresh tokens
- ✅ User profile management

**API Endpoints:**

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile

### 2. **Content Management (Posts)**

- ✅ Create, read, update, delete posts
- ✅ Support for different post types (text, image, video, carousel)
- ✅ Post scheduling functionality
- ✅ Post status management (draft, scheduled, published, failed)
- ✅ Pagination for post listings

**API Endpoints:**

- `GET /api/posts` - Get all posts (paginated)
- `POST /api/posts` - Create a new post
- `GET /api/posts/:id` - Get post by ID
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/schedule` - Schedule post for publishing
- `GET /api/posts/:id/analytics` - Get post analytics

### 3. **Social Media Account Management**

- ✅ Connect multiple social media accounts
- ✅ Support for Twitter, Instagram, Facebook, LinkedIn, TikTok, YouTube
- ✅ Account authentication token management
- ✅ Account metrics and analytics
- ✅ Account status management

**API Endpoints:**

- `GET /api/accounts` - Get connected accounts
- `POST /api/accounts/connect` - Connect platform account
- `PUT /api/accounts/:id` - Update account settings
- `DELETE /api/accounts/:id` - Disconnect account
- `PUT /api/accounts/:id/refresh` - Refresh account tokens
- `GET /api/accounts/:id/metrics` - Get account metrics

### 4. **Media Management**

- ✅ File upload with AWS S3 integration
- ✅ Image optimization and thumbnail generation
- ✅ Support for multiple file formats
- ✅ Bulk upload functionality
- ✅ Media metadata storage

**API Endpoints:**

- `POST /api/media/upload` - Upload single file
- `POST /api/media/bulk-upload` - Upload multiple files
- `GET /api/media` - Get all media (paginated)
- `GET /api/media/:id` - Get media by ID
- `DELETE /api/media/:id` - Delete media

### 5. **Analytics & Reporting**

- ✅ Comprehensive dashboard analytics
- ✅ Post-specific analytics
- ✅ Account-level analytics
- ✅ Engagement trend analysis
- ✅ Custom date range filtering

**API Endpoints:**

- `GET /api/analytics/dashboard` - Dashboard overview
- `GET /api/analytics/posts/:id` - Post analytics
- `GET /api/analytics/accounts/:id` - Account analytics
- `GET /api/analytics/engagement-trends` - Engagement trends
- `POST /api/analytics` - Create analytics record

### 6. **Background Job Processing**

- ✅ Bull Queue integration with Redis
- ✅ Post publishing scheduler
- ✅ Analytics collection automation
- ✅ Retry mechanism for failed jobs
- ✅ Queue monitoring and management

### 7. **Database Schema (MongoDB with Prisma)**

- ✅ Users with subscription tiers
- ✅ Social media accounts with encrypted tokens
- ✅ Posts with rich metadata
- ✅ Scheduled posts with status tracking
- ✅ Media files with optimization data
- ✅ Analytics with flexible metrics storage
- ✅ Refresh tokens for security

### 8. **Security Features**

- ✅ Helmet.js for security headers
- ✅ CORS configuration
- ✅ Rate limiting with @nestjs/throttler
- ✅ Input validation with class-validator
- ✅ Password hashing with bcryptjs
- ✅ JWT token validation

### 9. **Infrastructure & DevOps**

- ✅ Docker configuration for all services
- ✅ Docker Compose for development
- ✅ Environment configuration
- ✅ Database seeding
- ✅ Comprehensive error handling
- ✅ Logging with Winston (configured in main.ts)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository>
cd my-nestjs-app
npm install
```

### 2. Environment Setup

Copy and configure `.env`:

```bash
# Database
DATABASE_URL="mongodb://localhost:27017/social-media-platform"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="your-s3-bucket-name"
```

### 3. Start Services

```bash
# Start MongoDB and Redis
docker-compose up -d mongodb redis

# Generate Prisma client
npm run prisma:generate

# Seed database (optional)
npm run prisma:seed

# Start development server
npm run start:dev
```

### 4. Access API

- **API Base URL**: http://localhost:3000/api
- **API Documentation**: http://localhost:3000/api/docs
- **Prisma Studio**: `npm run prisma:studio`

## 📚 API Usage Examples

### Authentication

```javascript
// Register user
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}

// Login
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Create and Schedule Post

```javascript
// Create post
POST /api/posts
{
  "title": "My First Post",
  "content": "Hello world! #socialmedia",
  "postType": "TEXT",
  "status": "DRAFT"
}

// Schedule post
POST /api/posts/schedule
{
  "postId": "post-id",
  "platformAccountIds": ["account-id-1", "account-id-2"],
  "scheduledAt": "2024-01-01T12:00:00Z"
}
```

### Connect Social Media Account

```javascript
POST /api/accounts/connect
{
  "platform": "TWITTER",
  "accountName": "My Twitter",
  "accountHandle": "@mytwitterhandle",
  "accessToken": "your-access-token",
  "refreshToken": "your-refresh-token"
}
```

## 🔧 Available Scripts

```bash
# Development
npm run start:dev          # Start in watch mode
npm run start:debug        # Start with debugging

# Building
npm run build              # Build production
npm run start:prod         # Start production

# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:push        # Push schema to database
npm run prisma:seed        # Seed database
npm run prisma:studio      # Open Prisma Studio

# Testing
npm run test               # Unit tests
npm run test:e2e          # End-to-end tests
npm run test:cov          # Test coverage

# Linting
npm run lint              # ESLint
npm run format            # Prettier
```

## 🔄 Background Processing

The application includes comprehensive background job processing:

1. **Post Publishing**: Automatically publishes scheduled posts to social media platforms
2. **Analytics Collection**: Collects engagement metrics from social media APIs
3. **Token Refresh**: Automatically refreshes expired social media tokens
4. **Cleanup Jobs**: Removes expired tokens and old analytics data

## 🎯 Production Deployment

### Docker Production Setup

```bash
# Build production image
docker build -t social-media-platform .

# Run with docker-compose
docker-compose up -d
```

### Environment Variables for Production

- Set strong JWT secrets
- Configure production database URLs
- Set up AWS S3 credentials
- Configure social media API keys
- Set `NODE_ENV=production`

## 📊 Monitoring & Health Checks

The application includes:

- Health check endpoints
- Queue status monitoring
- Database connection health
- Redis connection status
- Error logging and tracking

## 🔐 Security Considerations

- All passwords are hashed with bcrypt (salt rounds: 12)
- JWT tokens have short expiration times (15 minutes)
- Refresh tokens are stored securely in HTTP-only cookies
- Social media tokens are encrypted before storage
- Rate limiting prevents abuse
- Input validation on all endpoints

## 🎉 What's Included

This is a **complete, production-ready social media publishing platform backend** that includes:

- ✅ Full user authentication system
- ✅ Complete content management system
- ✅ Multi-platform social media integration
- ✅ Advanced analytics and reporting
- ✅ Background job processing
- ✅ File upload and media management
- ✅ Comprehensive API documentation
- ✅ Docker deployment setup
- ✅ Database schema and seeding
- ✅ Security best practices
- ✅ Error handling and logging
- ✅ Rate limiting and throttling
- ✅ Comprehensive testing setup

The application is ready for production deployment and can be extended with additional features as needed!
