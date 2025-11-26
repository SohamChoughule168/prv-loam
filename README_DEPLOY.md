# Deployment Guide for PRV LoanFlow

## Vercel Deployment

### Prerequisites
- Vercel account
- Supabase project with credentials

### Step 1: Deploy to Vercel
\`\`\`bash
npm run build
vercel deploy
\`\`\`

### Step 2: Set Environment Variables
In Vercel Dashboard → Project Settings → Environment Variables, add:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
\`\`\`

### Step 3: Configure Custom Domain
1. Go to Vercel Project Settings → Domains
2. Add your custom domain
3. Point DNS records to Vercel nameservers

## Supabase Setup

### 1. Create Supabase Project
- Go to https://supabase.com
- Create new project
- Get API credentials from Project Settings

### 2. Run Database Migrations
\`\`\`bash
# Using Supabase CLI
supabase db push

# Or run SQL files manually in Supabase dashboard
\`\`\`

### 3. Deploy Edge Functions
\`\`\`bash
supabase functions deploy commission-calc
supabase functions deploy finalize-disbursement
supabase functions deploy export-payout-csv
\`\`\`

### 4. Create Storage Bucket
1. Go to Supabase Dashboard → Storage
2. Create new bucket named "documents"
3. Set to Private
4. Enable RLS policies (see supabase/policies/)

### 5. Enable RLS Policies
Run all SQL files in supabase/policies/ directory in Supabase SQL Editor

## Testing Deployment

### Health Check
\`\`\`bash
curl https://your-domain.com/
# Should return HTML, not 404
\`\`\`

### API Endpoints
\`\`\`bash
# Test authentication
curl https://your-domain.com/auth/login

# Test dashboard
curl https://your-domain.com/dashboard

# Test API routes
curl https://your-domain.com/api/documents/upload
\`\`\`

## Troubleshooting

### 404 on App Routes
- Check vercel.json has rewrites configured
- Verify build completed successfully
- Check that .next/standalone folder was created

### Database Connection Issues
- Verify SUPABASE_URL and keys are correct
- Check Supabase project is active
- Ensure RLS policies allow your user role

### Edge Function Errors
- Check Supabase dashboard → Edge Functions logs
- Verify function environment variables are set
- Test function locally: \`supabase functions serve\`

## Monitoring

### Logs
- Vercel: Project Settings → Analytics & Logs
- Supabase: Logs → Error & Performance

### Performance
- Monitor API response times
- Track database query performance
- Monitor storage bandwidth

## Security Checklist

- [ ] All sensitive keys in environment variables (not in code)
- [ ] RLS policies configured on all tables
- [ ] Storage bucket set to private
- [ ] CORS configured in Supabase
- [ ] API rate limiting enabled
- [ ] Regular backups configured

## Rollback Procedure

\`\`\`bash
# Revert to previous deployment
vercel rollback

# Or specific deployment
vercel rollback <deployment-url>
\`\`\`
