# Deployment Guide for SheetRocket

This guide walks you through deploying SheetRocket to Vercel.

## Prerequisites

- A GitHub/GitLab/Bitbucket repository with your code
- A [Vercel account](https://vercel.com/signup) (free tier is sufficient for development)
- A [Supabase account](https://supabase.com) with a PostgreSQL database set up
- A [Resend account](https://resend.com) for sending emails

## Step 1: Push Code to Git Repository

Ensure your code is committed and pushed to your Git repository:

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

## Step 2: Create Vercel Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your Git repository
4. Vercel will auto-detect Next.js configuration
5. **Do not deploy yet** - we need to configure environment variables first

## Step 3: Configure Environment Variables

In your Vercel project settings, go to **Settings** → **Environment Variables** and add the following:

### Database Configuration

| Variable | Value | Environment |
|----------|-------|-------------|
| `DATABASE_URL` | Your Supabase PostgreSQL connection string | Production, Preview, Development |

**Get your Supabase connection string:**
- Go to [Supabase Dashboard](https://app.supabase.com)
- Select your project
- Go to **Settings** → **Database**
- Copy the "Connection string" under "Connection pooling" (use transaction mode)
- Format: `postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

### Authentication Configuration

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXTAUTH_SECRET` | Generate with: `openssl rand -base64 32` | Production, Preview, Development |
| `NEXTAUTH_URL` | Production: `https://your-domain.vercel.app`<br>Preview: Leave empty (auto-detected)<br>Development: `http://localhost:3000` | Production only |

### Email Configuration (Resend)

| Variable | Value | Environment |
|----------|-------|-------------|
| `RESEND_API_KEY` | Your Resend API key (starts with `re_`) | Production, Preview, Development |
| `EMAIL_FROM` | `SheetRocket <noreply@yourdomain.com>` | Production, Preview, Development |

**Get your Resend API key:**
- Go to [Resend Dashboard](https://resend.com/api-keys)
- Click **"Create API Key"**
- Copy the key (starts with `re_`)

### Supabase Public Configuration

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Production, Preview, Development |

**Get your Supabase public keys:**
- Go to [Supabase Dashboard](https://app.supabase.com)
- Select your project
- Go to **Settings** → **API**
- Copy "Project URL" and "anon public" key

## Step 4: Run Database Migration

Before deploying, ensure your database schema is up to date:

```bash
# Install dependencies
npm install

# Run Prisma migration
npx prisma migrate deploy
```

Alternatively, you can run this after deployment via Vercel CLI or by adding it as a build hook.

## Step 5: Deploy to Vercel

1. Go back to your Vercel project
2. Click **"Deploy"** or push a commit to trigger deployment
3. Vercel will:
   - Install dependencies
   - Run `prisma generate` (via postinstall script)
   - Build your Next.js application
   - Deploy to production

## Step 6: Verify Deployment

1. Once deployed, click on the deployment URL (e.g., `https://sheetrocket.vercel.app`)
2. Test the following:
   - Landing page loads correctly
   - Sign up form works and sends verification email
   - Login works after email verification
   - Dashboard is accessible for authenticated users

## Step 7: Configure Custom Domain (Optional)

1. In Vercel project settings, go to **Settings** → **Domains**
2. Add your custom domain (e.g., `sheetrocket.com`)
3. Follow Vercel's instructions to configure DNS records
4. Update `NEXTAUTH_URL` environment variable to use your custom domain

## Step 8: Set Up Preview Deployments

Vercel automatically creates preview deployments for:
- Every push to non-production branches
- Every pull request

Preview deployments use the "Preview" environment variables.

To test preview deployments:
1. Create a new branch: `git checkout -b feature/test`
2. Make a change and push: `git push origin feature/test`
3. Vercel will deploy a preview URL (e.g., `https://sheetrocket-git-feature-test-yourname.vercel.app`)

## Troubleshooting

### Build Fails with Prisma Error

If the build fails with a Prisma-related error:
1. Ensure `DATABASE_URL` is set in environment variables
2. Ensure `postinstall` script is in package.json
3. Check Vercel build logs for specific error messages

### Authentication Not Working

- Verify `NEXTAUTH_SECRET` is set and matches across environments
- Ensure `NEXTAUTH_URL` matches your deployment URL
- Check that cookies are enabled in your browser

### Emails Not Sending

- Verify `RESEND_API_KEY` is correct
- Ensure `EMAIL_FROM` uses a verified domain in Resend
- Check Vercel function logs for email-related errors

### Database Connection Issues

- Verify Supabase connection string is correct
- Use the "connection pooling" URL (port 6543), not direct connection (port 5432)
- Ensure Supabase project is not paused

## Monitoring and Logs

### View Deployment Logs
1. Go to Vercel Dashboard → Your Project → Deployments
2. Click on a deployment
3. View build logs and runtime logs

### View Function Logs
1. Go to Vercel Dashboard → Your Project
2. Click on **"Logs"** tab
3. Filter by function or time range

### Error Tracking (Optional)
Consider integrating Sentry for error tracking:
1. Sign up at [sentry.io](https://sentry.io)
2. Install Sentry SDK: `npm install @sentry/nextjs`
3. Run setup wizard: `npx @sentry/wizard@latest -i nextjs`
4. Deploy updated code

## Production Checklist

Before launching to production:

- [ ] All environment variables are configured correctly
- [ ] Database migrations are applied
- [ ] Email sending is tested and working
- [ ] Authentication flow works (signup, login, verification, password reset)
- [ ] Dashboard and protected routes work correctly
- [ ] Custom domain is configured (if applicable)
- [ ] HTTPS is enabled (automatic with Vercel)
- [ ] Error monitoring is set up (Sentry recommended)
- [ ] Analytics are configured (Vercel Analytics recommended)

## Deployment Commands Reference

```bash
# Install Vercel CLI (optional, for advanced usage)
npm install -g vercel

# Deploy from CLI
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs [deployment-url]

# Set environment variable from CLI
vercel env add [VARIABLE_NAME]
```

## Continuous Deployment

Vercel automatically deploys:
- **Production**: Every push to `main` branch
- **Preview**: Every push to other branches
- **Pull Requests**: Every PR gets a unique preview URL

To disable auto-deployment for a branch:
1. Go to **Settings** → **Git**
2. Configure branch protection rules

## Rollback Deployment

If a deployment introduces issues:
1. Go to Vercel Dashboard → Deployments
2. Find the last working deployment
3. Click **"⋯"** → **"Promote to Production"**

## Next Steps

After successful deployment:
1. Implement Google Sheets integration (Phase 2)
2. Set up Stripe for payments (Phase 7)
3. Configure custom domain and SSL
4. Set up monitoring and alerts
5. Enable Vercel Analytics for traffic insights

## Support

For deployment issues:
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment)
