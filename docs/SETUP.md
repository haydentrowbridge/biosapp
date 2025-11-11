# Bios App - Setup Guide

This guide will help you set up the Bios Christian social media app for development.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ and npm
- **PostgreSQL** 14+ database
- **Expo CLI**: `npm install -g expo-cli`
- **Git**

## Project Structure

```
biosapp/
├── backend/          # Node.js/Express API
├── mobile/           # React Native mobile app
└── docs/            # Documentation
```

## Backend Setup

### 1. Navigate to Backend Directory

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure the following:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/bios_db?schema=public"

# JWT (generate secure random strings)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production

# Other settings (optional for development)
PORT=3000
NODE_ENV=development
```

### 4. Set Up Database

Create the PostgreSQL database:

```bash
createdb bios_db
```

Run Prisma migrations:

```bash
npx prisma migrate dev
```

Generate Prisma client:

```bash
npx prisma generate
```

### 5. Seed Database (Optional)

Populate the database with sample data:

```bash
node prisma/seed.js
```

This creates:
- Admin user: `admin@bios.app` / `admin123456`
- Sample pastors/creators
- Sample videos
- Scripture verses and prayer prompts

### 6. Start Backend Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### 7. Verify Backend

Visit `http://localhost:3000/health` - you should see:

```json
{"status": "ok", "timestamp": "..."}
```

## Mobile App Setup

### 1. Navigate to Mobile Directory

```bash
cd mobile
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API URL

Edit `mobile/src/constants/config.js` if your backend is not running on `localhost:3000`:

```javascript
export const API_URL = __DEV__
  ? 'http://YOUR_IP:3000/api/v1'  // Change if needed
  : 'https://api.bios.app/api/v1';
```

**Note**: For Android emulator, use `10.0.2.2` instead of `localhost`.
For iOS simulator, `localhost` works fine.

### 4. Start Expo Development Server

```bash
npm start
```

### 5. Run on Device/Emulator

- **iOS**: Press `i` in the Expo CLI or scan QR code with Camera app
- **Android**: Press `a` in the Expo CLI or scan QR code with Expo Go app
- **Web**: Press `w` in the Expo CLI

## Development Workflow

### Running Both Backend and Mobile

From the root directory:

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Mobile
cd mobile && npm start
```

### Database Management

View and edit database with Prisma Studio:

```bash
cd backend
npx prisma studio
```

This opens a browser-based GUI at `http://localhost:5555`

### Making Database Changes

1. Edit `backend/prisma/schema.prisma`
2. Create migration:
   ```bash
   npx prisma migrate dev --name description_of_change
   ```
3. Prisma Client is automatically regenerated

## Testing the App

### 1. Register a New Account

- Open the mobile app
- Tap "Sign Up"
- Fill in the form:
  - For viewers: Select "Viewer" account type
  - For creators: Select "Creator/Pastor" (requires admin approval)

### 2. Login with Seed Data

Use one of the seeded accounts:

```
User: user@example.com / user123456
Pastor: john.piper@bios.app / password123
Admin: admin@bios.app / admin123456
```

### 3. Test Video Feed

- Swipe up/down to navigate videos
- Every 5 videos, scripture or prayer prompts appear
- Like, comment, and share videos

### 4. Admin Approval (for Creators)

1. Login as admin
2. Use API endpoint to view pending users:
   ```bash
   curl http://localhost:3000/api/v1/users/pending \
     -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```
3. Approve users via API

## Troubleshooting

### Backend Issues

**Database connection error:**
- Verify PostgreSQL is running: `psql -l`
- Check DATABASE_URL in `.env`
- Ensure database exists: `createdb bios_db`

**Port already in use:**
- Change PORT in `.env` file
- Or kill process using port 3000:
  ```bash
  lsof -ti:3000 | xargs kill
  ```

### Mobile App Issues

**Cannot connect to API:**
- Check API_URL in `mobile/src/constants/config.js`
- For Android emulator, use `http://10.0.2.2:3000/api/v1`
- For physical device, use your computer's IP address
- Ensure backend is running

**Expo Go not working:**
- Clear Expo cache: `expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**Video not playing:**
- Sample URLs in seed data are placeholders
- Replace with real video URLs for testing

## Next Steps

1. **Upload Real Content**: Replace sample video URLs with actual content
2. **Configure File Storage**: Set up AWS S3 or similar for video hosting
3. **Scripture API**: Integrate ESV API or Bible API for dynamic scripture
4. **Push Notifications**: Set up for user engagement
5. **Analytics**: Add analytics tracking
6. **Testing**: Write unit and integration tests

## Additional Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Navigation](https://reactnavigation.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/)

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review the API documentation in README.md
3. Check logs for error messages
4. Search existing GitHub issues (if repository is public)
