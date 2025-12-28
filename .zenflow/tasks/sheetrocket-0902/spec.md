# SheetRocket - Technical Specification

**Version**: 1.0  
**Last Updated**: December 28, 2025  
**Status**: Draft

## 1. Technical Context

### 1.1 Technology Stack

#### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript 5+
- **UI Library**: React 18+
- **Styling**: Tailwind CSS 3+
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Forms**: React Hook Form + Zod validation
- **State Management**: React Context + Zustand (for complex state)
- **Code Editor**: Monaco Editor (for advanced template editing)

#### Backend
- **Runtime**: Node.js 20+ LTS
- **Framework**: Next.js API Routes (serverless functions)
- **Language**: TypeScript 5+
- **ORM**: Prisma
- **Database**: PostgreSQL (via Vercel Postgres or Supabase)
- **Authentication**: NextAuth.js v5 (Auth.js)
- **Validation**: Zod

#### External Services
- **Hosting/Deployment**: Vercel
- **Database**: Vercel Postgres
- **File Storage**: Vercel Blob Storage
- **Payments**: Stripe
- **Google Integration**: Google APIs Node.js client (@google-cloud/sheets)
- **Email**: Resend or SendGrid

#### Development Tools
- **Package Manager**: pnpm
- **Linting**: ESLint + Prettier
- **Type Checking**: TypeScript strict mode
- **Testing**: Vitest + React Testing Library
- **E2E Testing**: Playwright (optional for MVP)

### 1.2 Architecture Pattern

**Monolithic Next.js Application** with the following characteristics:
- Server-side rendering (SSR) for marketing pages
- Client-side rendering (CSR) for dashboard/editor
- API routes for backend logic
- Edge functions for API proxy endpoints
- Static site generation (SSG) for user websites

### 1.3 Deployment Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Vercel Edge Network              │
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │
│  │   Marketing  │  │   Dashboard  │  │   API    │ │
│  │   (SSR/SSG)  │  │     (CSR)    │  │  Routes  │ │
│  └──────────────┘  └──────────────┘  └──────────┘ │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │        User Websites (Edge Functions)        │  │
│  │   {username}.sheetrocket.site/{project}      │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
   ┌────▼────┐      ┌─────▼──────┐   ┌─────▼──────┐
   │ Postgres│      │   Google   │   │   Stripe   │
   │ Database│      │  Sheets API│   │    API     │
   └─────────┘      └────────────┘   └────────────┘
```

## 2. Implementation Approach

### 2.1 Project Structure

```
sheetrocket/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (marketing)/              # Marketing pages group
│   │   │   ├── page.tsx              # Homepage
│   │   │   ├── pricing/page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/              # Dashboard pages group
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx          # Projects list
│   │   │   │   ├── new/page.tsx      # New project wizard
│   │   │   │   └── [projectId]/
│   │   │   │       ├── page.tsx      # Project overview
│   │   │   │       ├── edit/page.tsx # Template editor
│   │   │   │       └── settings/page.tsx
│   │   │   ├── settings/page.tsx     # User settings
│   │   │   └── layout.tsx            # Dashboard layout
│   │   ├── (auth)/                   # Auth pages group
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── verify-email/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── api/                      # API routes
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── projects/
│   │   │   │   ├── route.ts          # GET, POST projects
│   │   │   │   └── [id]/route.ts     # GET, PATCH, DELETE project
│   │   │   ├── sheets/
│   │   │   │   ├── connect/route.ts  # Connect sheet (OAuth/public)
│   │   │   │   ├── validate/route.ts # Validate sheet URL
│   │   │   │   └── data/route.ts     # Fetch sheet data
│   │   │   ├── templates/
│   │   │   │   └── route.ts          # Get available templates
│   │   │   ├── deploy/route.ts       # Deploy website
│   │   │   ├── webhooks/
│   │   │   │   └── stripe/route.ts   # Stripe webhooks
│   │   │   └── public/               # Public API endpoints
│   │   │       └── [username]/[slug]/route.ts
│   │   ├── sites/                    # User websites handler
│   │   │   └── [username]/[slug]/page.tsx
│   │   ├── layout.tsx                # Root layout
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── marketing/                # Marketing components
│   │   ├── dashboard/                # Dashboard components
│   │   ├── editor/                   # Template editor components
│   │   │   ├── VisualCustomizer.tsx
│   │   │   ├── CodeEditor.tsx
│   │   │   ├── PreviewPane.tsx
│   │   │   └── TemplateSelector.tsx
│   │   └── templates/                # Website templates
│   │       ├── menu/
│   │       ├── directory/
│   │       └── portfolio/
│   ├── lib/
│   │   ├── auth.ts                   # NextAuth config
│   │   ├── db.ts                     # Prisma client
│   │   ├── google-sheets.ts          # Google Sheets API wrapper
│   │   ├── stripe.ts                 # Stripe client
│   │   ├── storage.ts                # Blob storage utilities
│   │   ├── rate-limit.ts             # Rate limiting utilities
│   │   ├── cache.ts                  # Cache utilities
│   │   └── utils.ts                  # Common utilities
│   ├── types/
│   │   ├── project.ts
│   │   ├── template.ts
│   │   ├── sheet.ts
│   │   └── api.ts
│   ├── hooks/
│   │   ├── useProjects.ts
│   │   ├── useTemplates.ts
│   │   └── useAnalytics.ts
│   └── config/
│       ├── templates.ts              # Template definitions
│       ├── tiers.ts                  # Tier configurations
│       └── constants.ts              # App constants
├── prisma/
│   ├── schema.prisma                 # Database schema
│   ├── migrations/
│   └── seed.ts                       # Seed data
├── public/
│   ├── templates/                    # Template assets
│   └── assets/
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .env.local
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

### 2.2 Core Design Patterns

#### 2.2.1 API Layer Pattern
- RESTful API design for internal endpoints
- Route handlers with consistent error handling
- Request/response validation using Zod schemas
- Middleware for authentication and rate limiting

#### 2.2.2 Service Layer Pattern
```typescript
// lib/services/project.service.ts
export class ProjectService {
  async createProject(userId: string, data: CreateProjectInput) { }
  async getProjects(userId: string) { }
  async updateProject(projectId: string, data: UpdateProjectInput) { }
  async deleteProject(projectId: string) { }
  async deployProject(projectId: string) { }
}
```

#### 2.2.3 Repository Pattern (via Prisma)
- Database queries abstracted through Prisma ORM
- Type-safe database operations
- Transaction support for complex operations

#### 2.2.4 Template System Pattern
- Template definitions as configuration objects
- Dynamic rendering based on user customization
- Separation of template logic and presentation

## 3. Data Models

### 3.1 Database Schema (Prisma)

```prisma
// prisma/schema.prisma

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified DateTime?
  name          String?
  password      String    // Hashed
  image         String?
  tier          Tier      @default(FREE)
  
  projects      Project[]
  accounts      Account[]
  sessions      Session[]
  
  stripeCustomerId       String?   @unique
  stripeSubscriptionId   String?   @unique
  stripePriceId          String?
  stripeCurrentPeriodEnd DateTime?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@map("users")
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String  // "google" for OAuth
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([provider, providerAccountId])
  @@map("accounts")
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@map("sessions")
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  
  @@unique([identifier, token])
  @@map("verification_tokens")
}

model Project {
  id          String   @id @default(cuid())
  userId      String
  name        String
  slug        String   // URL-friendly name
  status      ProjectStatus @default(ACTIVE)
  
  // Google Sheets connection
  sheetConnectionType SheetConnectionType
  sheetId             String
  sheetName           String?
  sheetRange          String?
  googleAccessToken   String?  @db.Text // Encrypted
  googleRefreshToken  String?  @db.Text // Encrypted
  
  // Template & customization
  templateId          String
  customization       Json   // Visual customization settings
  advancedCode        String? @db.Text // Custom HTML/CSS/JS
  
  // Deployment
  deployedUrl         String?
  customDomain        String?  @unique
  lastDeployedAt      DateTime?
  
  // Analytics
  viewsToday          Int      @default(0)
  viewsTotal          Int      @default(0)
  apiCallsToday       Int      @default(0)
  apiCallsTotal       Int      @default(0)
  lastViewReset       DateTime @default(now())
  
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@unique([userId, slug])
  @@index([userId])
  @@map("projects")
}

enum Tier {
  FREE
  PAID
}

enum ProjectStatus {
  ACTIVE
  PAUSED
  DRAFT
}

enum SheetConnectionType {
  OAUTH
  PUBLIC
}
```

### 3.2 API Response Formats

#### Standard Response Wrapper
```typescript
type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    requestId: string;
  };
}
```

#### Public API Response (Sheet Data)
```typescript
type SheetDataResponse = {
  success: boolean;
  data: Record<string, any>[]; // Dynamic based on sheet columns
  metadata: {
    lastUpdated: string;
    recordCount: number;
    columns: string[];
  };
}
```

### 3.3 Key Type Definitions

```typescript
// types/project.ts
export type CreateProjectInput = {
  name: string;
  sheetConnectionType: 'OAUTH' | 'PUBLIC';
  sheetId: string;
  sheetRange?: string;
  templateId: string;
}

export type ProjectCustomization = {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
  };
  typography: {
    fontFamily: string;
    headingSize: 'sm' | 'md' | 'lg';
    bodySize: 'sm' | 'md' | 'lg';
  };
  layout: {
    columns: 2 | 3 | 4;
    spacing: 'compact' | 'default' | 'spacious';
    cardStyle: 'modern' | 'classic' | 'minimal';
  };
  branding?: {
    logo?: string;
    showSheetRocketBadge: boolean;
  };
}

// types/template.ts
export type Template = {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: 'menu' | 'directory' | 'portfolio' | 'pricing' | 'contact';
  htmlTemplate: string;
  cssTemplate: string;
  jsTemplate: string;
  requiredFields: string[];
  tier: 'FREE' | 'PAID';
}

// types/sheet.ts
export type SheetData = {
  headers: string[];
  rows: Record<string, any>[];
  metadata: {
    sheetId: string;
    sheetName: string;
    lastUpdated: Date;
  };
}
```

## 4. Core Feature Implementation

### 4.1 Authentication Flow

**Implementation Strategy**: NextAuth.js v5 with custom pages and email/password provider

**Key Components**:
1. Custom login/signup pages with React Hook Form
2. Email verification using verification tokens
3. Password reset flow with time-limited tokens
4. Session management with JWT strategy
5. Protected routes using middleware

**Security Measures**:
- bcrypt for password hashing (10 rounds)
- CSRF protection via NextAuth
- HTTP-only cookies for session tokens
- Rate limiting on auth endpoints (5 attempts per 15 minutes)

### 4.2 Google Sheets Integration

**Two Connection Modes**:

#### OAuth Mode
1. User clicks "Connect with Google"
2. Redirect to Google OAuth consent screen
3. User grants access to Google Sheets
4. Receive access token and refresh token
5. Store encrypted tokens in database
6. Use Google Sheets API to list and read sheets

**Implementation**:
```typescript
// lib/google-sheets.ts
export class GoogleSheetsService {
  private oauth2Client: OAuth2Client;
  
  async authenticateWithOAuth(code: string): Promise<Tokens> { }
  async listSheets(accessToken: string): Promise<SheetInfo[]> { }
  async getSheetData(sheetId: string, range: string): Promise<SheetData> { }
  async refreshAccessToken(refreshToken: string): Promise<string> { }
}
```

#### Public URL Mode
1. User makes sheet publicly accessible
2. User pastes sheet URL or ID
3. System validates access without authentication
4. Extract sheet ID from URL
5. Use Google Sheets API (public access) to read data

**Data Parsing**:
- First row = column headers (keys)
- Subsequent rows = data objects
- Empty cells = null or omitted
- Basic type inference (number, string, URL)

### 4.3 API Generation System

**Public API Endpoint**: `/api/public/[username]/[slug]`

**Implementation**:
```typescript
// app/api/public/[username]/[slug]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { username: string; slug: string } }
) {
  // 1. Find project by username + slug
  // 2. Check if project is active
  // 3. Implement rate limiting based on user tier
  // 4. Fetch data from Google Sheets
  // 5. Check cache (if paid tier with caching enabled)
  // 6. Transform and return data
  // 7. Track API call for analytics
}
```

**Rate Limiting Strategy**:
- Free tier: 100 requests/day per project
- Paid tier: Unlimited (with soft limit at 10,000/day)
- Implementation using Vercel Edge Config or Redis (Upstash)

**Caching Strategy** (Paid tier only):
- No caching: Real-time data
- 5min, 15min, 1hr caching options
- Cache invalidation on manual trigger
- Cache stored in Vercel KV or similar

### 4.4 Template System

**Template Structure**:
```typescript
// config/templates.ts
export const templates: Template[] = [
  {
    id: 'menu-modern',
    name: 'Modern Menu',
    description: 'Clean restaurant menu with images',
    category: 'menu',
    tier: 'FREE',
    htmlTemplate: `
      <div class="menu-container">
        {{#each items}}
        <div class="menu-item">
          <img src="{{image}}" alt="{{name}}" />
          <h3>{{name}}</h3>
          <p>{{description}}</p>
          <span class="price">{{price}}</span>
        </div>
        {{/each}}
      </div>
    `,
    cssTemplate: `...`,
    jsTemplate: `...`,
    requiredFields: ['name', 'price']
  }
]
```

**Rendering Engine**:
- Handlebars.js for template rendering
- Dynamic CSS injection based on customization
- Client-side JavaScript for interactivity
- Responsive by default (mobile-first)

**Visual Customization**:
- Color picker for theme colors
- Google Fonts integration
- Layout grid controls
- Real-time preview using iframe

**Advanced Mode**:
- Monaco Editor for HTML/CSS/JS editing
- Syntax validation
- Live preview with debounced updates
- Reset to default template option

### 4.5 Website Deployment

**Deployment Strategy**:
1. Generate static HTML from template + data
2. Inject customization CSS
3. Store generated files in Vercel Blob Storage
4. Serve via edge function at `{username}.sheetrocket.site/{slug}`

**Implementation**:
```typescript
// lib/services/deploy.service.ts
export class DeployService {
  async deployProject(projectId: string): Promise<string> {
    // 1. Fetch project and sheet data
    // 2. Render template with customization
    // 3. Generate static HTML/CSS/JS bundle
    // 4. Upload to Blob Storage
    // 5. Update project with deployed URL
    // 6. Return public URL
  }
}
```

**Custom Domain Support** (Paid tier):
- User adds CNAME record pointing to Vercel
- Verify domain ownership
- Issue SSL certificate
- Map domain to project in database
- Serve site from custom domain

### 4.6 Usage Analytics

**Tracking Implementation**:
- Increment counters on each API call/page view
- Store in database (projects table)
- Daily reset for `viewsToday` and `apiCallsToday`
- Implement using middleware or edge function

**Analytics Dashboard**:
- Real-time usage display
- Progress bars showing usage vs. limits
- 7-day historical chart
- Alert when reaching 80% of free tier limit

## 5. Delivery Phases

### Phase 1: Foundation (Week 1-2)
**Goal**: Set up project infrastructure and basic authentication

**Tasks**:
1. Initialize Next.js project with TypeScript and Tailwind CSS
2. Set up Prisma with PostgreSQL
3. Configure NextAuth.js for email/password authentication
4. Implement user registration, login, logout flows
5. Create email verification system
6. Build basic dashboard layout
7. Set up environment variables and deployment pipeline

**Verification**:
- User can sign up, verify email, and log in
- Protected routes require authentication
- Database migrations run successfully
- Project deploys to Vercel

### Phase 2: Google Sheets Integration (Week 2-3)
**Goal**: Connect Google Sheets and fetch data

**Tasks**:
1. Set up Google Cloud project and enable Sheets API
2. Implement OAuth flow for Google authentication
3. Implement public sheet URL validation
4. Create Google Sheets service for data fetching
5. Build sheet connection UI in dashboard
6. Store encrypted OAuth tokens
7. Test data fetching from various sheet formats

**Verification**:
- User can connect via OAuth and select a sheet
- User can connect via public URL
- Sheet data is correctly parsed and validated
- Tokens are securely stored and refreshed

### Phase 3: API Generation (Week 3-4)
**Goal**: Create public API endpoints for sheet data

**Tasks**:
1. Implement public API endpoint `/api/public/[username]/[slug]`
2. Add rate limiting based on user tier
3. Implement CORS configuration
4. Create API response formatting
5. Add error handling and validation
6. Implement basic analytics tracking (API calls)
7. Build API documentation page

**Verification**:
- Public API returns correct JSON data
- Rate limiting works correctly
- CORS allows web requests
- API calls are tracked in database

### Phase 4: Template System (Week 4-5)
**Goal**: Build template rendering and customization

**Tasks**:
1. Create 3 basic templates (menu, directory, portfolio)
2. Implement Handlebars template engine
3. Build visual customization UI (colors, fonts, layout)
4. Implement real-time preview system
5. Create template selection flow
6. Add responsive design to templates
7. Implement template rendering service

**Verification**:
- User can select from 3 templates
- Visual customization updates preview in real-time
- Templates are responsive on mobile
- Templates correctly display sheet data

### Phase 5: Website Deployment (Week 5-6)
**Goal**: Deploy user websites to public URLs

**Tasks**:
1. Implement deployment service
2. Set up Vercel Blob Storage for static files
3. Create edge function for serving user sites
4. Generate user website URLs
5. Implement subdomain routing
6. Add "Powered by SheetRocket" badge
7. Test deployment pipeline end-to-end

**Verification**:
- Deployed websites are accessible via public URL
- Sheet data updates reflect on website
- Websites load quickly (< 2s)
- Branding badge appears on free tier sites

### Phase 6: Dashboard & Project Management (Week 6-7)
**Goal**: Complete dashboard functionality

**Tasks**:
1. Build project list view with cards
2. Implement project CRUD operations
3. Add project settings page
4. Create usage analytics dashboard
5. Implement project status (active/paused)
6. Add quick actions (view site, view API, edit, delete)
7. Build user settings page

**Verification**:
- User can create, edit, and delete projects
- Dashboard shows accurate project information
- Analytics display correctly
- All quick actions work as expected

### Phase 7: Monetization (Week 7-8)
**Goal**: Implement tier system and payment

**Tasks**:
1. Set up Stripe account and API keys
2. Implement Stripe Checkout integration
3. Create pricing page
4. Build subscription management
5. Implement tier-based feature gating
6. Add Stripe webhooks for subscription events
7. Implement usage limit enforcement
8. Create upgrade prompts in dashboard

**Verification**:
- User can upgrade to paid tier via Stripe
- Subscription status syncs correctly
- Tier-based features are properly gated
- Webhooks update user tier in real-time

### Phase 8: Polish & Testing (Week 8-9)
**Goal**: Refine UX, fix bugs, optimize performance

**Tasks**:
1. Comprehensive testing (unit + integration)
2. Performance optimization (API response times, page load)
3. UI/UX improvements based on testing
4. Error handling and user feedback improvements
5. Security audit (XSS, CSRF, injection)
6. Mobile responsiveness testing
7. Documentation and onboarding flow
8. Pre-launch bug fixes

**Verification**:
- All critical user flows work smoothly
- API p95 latency < 500ms
- No major security vulnerabilities
- Mobile experience is polished

### Phase 9: Launch Preparation (Week 9)
**Goal**: Prepare for public launch

**Tasks**:
1. Set up production environment
2. Configure domain and SSL
3. Set up monitoring and logging (Sentry, Vercel Analytics)
4. Create landing page content
5. Prepare marketing materials
6. Set up customer support (email)
7. Create initial help documentation
8. Final production testing

**Verification**:
- Production environment is stable
- Monitoring tools are active
- Landing page is live
- Support channel is ready

## 6. Verification Approach

### 6.1 Development Practices

**Code Quality**:
- TypeScript strict mode enabled
- ESLint with recommended rules
- Prettier for code formatting
- Pre-commit hooks with Husky

**Testing Strategy**:
- Unit tests for utility functions and services
- Integration tests for API routes
- Component tests for critical UI components
- E2E tests for main user flows (optional for MVP)

**Commands**:
```bash
pnpm lint          # Run ESLint
pnpm type-check    # Run TypeScript compiler
pnpm test          # Run Vitest unit tests
pnpm test:e2e      # Run Playwright E2E tests
pnpm build         # Build production bundle
```

### 6.2 Testing Requirements

**Unit Tests** (Target: 60% coverage):
- `lib/google-sheets.ts`: Sheet data fetching and parsing
- `lib/rate-limit.ts`: Rate limiting logic
- `lib/services/*.ts`: All service layer functions
- `lib/utils.ts`: Utility functions

**Integration Tests**:
- API routes: `/api/projects/*`, `/api/sheets/*`, `/api/public/*`
- Authentication flows
- Stripe webhook handling

**Manual Testing Checklist**:
- [ ] User signup and email verification
- [ ] Google OAuth sheet connection
- [ ] Public sheet URL connection
- [ ] Template selection and customization
- [ ] Website deployment and access
- [ ] API endpoint functionality
- [ ] Stripe payment flow
- [ ] Usage limits enforcement
- [ ] Mobile responsiveness

### 6.3 Performance Benchmarks

**Target Metrics**:
- Public API response time: < 500ms (p95)
- Dashboard page load: < 1.5s (p95)
- User website load: < 2s (p95)
- Database query time: < 100ms (p95)

**Monitoring**:
- Vercel Analytics for performance tracking
- Sentry for error tracking
- Database query monitoring via Prisma

### 6.4 Security Checklist

- [ ] All passwords hashed with bcrypt
- [ ] OAuth tokens encrypted at rest
- [ ] CSRF protection enabled
- [ ] Rate limiting on all public endpoints
- [ ] Input validation with Zod on all API routes
- [ ] SQL injection prevention (via Prisma parameterized queries)
- [ ] XSS prevention (React escaping + DOMPurify for user HTML)
- [ ] HTTPS enforced in production
- [ ] Environment variables properly secured
- [ ] Stripe webhook signature verification

## 7. Technical Risks & Mitigations

### 7.1 Google Sheets API Quotas

**Risk**: Exceeding Google Sheets API quota limits

**Mitigation**:
- Implement caching for paid tier users
- Use batch requests where possible
- Monitor quota usage
- Implement exponential backoff on rate limit errors
- Consider upgrading to Google Workspace API if needed

### 7.2 Cold Start Latency

**Risk**: Serverless function cold starts causing slow API responses

**Mitigation**:
- Use Vercel Edge Functions for public API endpoints
- Keep functions lightweight and optimize imports
- Consider warming functions with scheduled requests
- Set appropriate timeout configurations

### 7.3 Database Connection Limits

**Risk**: Hitting PostgreSQL connection limits with serverless functions

**Mitigation**:
- Use Prisma connection pooling
- Configure appropriate connection pool size
- Use Vercel Postgres with Prisma Data Proxy
- Monitor active connections

### 7.4 OAuth Token Management

**Risk**: Expired tokens breaking sheet connections

**Mitigation**:
- Implement automatic token refresh before expiration
- Store refresh tokens securely
- Graceful error handling with user notification
- Background job to refresh tokens proactively

### 7.5 User-Generated Content Security

**Risk**: XSS attacks via custom HTML in advanced mode

**Mitigation**:
- Sanitize user HTML with DOMPurify
- Use Content Security Policy (CSP) headers
- Render user sites in isolated sandbox
- Warn users about security risks in advanced mode
- Implement template validation

## 8. Future Enhancements (Post-MVP)

### 8.1 Phase 2 Features
- Advanced code editor mode
- 5+ additional templates
- Custom domain support improvements
- API filtering and query parameters
- Email notifications for usage alerts
- Advanced analytics dashboard

### 8.2 Phase 3 Features
- Webhooks for sheet data changes
- Form builder for data collection
- Multiple sheets in one project
- CSV/Excel upload alternative
- Website password protection
- E-commerce integration (Stripe checkout)

### 8.3 Phase 4+ Features
- Template marketplace
- White-label/agency tier
- Team collaboration features
- Version control for templates
- Mobile app
- Third-party integrations

## 9. Dependencies & Prerequisites

### 9.1 External Services Setup

**Required**:
1. Vercel account (deployment)
2. Vercel Postgres database (or Supabase)
3. Google Cloud project with Sheets API enabled
4. Stripe account (production + test mode)
5. Email service (Resend or SendGrid)

**Optional**:
6. Sentry account (error tracking)
7. Upstash Redis (advanced rate limiting)
8. Cloudflare (custom domain DNS)

### 9.2 Environment Variables

```bash
# Database
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generated-secret"

# Google OAuth & Sheets API
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GOOGLE_API_KEY="..."

# Stripe
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID="price_..."

# Email
RESEND_API_KEY="..."
FROM_EMAIL="noreply@sheetrocket.io"

# Blob Storage
BLOB_READ_WRITE_TOKEN="..."

# Optional
SENTRY_DSN="..."
UPSTASH_REDIS_URL="..."
```

## 10. Success Criteria

The MVP is considered complete when:

1. ✅ A user can sign up, verify email, and log in
2. ✅ A user can connect a Google Sheet (OAuth or public URL)
3. ✅ Sheet data is correctly fetched and parsed
4. ✅ A public API endpoint returns sheet data as JSON
5. ✅ A user can select from 3 templates
6. ✅ Visual customization (colors, fonts) works with live preview
7. ✅ A website is deployed and accessible via public URL
8. ✅ Sheet data changes reflect on the website
9. ✅ Dashboard shows all user projects
10. ✅ Free tier limits are enforced (1 sheet, 100 views/day)
11. ✅ Paid tier upgrade via Stripe works
12. ✅ Usage analytics display correctly
13. ✅ API p95 latency < 500ms
14. ✅ Website p95 load time < 2s
15. ✅ All security measures are implemented

---

**Next Steps**: Proceed to Planning phase to break down implementation into concrete, actionable tasks.
