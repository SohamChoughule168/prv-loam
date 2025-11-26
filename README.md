# PRV LoanFlow - Loan Management System

Complete loan management platform for financial services with role-based access, document tracking, and real-time analytics.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

\`\`\`bash
# Clone and install
git clone <repo-url>
cd prv-loanflow
npm install

# Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# Run development server
npm run dev
# Open http://localhost:3000
\`\`\`

## Features

### Core Modules

**Lead Management**
- Create and track customer leads
- CIBIL score verification
- Valuation and approval workflow
- Automated status tracking

**Loan Processing**
- Complete loan lifecycle management
- EMI calculation
- Document management with verification
- Disbursement tracking
- Audit logging

**RTO Tracking**
- RC transfer status monitoring
- Hypothecation registration
- RTO charge management
- Timeline-based task tracking

**Insurance Management**
- Policy endorsement tracking
- Document requirement verification
- Status monitoring

**Commission Management**
- Automatic dealer commission calculation
- TDS and GST computation
- Payout tracking and reporting

**Admin Dashboard**
- Role-based access control
- Real-time analytics
- Compliance reporting
- Audit trail access

### Security Features

- Supabase Authentication (email/password)
- Row-Level Security (RLS) policies
- End-to-end encryption for sensitive data
- Audit logging for all changes
- Signed URLs for document access
- Role-based permissions (Admin, Finance, RTO, Insurance, Dealer)

### Architecture

\`\`\`
Frontend (Next.js 16)
  ├── Client Components (React 19)
  ├── Server Components (RSC)
  └── API Routes (Node.js)
        ↓
Supabase Backend
  ├── PostgreSQL Database
  ├── Row-Level Security
  ├── Storage (Private Bucket)
  ├── Edge Functions
  └── Authentication
        ↓
External Services
  └── Email (for notifications)
\`\`\`

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage
- **Forms**: React Hook Form, Zod
- **Charts**: Recharts
- **Icons**: Lucide React

## Project Structure

\`\`\`
prv-loanflow/
├── app/                           # Next.js app router
│   ├── auth/                      # Authentication pages
│   ├── dashboard/                 # Main dashboard
│   ├── leads/                     # Lead management
│   ├── loans/                     # Loan processing
│   ├── rto/                       # RTO tracking
│   ├── reports/                   # Analytics & reports
│   ├── api/                       # API routes
│   └── layout.tsx                 # Root layout
├── components/                    # React components
│   ├── ui/                        # UI library components
│   └── *.tsx                      # Custom components
├── lib/                           # Utilities
│   ├── supabaseClient.ts          # Client initialization
│   └── supabaseServer.ts          # Server initialization
├── src/api/supabase/              # CRUD helpers
│   ├── leads.ts
│   ├── loans.ts
│   ├── documents.ts
│   ├── rto.ts
│   └── auth.ts
├── supabase/                      # Supabase config
│   ├── migrations/                # Database migrations
│   ├── policies/                  # RLS policies
│   └── functions/                 # Edge Functions
├── scripts/                       # Utilities
│   └── smoke-test.js              # Test suite
└── public/                        # Static assets
\`\`\`

## Database Schema

### Key Tables

- **users**: User accounts and profiles
- **customers**: Customer information
- **leads**: Lead tracking
- **loans**: Active loan records
- **documents**: Document storage metadata
- **rto_tasks**: RC transfer and hypothecation tasks
- **insurance**: Insurance policy tracking
- **commissions**: Dealer commissions
- **audit_logs**: Change audit trail

## API Documentation

### Authentication Endpoints

\`\`\`typescript
// Sign up
POST /api/auth/signup
{ email, password, fullName, role }

// Sign in
POST /api/auth/signin
{ email, password }

// Sign out
POST /api/auth/signout
\`\`\`

### Document Endpoints

\`\`\`typescript
// Upload document
POST /api/documents/upload
FormData: { file, loanId, documentType }

// Download document
GET /api/documents/download/[id]
Response: { signedUrl }
\`\`\`

### Edge Functions

\`\`\`typescript
// Calculate commission
POST /functions/v1/commission-calc
{ loan_id, dealer_id }

// Finalize disbursement
POST /functions/v1/finalize-disbursement
{ loan_id }

// Export payout CSV
GET /functions/v1/export-payout-csv?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
\`\`\`

## User Roles

### Admin
- Full system access
- User management
- All reports and analytics
- Configuration settings

### Finance Officer
- Lead creation and management
- Loan application and approval
- Document verification
- Disbursement recording
- Commission approval

### RTO Team
- RC transfer tracking
- Hypothecation registration
- RTO charge entry
- Task assignment and completion

### Insurance Team
- Insurance policy tracking
- Endorsement management
- Document coordination

### Dealer
- Lead submission
- Commission tracking
- Payout history access

## Development

### Environment Setup

\`\`\`bash
# Install dependencies
npm install

# Create .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ey...
SUPABASE_SERVICE_ROLE_KEY=ey...
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/dashboard
\`\`\`

### Run Development Server

\`\`\`bash
npm run dev
# Runs at http://localhost:3000
\`\`\`

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Run Tests

\`\`\`bash
npm run smoke
\`\`\`

## Deployment

See [README_DEPLOY.md](./README_DEPLOY.md) for detailed deployment instructions.

### Quick Deploy to Vercel

\`\`\`bash
# Set environment variables in Vercel
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY

# Deploy
vercel deploy --prod
\`\`\`

## Backend Documentation

See [README_SUPABASE.md](./README_SUPABASE.md) for complete backend documentation including:
- Database schema details
- Row-Level Security setup
- Authentication flow
- Document upload security
- Commission calculations
- Edge Functions
- Troubleshooting

## API Helpers Usage

### Create Lead

\`\`\`typescript
import { createLead } from "@/src/api/supabase/leads"

const lead = await createLead({
  customer_id: "...",
  vehicle_id: "...",
  loan_amount: 500000,
  tenure_months: 60,
})
\`\`\`

### Upload Document

\`\`\`typescript
import { uploadDocument } from "@/src/api/supabase/documents"

const document = await uploadDocument({
  loan_id: "...",
  document_type: "aadhar",
  file: fileInput.files[0],
})
\`\`\`

### Calculate Commission

\`\`\`typescript
const response = await fetch("/functions/v1/commission-calc", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    loan_id: "...",
    dealer_id: "...",
  }),
})
const commission = await response.json()
\`\`\`

## Contributing

1. Create feature branch: \`git checkout -b feature/name\`
2. Commit changes: \`git commit -am "Add feature"\`
3. Push to branch: \`git push origin feature/name\`
4. Open Pull Request

## License

Proprietary - PRV Financial Services

## Support

For issues and questions:
1. Check [README_SUPABASE.md](./README_SUPABASE.md) troubleshooting section
2. Check [README_DEPLOY.md](./README_DEPLOY.md) for deployment issues
3. Review Supabase dashboard for database errors
4. Check Vercel deployment logs

## Version

0.1.0 - Initial release
