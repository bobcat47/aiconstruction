# 🚀 Firebase Deployment Guide

This guide walks you through deploying the AI-Driven Construction Hub to Firebase.

## 📋 Prerequisites

1. **Firebase Account**: Sign up at [firebase.google.com](https://firebase.google.com)
2. **Firebase CLI**: Install globally
   ```bash
   npm install -g firebase-tools
   ```
3. **Google Cloud Project**: Create one in the [Google Cloud Console](https://console.cloud.google.com)

## 🔧 Setup Instructions

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project"
3. Enter project name: `aiconstruction-hub` (or your preferred name)
4. Enable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Initialize Firebase in Your Project

```bash
cd /path/to/aiconstruction

# Login to Firebase
firebase login

# Initialize Firebase (if not already done)
firebase init
```

During initialization:
- Select **Hosting** (and optionally Firestore, Functions)
- Choose your Firebase project
- Set public directory to: `app/frontend/dist`
- Configure as single-page app: **Yes**
- Set up automatic builds: **No** (we'll use GitHub Actions)

### Step 3: Update Firebase Configuration

The project already includes pre-configured Firebase files:

- `.firebaserc` - Project configuration
- `firebase.json` - Hosting and services configuration
- `firestore.rules` - Database security rules
- `firestore.indexes.json` - Database indexes

Update `.firebaserc` with your project ID:
```json
{
  "projects": {
    "default": "your-firebase-project-id"
  }
}
```

### Step 4: Configure Environment Variables

Create a `.env` file in `app/frontend/`:
```bash
cd app/frontend
cp .env.example .env
```

Edit `.env` with your production values:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=https://your-backend-api.com
```

### Step 5: Build and Deploy

```bash
# Navigate to frontend
cd app/frontend

# Install dependencies
pnpm install

# Build for production
pnpm run build

# Deploy to Firebase
cd ../..
firebase deploy
```

Your app will be live at: `https://your-project-id.web.app`

## 🤖 Automated Deployment with GitHub Actions

### Step 1: Add Firebase Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Navigate to **IAM & Admin** > **Service Accounts**
4. Create a new service account:
   - Name: `github-actions-deployer`
   - Role: `Firebase Admin` or `Editor`
5. Create a key (JSON format)
6. Download the JSON key file

### Step 2: Add GitHub Secrets

In your GitHub repository:
1. Go to **Settings** > **Secrets and variables** > **Actions**
2. Add the following secrets:

| Secret Name | Value |
|------------|-------|
| `GCP_SA_KEY` | The entire JSON content of the service account key |
| `VITE_API_URL` | Your backend API URL |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

### Step 3: Push to Main Branch

The GitHub Actions workflow (`.github/workflows/deploy.yml`) will automatically:
1. Build the frontend on every push to `main`
2. Deploy to Firebase Hosting

```bash
git add .
git commit -m "Setup Firebase deployment"
git push origin main
```

## 🔥 Backend Deployment Options

The FastAPI backend requires a separate deployment. Here are recommended options:

### Option 1: Render (Recommended for simplicity)

1. Go to [render.com](https://render.com)
2. Create a new Web Service
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python main.py`
   - **Root Directory**: `app/backend`
5. Add environment variables from `.env.example`

### Option 2: Railway

1. Go to [railway.app](https://railway.app)
2. New Project > Deploy from GitHub repo
3. Add PostgreSQL database
4. Configure environment variables

### Option 3: Fly.io

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
fly auth login

# Launch app
cd app/backend
fly launch

# Deploy
fly deploy
```

### Option 4: AWS Lambda (Serverless)

The backend includes `lambda_handler.py` for AWS Lambda deployment:

1. Install Serverless Framework:
   ```bash
   npm install -g serverless
   ```

2. Create `serverless.yml`:
   ```yaml
   service: aiconstruction-api
   
   provider:
     name: aws
     runtime: python3.10
     region: us-east-1
     environment:
       DATABASE_URL: ${env:DATABASE_URL}
       SECRET_KEY: ${env:SECRET_KEY}
   
   functions:
     api:
       handler: lambda_handler.handler
       events:
         - http:
             path: /{proxy+}
             method: ANY
             cors: true
   ```

3. Deploy:
   ```bash
   serverless deploy
   ```

## 🌐 Custom Domain Setup

### Firebase Hosting Custom Domain

1. In Firebase Console, go to **Hosting**
2. Click **Add custom domain**
3. Enter your domain (e.g., `aiconstruction.com`)
4. Follow the DNS verification steps
5. Add the provided A records to your DNS provider

### SSL Certificate

Firebase automatically provisions and renews SSL certificates for custom domains.

## 📊 Monitoring & Analytics

### Firebase Analytics

1. Enable Analytics in Firebase Console
2. Add the tracking ID to your frontend environment variables
3. Track custom events:
   ```typescript
   import { logEvent } from 'firebase/analytics';
   
   logEvent(analytics, 'page_view', {
     page_title: 'Worker Portal',
     page_location: '/worker-portal'
   });
   ```

### Performance Monitoring

1. Enable Performance Monitoring in Firebase Console
2. The SDK is automatically included via Firebase Hosting

## 🔒 Security Considerations

### Hosting Security Headers

Already configured in `firebase.json`:
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block

### CORS Configuration

Ensure your backend allows requests from your Firebase domain:

```python
# In backend/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-project-id.web.app",
        "https://your-custom-domain.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 🧪 Testing Deployment

### Local Testing

```bash
# Build frontend
cd app/frontend
pnpm run build

# Serve locally
cd ../..
firebase serve
```

Visit `http://localhost:5000` to test locally.

### Staging Environment

Create a separate Firebase project for staging:

```bash
# Use Firebase project aliases
firebase use --add staging
firebase deploy --project staging
```

## 🔄 Rollback

If you need to rollback to a previous version:

1. Go to Firebase Console > Hosting
2. Click on **Release History**
3. Find the version you want to restore
4. Click the three dots > **Rollback**

## 🆘 Troubleshooting

### Build Failures

1. Check Node.js version (18+ required):
   ```bash
   node --version
   ```

2. Clear pnpm cache:
   ```bash
   pnpm store prune
   rm -rf node_modules
   pnpm install
   ```

### 404 Errors on Refresh

Ensure `firebase.json` has the rewrite rule:
```json
{
  "rewrites": [{
    "source": "**",
    "destination": "/index.html"
  }]
}
```

### CORS Errors

1. Verify backend CORS origins include your Firebase domain
2. Check that credentials are properly configured

### Deployment Permission Errors

1. Verify service account has correct permissions
2. Check that `GCP_SA_KEY` secret is properly formatted (entire JSON content)

## 📚 Additional Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)
- [FastAPI Deployment Guide](https://fastapi.tiangolo.com/deployment/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

For support, open an issue on GitHub or contact the development team.
