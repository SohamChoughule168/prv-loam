# Supabase Backend Integration Guide

## Overview

PRV LoanFlow uses Supabase for:
- Authentication (auth.users)
- PostgreSQL Database (custom schema)
- Row-Level Security (RLS) for multi-tenancy
- Storage (document uploads)
- Edge Functions (business logic)
- Audit logging (compliance)

## Architecture

\`\`\`
Client (Browser)
    ↓
Next.js App Router (Client/Server Components)
    ↓
Supabase JS Client (browser) / Server Client (SSR)
    ↓
Supabase API (Auth, Postgres, Storage)
    ↓
Edge Functions (Commission Calc, Finalize Disbursement)
\`\`\`

## Database Schema

### Core Tables

**users**
- Extends auth.users with profile data
- Fields: id, email, full_name, phone, role, is_active
- Roles: admin, finance, rto, insurance, dealer

**customers**
- Customer information and contact details
- Fields: id, name, email, phone, pan, cibil_score, created_by
- Used for KYC and identification

**leads**
- Lead tracking from initial stage to approval
- Status: new → cibil_pending → valuation_pending → approved → disbursed
- Fields: id, customer_id, status, assigned_to, loan_amount, tenure_months

**loans**
- Active loan records with full lifecycle
- Status: initiated → sanctioned → documents_pending → disbursed → active
- Fields: id, lead_id, approved_amount, monthly_emi, disbursement_date

**documents**
- Track all uploaded loan documents
- Types: aadhar, pan, rc, insurance, agreement, etc.
- Status: pending → verified → approved
- Storage: Supabase Storage (private bucket)

**rto_tasks**
- RC transfer, hypothecation, and RTO charge tracking
- Fields: id, loan_id, task_type, status, due_date, completion_date

**insurance**
- Insurance policy and endorsement tracking
- Fields: id, loan_id, policy_number, endorsement_status

**commissions**
- Dealer commission calculations
- Fields: id, loan_id, dealer_id, commission_amount, tds_amount, net_payout

**audit_logs**
- Compliance and change tracking
- Triggered on INSERT/UPDATE/DELETE of critical tables
- Stores: user_id, action, old_data, new_data

## Authentication

### Setup

1. Enable Email/Password in Supabase → Authentication → Providers
2. Configure redirect URLs in Auth → URL Configuration
3. Set up SMTP for email confirmations

### User Roles

Roles are enforced via:
- users.role column
- RLS policies check role on every query
- Edge Functions validate role via service role key

### Session Management

- Supabase manages sessions automatically
- Client stores JWT in browser storage
- Server validates JWT on API routes
- Auto-refresh tokens when expired

## Row-Level Security (RLS)

### How It Works

\`\`\`sql
-- Example: Finance officers see only their leads
CREATE POLICY "Finance can see own leads" ON leads
  FOR SELECT USING (
    assigned_to = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

### Testing RLS

\`\`\`typescript
// This will return empty if user lacks permission
const { data } = await supabase
  .from("leads")
  .select()

// If empty but you expect rows, check:
// 1. User has the right role
// 2. RLS policy matches your user context
// 3. Requested data belongs to user or role
\`\`\`

## Document Upload Flow

\`\`\`
User selects file
↓
Client calls POST /api/documents/upload
↓
Server validates user auth
↓
Server uploads file to Supabase Storage
↓
Server creates document metadata row
↓
Return document ID + signed download URL
↓
Client shows success/error
\`\`\`

### Storage Structure

\`\`\`
documents/ (private bucket)
├── {loan_id}/
│   ├── aadhar/
│   │   └── 1234567890-aadhar.pdf
│   ├── pan/
│   │   └── 1234567890-pan.pdf
│   └── rc/
│       └── 1234567890-rc.pdf
\`\`\`

### Security

- Private bucket (not publicly readable)
- Signed URLs with 1-hour expiry
- File path includes loan_id for isolation
- User must have access to loan (via RLS)

## Commissions & Calculations

### Commission Formula

\`\`\`
Commission Amount = Loan Amount × 2%
TDS (10% tax) = Commission × 10%
GST (18%) = (Commission - TDS) × 18%
Net Payout = Commission - TDS + GST
\`\`\`

### Calculation Process

1. Client initiates disbursement
2. Server validates all required documents
3. Server calls commission-calc Edge Function
4. Edge Function computes and stores commission
5. Finance team can approve/modify if needed
6. Export CSV for accounting

## Audit Logging

### What's Tracked

- User ID who made the change
- Timestamp of change
- Table and record ID
- Action (insert/update/delete)
- Old and new data (for updates)
- Reason for change (optional)

### Access

Admins can query audit logs:

\`\`\`typescript
const { data: logs } = await supabase
  .from("audit_logs")
  .select("*")
  .eq("table_name", "loans")
  .order("created_at", { ascending: false })
\`\`\`

## Client Helpers

Located in \`src/api/supabase/\`

- **leads.ts**: createLead, getLead, listLeads, updateLeadStatus
- **loans.ts**: createLoan, getLoanWithDetails, listLoans, recordDisbursement
- **documents.ts**: uploadDocument, getSignedUrl, verifyDocument
- **rto.ts**: createRTOTask, listRTOTasks, updateRTOTaskStatus
- **auth.ts**: signUpUser, signInUser, getCurrentUser

## Edge Functions

Deployed serverless functions at /functions/v1/{name}

- **commission-calc**: Compute commissions
- **finalize-disbursement**: Validate and finalize loan
- **export-payout-csv**: Generate payout reports

## Environment Variables

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ey...
SUPABASE_SERVICE_ROLE_KEY=ey... (server only)
\`\`\`

## Common Issues

### Empty Query Results

**Problem**: Query returns empty array but you expect data

**Solution**:
1. Check RLS policy matches your user
2. Verify user has required role
3. Test without RLS temporarily (disable policy)
4. Check user context: \`SELECT auth.uid()\`

### Upload Failures

**Problem**: Document upload returns 500

**Solution**:
1. Check bucket exists: Supabase → Storage
2. Verify bucket name is "documents"
3. Check CORS settings: Supabase → API → CORS Configuration
4. Verify user has upload permission

### Edge Function Errors

**Problem**: Edge Function returns 404 or 500

**Solution**:
1. Check function deployed: \`supabase functions list\`
2. Check function logs: Supabase Dashboard → Edge Functions
3. Verify environment variables are set in Supabase
4. Test locally: \`supabase functions serve\`

## References

- [Supabase Docs](https://supabase.com/docs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Storage Documentation](https://supabase.com/docs/guides/storage)
- [Edge Functions Guide](https://supabase.com/docs/guides/functions)
