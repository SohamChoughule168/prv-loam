# Deployment Verification Checklist

Use this guide to verify your deployment is working correctly.

## Pre-Deployment Checks

- [ ] Environment variables set in hosting platform
- [ ] Database migrations executed
- [ ] Edge Functions deployed
- [ ] Storage bucket created and configured
- [ ] RLS policies applied
- [ ] CORS settings configured

## Post-Deployment Verification

### 1. Application Load Test

\`\`\`bash
# Test main application loads
curl -I https://your-domain.com/
# Should return 200, not 404

# Test SPA routing (client-side routes should serve index.html)
curl -I https://your-domain.com/dashboard
# Should return 200

# Test API routes
curl -I https://your-domain.com/api/documents/upload
# Should return 200 or 405 (expected for GET on POST endpoint)
\`\`\`

### 2. Authentication Test

\`\`\`bash
# Visit login page
curl https://your-domain.com/auth/login
# Should contain login form

# Try signup
curl https://your-domain.com/auth/register
# Should contain registration form
\`\`\`

### 3. Database Connectivity

Check Supabase Dashboard:
1. Go to Dashboard → Database
2. Run test query: \`SELECT COUNT(*) FROM users;\`
3. Should return 0 or your seed count

### 4. Storage Test

Check Supabase Dashboard:
1. Go to Dashboard → Storage
2. Verify "documents" bucket exists
3. Bucket should be marked as "Private"

### 5. Edge Function Test

\`\`\`bash
# Test commission-calc function
curl -X POST https://your-domain.com/functions/v1/commission-calc \\
  -H "Authorization: Bearer YOUR_ANON_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "loan_id": "test-loan-id",
    "dealer_id": "test-dealer-id"
  }'
# Should return commission calculation or appropriate error
\`\`\`

### 6. Performance Checks

\`\`\`bash
# Monitor page load time
time curl https://your-domain.com/dashboard

# Expected: < 2 seconds for first load

# Check Core Web Vitals (use Vercel dashboard)
# Should show:
# - Largest Contentful Paint (LCP): < 2.5s
# - First Input Delay (FID): < 100ms
# - Cumulative Layout Shift (CLS): < 0.1
\`\`\`

### 7. Security Checks

- [ ] All environment variables use HTTPS (not HTTP)
- [ ] No sensitive keys in client bundles
- [ ] All API routes require authentication
- [ ] RLS policies preventing unauthorized access
- [ ] CORS configured to allow only your domain

### 8. Monitoring Setup

**Vercel**:
1. Project Settings → Analytics & Logs
2. Enable error tracking
3. Setup alerts for failed deployments

**Supabase**:
1. Dashboard → Logs
2. Monitor error and performance logs
3. Check realtime activity

## Rollback Procedure

If deployment has issues:

### Vercel Rollback

\`\`\`bash
# List recent deployments
vercel list

# Rollback to specific deployment
vercel rollback <deployment-url>

# Or use dashboard:
# 1. Go to Deployments
# 2. Click three dots on previous deployment
# 3. Click "Rollback"
\`\`\`

### Database Rollback

If migrations caused issues:

\`\`\`bash
# Using Supabase CLI
supabase db reset

# Or manually:
# 1. Go to Supabase Dashboard → SQL Editor
# 2. Run DROP TABLE statements to remove problematic tables
# 3. Re-run migrations from supabase/migrations/
\`\`\`

## Common Issues & Solutions

### 404 on App Routes

**Problem**: Visiting /dashboard returns 404

**Solution**:
1. Check vercel.json has rewrites configured
2. Verify .next/standalone folder was created during build
3. Check build logs: Vercel Dashboard → Deployments → Build Logs

### Database Connection Error

**Problem**: "Supabase connection failed"

**Solution**:
1. Verify SUPABASE_URL is correct in environment
2. Verify SUPABASE_ANON_KEY is correct
3. Check Supabase project is active
4. Check database is running: Supabase Dashboard → Database

### Storage Upload Failing

**Problem**: Document upload returns 500

**Solution**:
1. Verify "documents" bucket exists in Storage
2. Check bucket is set to "Private"
3. Verify CORS settings in Supabase
4. Check storage RLS policies

### Edge Function Not Found

**Problem**: /functions/v1/commission-calc returns 404

**Solution**:
1. Verify function deployed: Supabase Dashboard → Edge Functions
2. Check function name matches exactly
3. Check deployed version includes your changes

## Performance Optimization

### Cache Headers

Verify cache headers are set:

\`\`\`bash
curl -I https://your-domain.com/
# Look for:
# Cache-Control: public, max-age=3600
# ETag: "..."
\`\`\`

### Database Indexes

Verify important indexes exist:

\`\`\`sql
-- Check indexes in Supabase SQL Editor
SELECT * FROM pg_indexes 
WHERE tablename IN ('leads', 'loans', 'rto_tasks');
\`\`\`

### API Response Time

Monitor API performance:

\`\`\`bash
# Test API endpoint
time curl https://your-domain.com/api/documents/upload

# Expected: < 500ms response time
\`\`\`

## Success Criteria

Your deployment is successful if:

- ✓ Application loads without 404 errors
- ✓ SPA routing works (client-side routes serve correct page)
- ✓ Authentication flows (signup, login, logout)
- ✓ Database queries return expected data
- ✓ File uploads succeed and appear in storage
- ✓ Edge Functions execute without errors
- ✓ Page load time < 2 seconds
- ✓ No console errors in browser
- ✓ Responsive on mobile devices
