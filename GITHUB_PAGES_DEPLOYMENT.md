# GitHub Pages Deployment Guide

Your KUTS app is now configured for GitHub Pages hosting. Follow these steps to deploy:

## Prerequisites
- A GitHub repository with your code
- Node.js 18+ installed locally

## Setup Instructions

### 1. Enable GitHub Pages
- Go to your GitHub repository Settings
- Scroll down to "Pages" section
- Under "Source", select "Deploy from a branch"
- Set Branch to: `gh-pages` (or your chosen deployment branch)
- Save

### 2. Configure Base URL (if not using root domain)
If deploying to a subdirectory like `username.github.io/repository-name/`:
- Edit `vite.config.ts` and change:
  ```typescript
  base: '/repository-name/'
  ```
- Otherwise, keep `base: '/'` for root deployments

### 3. Deploy Options

#### Option A: Automatic Deployment (Recommended)
The GitHub Actions workflow (`.github/workflows/deploy.yml`) automatically:
- Builds the app when you push to `main` or `master`
- Deploys to GitHub Pages
- No additional setup needed!

Just push your code:
```bash
git add .
git commit -m "Your message"
git push
```

Check the "Actions" tab in your GitHub repository to monitor the deployment.

#### Option B: Manual Deployment
Run locally and push the build:
```bash
npm run build
npm run deploy
```

### 4. Environment Variables
For GitHub Pages to work properly:
- Create repository secrets in Settings > Secrets and variables > Actions (if needed)
- Keep sensitive keys out of version control
- Current `.env.local` is already in `.gitignore`

### 5. Verify Deployment
- After deployment, visit: `https://username.github.io/repository-name/`
- Check GitHub Actions tab for build logs
- If build fails, check the Action logs for errors

## Troubleshooting

### Build fails with "VITE_SUPABASE_URL not defined"
Add the Supabase environment variables to `.env.local` locally, and configure GitHub Secrets if needed for CI/CD.

### Assets return 404
- Check that `vite.config.ts` has the correct `base` path
- Ensure public assets are in the `public/` folder

### App shows blank page
- Check browser console for errors (F12)
- Verify the base URL matches your GitHub Pages configuration
- Clear browser cache and reload

## Build Output
- Development: `npm run dev` (local testing)
- Production: `npm run build` (creates optimized `dist/` folder)
- Preview: `npm run preview` (test production build locally)

## Additional Resources
- [Vite GitHub Pages Guide](https://vitejs.dev/guide/static-deploy.html#github-pages)
- [GitHub Pages Documentation](https://docs.github.com/en/pages)
