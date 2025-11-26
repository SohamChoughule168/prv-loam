# Complete Setup Guide for PRV LoanFlow

Follow this guide to set up PRV LoanFlow from scratch.

## Step 1: Create Supabase Project

1. Go to https://supabase.com
2. Click "New Project"
3. Enter:
   - Organization: Create new or select existing
   - Project name: prv-loanflow
   - Password: Strong password
   - Region: Closest to your location
4. Click "Create new project"
5. Wait for project to initialize (2-3 minutes)

## Step 2: Get API Credentials

1. In Supabase Dashboard, go to "Settings" → "API"
2. Copy and save:
   - Project URL (NEXT_PUBLIC_SUPABASE_URL)
   - anon key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - service_role key (SUPABASE_SERVICE_ROLE_KEY)

## Step 3: Clone and Setup Project

\`\`\`bash
# Clone repository
git clone <repo-url> prv-loanflow
cd prv-loanflow

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Edit .env.local with your Supabase credentials
nano .env.local
\`\`\`

## Step 4: Run Database Migrations

Option A: Using Supabase CLI (Recommended)

\`\`\`bash
# Install Supabase CLI
npm install -g supabase

# Link to your Supabase project
supabase link

# Run migrations
supabase db push
\`\`\`

Option B: Manual SQL Execution

1. Go to Supabase Dashboard → SQL Editor
2. Create new query
3. Copy content from supabase/migrations/001_initial_schema.sql
4. Run the query
5. Repeat for 002_triggers_and_functions.sql and 003_seed_data.sql

## Step 5: Apply RLS Policies

1. Go to Supabase Dashboard → SQL Editor
2. For each file in supabase/policies/:
   - Create new query
   - Copy entire file content
   - Run the query

Files to apply in order:
- users_policies.sql
- customers_policies.sql
- leads_policies.sql
- loans_policies.sql
- documents_policies.sql
- rto_policies.sql
- insurance_policies.sql
- commissions_policies.sql

## Step 6: Create Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Click "Create new bucket"
3. Name: "documents"
4. Make it "Private"
5. Click "Create bucket"

## Step 7: Deploy Edge Functions

\`\`\`bash
# Using Supabase CLI
supabase functions deploy commission-calc
supabase functions deploy finalize-disbursement
supabase functions deploy export-payout-csv
\`\`\`

To verify deployment:
1. Go to Supabase Dashboard → Edge Functions
2. Should see all three functions listed

## Step 8: Test Locally

\`\`\`bash
# Start development server
npm run dev

# In another terminal, run smoke tests
npm run smoke

# Open browser to http://localhost:3000
\`\`\`

Expected results:
- App loads without errors
- Can navigate to login page
- Smoke tests show all green

## Step 9: Deploy to Vercel

### Option A: Via Vercel CLI

\`\`\`bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel deploy

# Set environment variables when prompted
# Then promote to production
vercel deploy --prod
\`\`\`

### Option B: Via GitHub

1. Push code to GitHub
2. Go to vercel.com
3. Click "Import Project"
4. Select your GitHub repository
5. Add environment variables (same as .env.local)
6. Click "Deploy"

### Option C: Via Vercel Dashboard

1. Go to vercel.com/dashboard
2. Click "New Project"
3. Import Git repository
4. Configure build settings (usually auto-detected)
5. Add environment variables
6. Deploy

## Step 10: Configure Custom Domain (Optional)

1. Go to Vercel Project Settings → Domains
2. Click "Add Domain"
3. Enter your domain name
4. Follow DNS setup instructions
5. Wait for verification (can take 24-48 hours)

## Step 11: Set Up Email (Optional)

For transactional emails (password reset, verification):

1. Go to Supabase Dashboard → Authentication → Email Templates
2. Configure email provider:
   - Option A: Use Supabase (limited)
   - Option B: Configure SMTP
   - Option C: Use SendGrid, Mailgun, etc.

## Step 12: Enable Auth Providers (Optional)

For social login (Google, GitHub, etc.):

1. Go to Supabase Dashboard → Authentication → Providers
2. For each provider you want:
   - Get API credentials from provider
   - Enable in Supabase
   - Configure redirect URLs

## Step 13: Configure CORS (If Needed)

For frontend on different domain:

1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add your frontend URL to "Site URL"
3. Add to "Redirect URLs"

## Step 14: Create First User (Admin)

Option A: Via Supabase Dashboard

1. Go to Authentication → Users
2. Click "Invite user"
3. Enter admin email
4. Share invitation link
5. User completes signup

Option B: Via Application

1. Go to http://your-domain.com/auth/register
2. Enter admin credentials
3. Role: "admin"
4. Complete registration

## Step 15: Configure Monitoring

### Supabase Monitoring

1. Go to Dashboard → Logs
2. Monitor "Error Logs" regularly
3. Set up alerts if available

### Vercel Monitoring

1. Go to Project Settings → Analytics & Logs
2. Monitor failed requests
3. Set up error notifications

## Post-Setup Verification

Run through this checklist:

- [ ] Application loads at /
- [ ] Login page works at /auth/login
- [ ] Can create test account
- [ ] Can create test lead
- [ ] Can upload document
- [ ] Document appears in Supabase Storage
- [ ] Commission calculation works
- [ ] Reports page loads
- [ ] All navigation links work

## Troubleshooting

### Database Connection Failed

\`\`\`bash
# Check credentials in .env.local
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY

# Verify in Supabase Dashboard
# Settings → API → Copy correct credentials
\`\`\`

### Migration Errors

\`\`\`bash
# Check migration logs
supabase migration list

# Rollback if needed
supabase db reset

# Retry
supabase db push
\`\`\`

### RLS Policy Errors

Symptoms: Empty query results when you expect data

\`\`\`sql
-- Check your user context
SELECT auth.uid();

-- Verify policies exist
SELECT * FROM pg_policies WHERE tablename = 'leads';

-- Test policy
SELECT * FROM leads WHERE assigned_to = auth.uid();
\`\`\`

### Storage Upload Failed

\`\`\`bash
# Check bucket exists
# Supabase Dashboard → Storage → should see "documents"

# Verify bucket is private
# Click bucket name → Settings → access

# Check CORS
# Supabase Dashboard → Settings → API → CORS
\`\`\`

## Next Steps

After successful setup:

1. **Create Users**: Add team members with appropriate roles
2. **Customize**: Update branding and colors
3. **Configure**: Set up payment processor if needed
4. **Test**: Run full acceptance tests
5. **Train**: Train staff on using the system
6. **Launch**: Go live!

## Support Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)

## Getting Help

If you encounter issues:

1. Check [README_SUPABASE.md](./README_SUPABASE.md) for backend issues
2. Check [README_DEPLOY.md](./README_DEPLOY.md) for deployment issues
3. Check [DEPLOY_CHECK.md](./DEPLOY_CHECK.md) for verification steps
4. Review logs:
   - Vercel: Dashboard → Deployments → Build Logs
   - Supabase: Dashboard → Logs → Error Logs
5. Check browser console for client-side errors

---

Setup completed! Your PRV LoanFlow system is ready to use.
