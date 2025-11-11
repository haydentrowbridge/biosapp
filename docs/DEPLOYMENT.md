# Bios App - Deployment Guide

This guide covers deploying the Bios app to production.

## Architecture Overview

### Production Stack

**Backend:**
- Hosting: Railway, Render, or AWS EC2
- Database: Managed PostgreSQL (AWS RDS, Railway, etc.)
- File Storage: AWS S3
- CDN: CloudFront for video delivery

**Mobile:**
- iOS: Apple App Store (via Expo Application Services or native build)
- Android: Google Play Store (via Expo Application Services or native build)

## Backend Deployment

### Option 1: Railway (Recommended for Quick Deploy)

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway**
   ```bash
   railway login
   ```

3. **Initialize Project**
   ```bash
   cd backend
   railway init
   ```

4. **Add PostgreSQL Database**
   ```bash
   railway add postgresql
   ```

5. **Set Environment Variables**
   ```bash
   railway variables set JWT_SECRET=your-production-secret
   railway variables set JWT_REFRESH_SECRET=your-production-refresh-secret
   railway variables set NODE_ENV=production
   ```

6. **Deploy**
   ```bash
   railway up
   ```

7. **Run Migrations**
   ```bash
   railway run npx prisma migrate deploy
   ```

### Option 2: Render

1. **Create New Web Service** on Render dashboard

2. **Connect GitHub Repository**

3. **Configure Build Settings:**
   - Build Command: `cd backend && npm install && npx prisma generate`
   - Start Command: `cd backend && npm start`

4. **Add PostgreSQL Database** from Render dashboard

5. **Set Environment Variables** in Render dashboard:
   - `DATABASE_URL` (auto-set by Render)
   - `JWT_SECRET`
   - `JWT_REFRESH_SECRET`
   - `NODE_ENV=production`
   - `PORT` (auto-set by Render)

6. **Deploy** - Render auto-deploys on git push

### Option 3: AWS EC2 + RDS

1. **Set up RDS PostgreSQL Database**

2. **Launch EC2 Instance** (Ubuntu 22.04 recommended)

3. **Install Node.js on EC2:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Clone Repository**
   ```bash
   git clone <repo-url>
   cd biosapp/backend
   npm install
   ```

5. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

6. **Run Migrations**
   ```bash
   npx prisma migrate deploy
   ```

7. **Set up Process Manager (PM2)**
   ```bash
   sudo npm install -g pm2
   pm2 start src/server.js --name bios-api
   pm2 startup
   pm2 save
   ```

8. **Configure Nginx** as reverse proxy

9. **Set up SSL** with Let's Encrypt

## File Storage Setup (AWS S3)

### 1. Create S3 Bucket

```bash
aws s3 mb s3://bios-content-production
```

### 2. Configure CORS

Create `cors.json`:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

Apply CORS:
```bash
aws s3api put-bucket-cors --bucket bios-content-production --cors-configuration file://cors.json
```

### 3. Create IAM User for Backend

1. Create IAM user with S3 access
2. Save Access Key ID and Secret Access Key
3. Add to backend environment variables:
   ```
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   AWS_BUCKET_NAME=bios-content-production
   AWS_REGION=us-east-1
   ```

### 4. Update Backend Code

The backend is already configured for S3. Just add the multer-s3 package:

```bash
cd backend
npm install multer-s3 aws-sdk
```

## Mobile App Deployment

### Using Expo Application Services (EAS)

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**
   ```bash
   eas login
   ```

3. **Configure EAS**
   ```bash
   cd mobile
   eas build:configure
   ```

4. **Update API URL** in `mobile/src/constants/config.js`:
   ```javascript
   export const API_URL = __DEV__
     ? 'http://localhost:3000/api/v1'
     : 'https://your-production-api.com/api/v1';
   ```

5. **Build for iOS**
   ```bash
   eas build --platform ios
   ```

6. **Build for Android**
   ```bash
   eas build --platform android
   ```

7. **Submit to App Stores**
   ```bash
   eas submit --platform ios
   eas submit --platform android
   ```

### Native Build (Alternative)

If you need more control, eject from Expo:

```bash
cd mobile
expo eject
```

Then follow standard React Native build processes for iOS and Android.

## Environment Variables Checklist

### Backend Production Environment

```env
# Required
DATABASE_URL=postgresql://...
JWT_SECRET=strong-random-secret
JWT_REFRESH_SECRET=strong-random-secret
NODE_ENV=production

# File Storage (if using S3)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_BUCKET_NAME=bios-content-production
AWS_REGION=us-east-1

# Optional
PORT=3000
ALLOWED_ORIGINS=https://yourdomain.com
ESV_API_KEY=your-esv-api-key
```

### Mobile Production Build

Update `mobile/src/constants/config.js`:

```javascript
export const API_URL = 'https://api.yourdomain.com/api/v1';
```

## Post-Deployment Tasks

### 1. Database Seeding

Seed production database with initial content:

```bash
# On your deployment platform
npx prisma db seed
```

Or manually via Prisma Studio:
```bash
npx prisma studio --browser none
```

### 2. Create Admin User

Either use seed script or create manually:

```bash
curl -X POST https://api.yourdomain.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "secure-password",
    "firstName": "Admin",
    "lastName": "User",
    "role": "ADMIN"
  }'
```

Then manually update user role to ADMIN in database.

### 3. Add Scripture Content

Integrate with ESV API or manually add scripture verses via API.

### 4. Set Up Monitoring

**Backend Monitoring:**
- Set up error tracking (Sentry, LogRocket)
- Monitor API performance (New Relic, DataDog)
- Set up uptime monitoring (UptimeRobot, Pingdom)

**Mobile Monitoring:**
- Expo Analytics (built-in)
- Crashlytics for crash reporting
- Firebase Analytics

### 5. Configure CDN

For video content delivery:
- Set up CloudFront distribution
- Point to S3 bucket
- Update video URLs to use CloudFront domain

## Security Checklist

- [ ] Strong JWT secrets (64+ random characters)
- [ ] HTTPS enforced on backend
- [ ] Database credentials secured
- [ ] S3 bucket access restricted to backend IAM user
- [ ] CORS properly configured
- [ ] Rate limiting enabled on API
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (Prisma handles this)
- [ ] XSS protection
- [ ] Regular dependency updates

## Scaling Considerations

### Database

- **Connection Pooling**: Use PgBouncer for PostgreSQL
- **Read Replicas**: For read-heavy operations
- **Caching**: Redis for frequently accessed data

### API

- **Load Balancer**: Distribute traffic across multiple instances
- **Horizontal Scaling**: Add more backend instances as needed
- **API Gateway**: Consider AWS API Gateway or similar

### Storage

- **CDN**: CloudFront for global content delivery
- **Video Transcoding**: AWS MediaConvert for different quality levels
- **Thumbnail Generation**: Lambda functions for on-demand generation

## Backup Strategy

### Database Backups

**Automated:**
- Most managed database services provide automated backups
- Ensure retention period is set (30 days recommended)

**Manual:**
```bash
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

### File Storage Backups

Enable S3 versioning:
```bash
aws s3api put-bucket-versioning --bucket bios-content-production \
  --versioning-configuration Status=Enabled
```

## Rollback Procedure

### Backend Rollback

1. **Railway/Render**: Use dashboard to rollback to previous deployment

2. **EC2**:
   ```bash
   git checkout <previous-commit>
   npm install
   pm2 restart bios-api
   ```

3. **Database Rollback**:
   ```bash
   npx prisma migrate resolve --rolled-back <migration-name>
   ```

### Mobile App Rollback

- Cannot rollback published app stores immediately
- Prepare hotfix and expedite review process
- Consider over-the-air updates with Expo Updates

## Monitoring & Logs

### Backend Logs

**Production Logging:**
```bash
# PM2
pm2 logs bios-api

# Railway
railway logs

# Render
View in dashboard
```

### Mobile Logs

**Expo:**
```bash
expo diagnostics
```

**Sentry Integration** for crash reporting

## Support & Maintenance

### Regular Maintenance Tasks

- [ ] Weekly dependency updates
- [ ] Monthly security audits
- [ ] Quarterly database optimization
- [ ] Regular backup verification
- [ ] Performance monitoring reviews

### Update Cycle

1. Test updates in staging environment
2. Deploy to production during low-traffic hours
3. Monitor for issues
4. Rollback if critical issues detected

## Cost Optimization

### Backend

- **Railway**: ~$5-20/month for small scale
- **Render**: Free tier available, ~$7/month for production
- **AWS**: Variable, use cost calculator

### Database

- **Railway/Render**: Included in hosting
- **AWS RDS**: ~$15-50/month depending on size

### Storage

- **S3**: ~$0.023 per GB
- **CloudFront**: ~$0.085 per GB transferred

### Mobile

- **EAS Build**: Free tier available, ~$29/month for unlimited builds
- **App Store**: $99/year (iOS), $25 one-time (Android)

## Next Steps

After deployment:

1. Monitor initial user feedback
2. Track analytics and usage patterns
3. Iterate on features based on data
4. Plan scaling strategy
5. Build out admin dashboard
6. Implement push notifications
7. Add social features (sharing, comments)
8. Build content moderation tools

## Resources

- [Expo Deployment Guide](https://docs.expo.dev/deploy/build-project/)
- [Prisma Production Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [Railway Deployment](https://docs.railway.app/)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
