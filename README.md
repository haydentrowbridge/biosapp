# Bios - Christian Social Media App

## Overview

Bios is a curated Christian social media platform designed to deliver high-quality theological content from verified pastors and theologians. The app features an interactive scroll-style feed that intelligently intersperses scripture verses and prayer prompts based on viewing patterns.

## Core Features

- **Curated Content**: Only approved pastors and theologians can post content
- **Intelligent Feed**: Video content in a swipeable, scroll-style format
- **Contextual Scripture**: Algorithm-driven scripture verses every ~5 swipes based on viewing patterns
- **Prayer Prompts**: Interactive prayer suggestions related to watched content
- **Role-Based Access**: Admin approval system for content creators

## Tech Stack

### Mobile App
- **Framework**: React Native with Expo
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation
- **Video Player**: React Native Video / Expo AV
- **UI Components**: React Native Paper / NativeBase

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT + bcrypt
- **File Storage**: AWS S3 (or local for development)
- **API Documentation**: Swagger/OpenAPI

### Additional Services
- **Scripture API**: ESV API or Bible API
- **Content Moderation**: Manual approval system
- **Analytics**: Custom tracking for content patterns

## Project Structure

```
biosapp/
├── mobile/                 # React Native mobile app
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── screens/       # App screens
│   │   ├── navigation/    # Navigation setup
│   │   ├── services/      # API calls
│   │   ├── store/         # Redux store
│   │   └── utils/         # Helper functions
│   ├── assets/            # Images, fonts, etc.
│   └── app.json           # Expo config
├── backend/               # Node.js backend
│   ├── src/
│   │   ├── controllers/   # Route controllers
│   │   ├── models/        # Database models
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth, validation, etc.
│   │   ├── services/      # Business logic
│   │   └── utils/         # Helper functions
│   ├── prisma/            # Database schema
│   └── package.json
└── docs/                  # Documentation
```

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- PostgreSQL database
- AWS account (for production file storage)

### Installation

1. Clone the repository
```bash
git clone <repo-url>
cd biosapp
```

2. Set up backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npx prisma generate
npx prisma migrate dev
npm run dev
```

3. Set up mobile app
```bash
cd mobile
npm install
npm start
```

## Development Roadmap

- [x] Project setup and architecture
- [ ] Backend API development
  - [ ] User authentication
  - [ ] Video upload and management
  - [ ] Content approval system
  - [ ] Algorithm for content tracking
- [ ] Mobile app development
  - [ ] Video feed with swipe functionality
  - [ ] Scripture and prayer prompt UI
  - [ ] User profiles and settings
- [ ] Testing and QA
- [ ] Deployment setup

## API Endpoints (Planned)

### Authentication
- `POST /api/auth/register` - Register new user (pending approval)
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/pending` - Get pending approvals (admin)
- `PUT /api/users/:id/approve` - Approve user (admin)

### Content
- `GET /api/videos/feed` - Get personalized video feed
- `POST /api/videos` - Upload video (creators only)
- `GET /api/videos/:id` - Get video details
- `POST /api/videos/:id/view` - Track video view
- `POST /api/videos/:id/like` - Like video

### Scripture & Prayers
- `GET /api/scripture/contextual` - Get contextual scripture based on viewing history
- `GET /api/prayers/prompts` - Get prayer prompts based on content

## License

Proprietary - All rights reserved

## Contact

For questions or support, please contact the development team.
