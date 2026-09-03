# 🚀 Complete Deployment Guide: TaskFlow Backend & React Native Mobile App

This guide provides step-by-step instructions for deploying the Express/MongoDB Backend and the React Native (Expo) Mobile App to production.

---

## 🛠️ PART 1: Deploying the Backend (Express + MongoDB)

### Option A: Deploy Backend to Render.com (Recommended - Free Tier)

1. **Push Code to GitHub**:
   Ensure your project is pushed to a GitHub repository.

2. **Create a Free Account on Render**:
   - Go to [render.com](https://render.com) and sign up.
   - Click **New +** → **Web Service**.
   - Connect your GitHub repository.

3. **Configure Service Settings**:
   - **Name**: `taskflow-backend`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`

4. **Set Environment Variables**:
   Under **Environment Variables**, add:
   ```env
   NODE_ENV=production
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/mern-todo?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_production_key_minimum_32_chars
   CLIENT_URL=*
   ```

5. **Deploy**:
   Click **Create Web Service**. Render will build and deploy your Express backend.
   Copy your service URL (e.g. `https://taskflow-backend.onrender.com`).

---

## 📱 PART 2: Deploying the React Native Mobile App

### Option A: Deploy Expo Web Version (Vercel / Netlify)

1. **Build Web Bundle**:
   In the `mobile/` directory, run:
   ```bash
   cd mobile
   npm run build:web
   ```
   This generates a static web build in `mobile/dist/` or `mobile/web-build/`.

2. **Deploy to Vercel**:
   - Install Vercel CLI: `npm i -g vercel`
   - Run `vercel` inside `mobile/` and select `dist` as your publish directory.
   - Or connect your GitHub repository to Vercel and set the Root Directory to `mobile` with build command `npm run build:web`.

---

### Option B: Build Native Android APK / AAB (EAS Build)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Log in to Expo Account**:
   ```bash
   eas login
   ```

3. **Initialize EAS Build**:
   Inside `mobile/`:
   ```bash
   eas build:configure
   ```

4. **Build Android APK (Preview for Testing)**:
   ```bash
   eas build -p android --profile preview
   ```
   EAS will compile your Android APK in the cloud and provide a direct download link / QR code to install on any Android phone!

5. **Build Android AAB (For Google Play Store)**:
   ```bash
   eas build -p android --profile production
   ```

---

### Option C: Build Native iOS App (EAS Build)

1. **Build iOS Simulator App**:
   ```bash
   eas build -p ios --profile preview
   ```

2. **Build iOS App Store Bundle (.ipa)**:
   ```bash
   eas build -p ios --profile production
   ```
   *(Requires Apple Developer Account for provisioning profiles)*

---

## 🔗 Connecting Mobile App to Deployed Backend

In your mobile app, configure your production backend URL:

Create a file `mobile/.env` or set `EXPO_PUBLIC_API_URL`:
```env
EXPO_PUBLIC_API_URL=https://taskflow-backend.onrender.com/api
```

Or update `mobile/src/api/axios.js`:
```javascript
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  return 'https://taskflow-backend.onrender.com/api';
};
```

---

## ✅ Deployment Checklist

- [x] Backend syntax verified with `node --check`
- [x] Database connection fallback configured
- [x] React Native app styled with Yellow & Green palette
- [x] Outfit typography integrated
- [x] JWT token persistence configured with `AsyncStorage`
- [x] Cross-platform support (Android, iOS, Web) ready
