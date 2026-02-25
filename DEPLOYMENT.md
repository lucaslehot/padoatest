# Backend Deployment Guide

## Option 1: Render (Recommended - Easiest)

### Steps:

1. **Push your code to GitHub** (if not already done)
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Sign up at [render.com](https://render.com)** (free account)

3. **Create a new Web Service**:
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository

4. **Configure the service**:
   - **Name**: `padoatest-backend` (or any name)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: Leave empty (or set to project root)

5. **Set Environment Variables** in Render dashboard:
   - `PINECONE_API_KEY` = your Pinecone API key
   - `PINECONE_INDEX_NAME` = your index name
   - `OPENAI_API_KEY` = your OpenAI API key
   - `OPENAI_EMBEDDING_MODEL` = `text-embedding-3-small` (optional)
   - `NODE_ENV` = `production` (optional)
   - `PORT` = Leave empty (Render sets this automatically)

6. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Your backend will be available at: `https://your-service-name.onrender.com`

7. **Update Frontend**:
   - In Netlify (or your frontend host), set environment variable:
     - `VITE_API_BASE_URL` = `https://your-service-name.onrender.com`

### Render Free Tier Limits:
- ✅ 750 hours/month (enough for 24/7 if it's your only service)
- ✅ Automatic HTTPS
- ✅ Auto-deploy from Git
- ⚠️ Spins down after 15 minutes of inactivity (first request may be slow)

---

## Option 2: Railway

### Steps:

1. **Sign up at [railway.app](https://railway.app)** (free with $5 credit/month)

2. **Create new project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure**:
   - Railway auto-detects Node.js
   - Set **Start Command**: `npm start`
   - Set **Root Directory**: Leave empty

4. **Add Environment Variables**:
   - Click on your service → "Variables"
   - Add all the same variables as Render

5. **Deploy**:
   - Railway auto-deploys
   - Get your URL: `https://your-app.up.railway.app`

6. **Update Frontend**:
   - Set `VITE_API_BASE_URL` to your Railway URL

---

## Option 3: Fly.io

### Steps:

1. **Install Fly CLI**:
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Sign up**: `fly auth signup`

3. **Create app**:
   ```bash
   fly launch
   ```

4. **Set secrets**:
   ```bash
   fly secrets set PINECONE_API_KEY=your_key
   fly secrets set PINECONE_INDEX_NAME=your_index
   fly secrets set OPENAI_API_KEY=your_key
   ```

5. **Deploy**:
   ```bash
   fly deploy
   ```

---

## After Deployment

### Update Your Frontend

Once your backend is deployed, update your frontend environment variable:

**In Netlify**:
1. Go to Site settings → Environment variables
2. Add: `VITE_API_BASE_URL` = `https://your-backend-url.com`
3. Redeploy your frontend

**Or create `.env.production`**:
```env
VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

### Test Your Backend

Visit: `https://your-backend-url.com/api/health`

You should see:
```json
{
  "status": "ok",
  "service": "Node.js API",
  "timestamp": "..."
}
```

---

## Troubleshooting

### Backend not responding?
- Check Render/Railway logs for errors
- Verify all environment variables are set
- Make sure `PORT` is not hardcoded (use `process.env.PORT`)

### CORS errors?
- Your backend already has `cors()` enabled, so this should work
- If issues persist, check the CORS origin settings

### Slow first request?
- Render free tier spins down after inactivity
- First request after 15 min idle may take 30-60 seconds
- Consider Railway or Fly.io for faster cold starts

---

## Recommended: Render

**Why Render?**
- ✅ Easiest setup (just connect GitHub)
- ✅ Free tier is generous
- ✅ Automatic HTTPS
- ✅ Good documentation
- ✅ No credit card required for free tier
