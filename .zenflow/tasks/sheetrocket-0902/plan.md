# Full SDD workflow

## Configuration
- **Artifacts Path**: {@artifacts_path} → `.zenflow/tasks/{task_id}`

---

## Workflow Steps

### [x] Step: Requirements
<!-- chat-id: 9c860a29-ff92-4d62-9331-80eb2241fe26 -->

Create a Product Requirements Document (PRD) based on the feature description.

1. Review existing codebase to understand current architecture and patterns
2. Analyze the feature definition and identify unclear aspects
3. Ask the user for clarifications on aspects that significantly impact scope or user experience
4. Make reasonable decisions for minor details based on context and conventions
5. If user can't clarify, make a decision, state the assumption, and continue

Save the PRD to `{@artifacts_path}/requirements.md`.

### [x] Step: Technical Specification
<!-- chat-id: d3b8b63a-8e99-4cbf-978b-a6eaea4a3b1d -->

Create a technical specification based on the PRD in `{@artifacts_path}/requirements.md`.

1. Review existing codebase architecture and identify reusable components
2. Define the implementation approach

Save to `{@artifacts_path}/spec.md` with:
- Technical context (language, dependencies)
- Implementation approach referencing existing code patterns
- Source code structure changes
- Data model / API / interface changes
- Delivery phases (incremental, testable milestones)
- Verification approach using project lint/test commands

### [x] Step: Planning
<!-- chat-id: 569c62e6-8ad4-4925-943e-593f9f7203fe -->

Create a detailed implementation plan based on `{@artifacts_path}/spec.md`.

1. Break down the work into concrete tasks
2. Each task should reference relevant contracts and include verification steps
3. Replace the Implementation step below with the planned tasks

Rule of thumb for step size: each step should represent a coherent unit of work (e.g., implement a component, add an API endpoint, write tests for a module). Avoid steps that are too granular (single function) or too broad (entire feature).

If the feature is trivial and doesn't warrant full specification, update this workflow to remove unnecessary steps and explain the reasoning to the user.

Save to `{@artifacts_path}/plan.md`.

## Implementation Tasks

### Phase 1: Foundation & Project Setup

### [x] Step: Initialize Next.js Project
<!-- chat-id: 0df72bab-1f7b-48f1-9163-633957bff843 -->
- Create Next.js 14+ project with TypeScript and App Router
- Configure Tailwind CSS and shadcn/ui
- Set up pnpm as package manager
- Configure ESLint, Prettier, and TypeScript strict mode
- Create basic folder structure (app/, components/, lib/, types/)
- Set up .gitignore with node_modules, .env, dist, etc.
- **Verification**: `pnpm install`, `pnpm lint`, `pnpm build` all succeed

### [x] Step: Database Setup
- Set up Supabase PostgreSQL instance
- Install and configure Prisma ORM
- Create initial Prisma schema (Waitlist model for email collection)
- Create and run initial database migration
- Set up Prisma client singleton
- **Verification**: `pnpm prisma migrate dev` succeeds, database is accessible

### [x] Step: Landing Page with Email Waitlist
- Design and implement modern landing page with animations
- Add hero section with compelling copy and CTAs
- Create features section highlighting key benefits
- Add "How it works" section with visual flow
- Include pricing preview section
- Add glass morphism effects and smooth animations
- Build email waitlist modal with form validation
- Create API endpoint to save emails to database
- Add success/error states for email submission
- Ensure fully responsive design (mobile-first)
- **Verification**: Landing page looks professional, animations work smoothly, email submission saves to database

### [x] Step: Authentication System
<!-- chat-id: d21147c2-bf95-4446-9b42-5c569e0f4ec7 -->
- Install NextAuth.js v5 (Auth.js)
- Configure NextAuth with email/password provider
- Create authentication API route: `/api/auth/[...nextauth]/route.ts`
- Implement password hashing with bcrypt
- Create email verification token system
- Build login page with React Hook Form + Zod validation
- Build signup page with form validation
- Create email verification flow
- Implement password reset flow
- Set up protected route middleware
- **Verification**: User can sign up, receive verification email, log in, and access protected routes

### [x] Step: Email Service Integration
<!-- chat-id: b6ecb1ba-8fcd-41a1-8675-92c3c57368d4 -->
- Set up Resend or SendGrid account
- Configure email templates for verification and password reset
- Implement email sending service in `lib/email.ts`
- Test email delivery in development
- **Verification**: Verification and password reset emails are sent successfully

### [x] Step: Basic Dashboard Layout
<!-- chat-id: 876d4acb-4b8e-4e69-a8bc-36266ec07082 -->
- Create dashboard route group: `app/(dashboard)/`
- Build dashboard layout with navigation
- Create protected dashboard home page
- Add user settings page skeleton
- Implement logout functionality
- **Verification**: Authenticated users can access dashboard and navigate between pages

### [x] Step: Deployment Pipeline
<!-- chat-id: 20982ec4-f8b4-4dae-9700-6cbfa309eaf6 -->
- Create Vercel project and link to repository
- Configure environment variables in Vercel
- Set up preview deployments for branches
- Configure production deployment
- Test deployment pipeline
- **Verification**: Project successfully deploys to Vercel

---

### Phase 2: Google Sheets Integration

### [x] Step: Google Cloud Setup
<!-- chat-id: 7cf5c17b-2000-4c36-83df-9a6bdb4890c7 -->
- Create Google Cloud project
- Enable Google Sheets API
- Configure OAuth 2.0 credentials (client ID and secret)
- Set up OAuth consent screen
- Add test users if in development mode
- **Verification**: Google OAuth credentials are configured and accessible

### [x] Step: Google Sheets Service - OAuth Flow
- Install Google APIs client library
- Create `lib/google-sheets.ts` service class
- Implement OAuth authentication flow
- Implement token storage (encrypted in database)
- Implement token refresh mechanism
- Add Account model to Prisma schema for OAuth tokens
- **Verification**: User can authenticate with Google and tokens are stored securely

### [x] Step: Google Sheets Service - Data Fetching
- Implement sheet listing functionality (get user's sheets)
- Implement sheet data fetching by ID and range
- Create sheet data parser (headers + rows → JSON)
- Handle empty cells and basic type inference
- Add error handling for API failures
- **Verification**: Can fetch and parse data from a test Google Sheet

### [x] Step: Public Sheet Connection
- Implement public sheet URL parser (extract sheet ID)
- Implement public sheet validation (check if accessible)
- Create API endpoint: `/api/sheets/validate/route.ts`
- Add UI for pasting sheet URL
- Test with various sheet URL formats
- **Verification**: Can connect to public sheets via URL without OAuth

### [x] Step: Project Model & CRUD
<!-- chat-id: 906eb50e-1a8a-4128-8b31-ee30c883d975 -->
- Add Project model to Prisma schema with all fields
- Create migration for Project model
- Implement project service in `lib/services/project.service.ts`
- Create API routes: `/api/projects/route.ts` (GET, POST)
- Create API route: `/api/projects/[id]/route.ts` (GET, PATCH, DELETE)
- **Verification**: Projects can be created, read, updated, and deleted via API

### [x] Step: New Project Wizard UI
- Create new project page: `app/(dashboard)/dashboard/new/page.tsx`
- Build multi-step wizard (connection method → sheet selection → template)
- Implement OAuth connection flow UI
- Implement public URL connection flow UI
- Add sheet preview after connection
- **Verification**: User can create a new project and connect a Google Sheet

---

### Phase 3: Public API Generation

### [x] Step: Public API Endpoint
<!-- chat-id: dcd78299-4b00-4e05-8a06-e2da827e6b48 -->
- Create public API route: `/app/api/public/[username]/[slug]/route.ts`
- Implement username/slug to project lookup
- Implement project status check (active/paused)
- Fetch sheet data and return as JSON
- Format API response with metadata
- Add CORS configuration
- **Verification**: Public API returns correct sheet data as JSON

### [x] Step: Rate Limiting System
<!-- chat-id: 8902d0a2-3229-49f2-b5e1-e95e40fc7afd -->
- Create rate limiting utility in `lib/rate-limit.ts`
- Implement per-project daily request counter
- Add rate limit enforcement to public API
- Return appropriate HTTP 429 status when limit exceeded
- Track API calls in Project model (apiCallsToday, apiCallsTotal)
- Implement daily counter reset logic
- **Verification**: Rate limiting works correctly for free tier (100 requests/day)

### [x] Step: API Analytics Tracking
<!-- chat-id: 56e41d80-0cb4-4de6-9c77-fcdd73393ce8 -->
- Increment API call counters on each request
- Implement background job for daily counter reset
- Create analytics display in dashboard
- Show current usage vs. limits
- **Verification**: API calls are tracked and displayed accurately in dashboard

### [x] Step: Error Handling & Validation
<!-- chat-id: c38028ff-308a-4a81-a9eb-b252458f1cc3 -->
- Implement consistent error response format
- Add input validation with Zod
- Handle Google Sheets API errors gracefully
- Add request logging for debugging
- Create error boundary components
- **Verification**: API returns meaningful error messages for invalid requests

---

### Phase 4: Template System

### [x] Step: Template Configuration
<!-- chat-id: d71be771-2811-4cc6-ba90-431275104f7f -->
- Create template type definitions in `types/template.ts`
- Create template configuration in `config/templates.ts`
- Design 3 initial templates (menu, directory, portfolio)
- Define required fields for each template
- Create template HTML/CSS/JS structure
- **Verification**: Template configurations are defined and accessible

### [x] Step: Template Rendering Engine
<!-- chat-id: 89f256a2-3c1b-438a-9208-19f77762fe34 -->
- Install Handlebars.js for template rendering
- Create template service in `lib/services/template.service.ts`
- Implement template rendering with data injection
- Create template components in `components/templates/`
- Build menu template component
- Build directory template component
- Build portfolio template component
- **Verification**: Templates render correctly with sample data

### [x] Step: Visual Customization System
<!-- chat-id: 97f2f78b-ce64-43dd-9811-0b771c48eaa6 -->
- Create customization type definitions in `types/project.ts`
- Add customization JSON field to Project model
- Create color picker UI components
- Create font selector (Google Fonts integration)
- Create layout controls (columns, spacing)
- Implement CSS generation from customization settings
- **Verification**: Customization options generate correct CSS

### [x] Step: Template Editor UI
<!-- chat-id: b13f9b60-593b-44c0-b3de-74c856d51260 -->
- Create template editor page: `app/(dashboard)/dashboard/[projectId]/edit/page.tsx`
- Build template selector component
- Build visual customization panel
- Implement real-time preview with iframe
- Add mobile/desktop preview toggle
- Implement save customization functionality
- **Verification**: User can customize template and see changes in real-time

### [x] Step: Advanced Code Editor (Optional for MVP)
<!-- chat-id: fc87b971-a004-4e9d-8dc3-c6b73e342081 -->
- Install Monaco Editor
- Create code editor component
- Implement HTML/CSS/JS tabs
- Add syntax highlighting and validation
- Implement live preview with debounce
- Add reset to default option
- Add warning about overriding visual customizations
- **Verification**: Advanced users can edit template code directly

---

### Phase 5: Website Deployment

### [x] Step: Static Site Generation
<!-- chat-id: cd3baa07-e870-49f4-a021-65bbd78acbd1 -->
- Create deployment service in `lib/services/deploy.service.ts`
- Implement HTML generation from template + customization
- Implement CSS injection with user styles
- Implement JS bundling for interactivity
- Create complete static site bundle
- **Verification**: Can generate static HTML/CSS/JS from project settings

### [x] Step: Blob Storage Integration
<!-- chat-id: ed5831bd-d570-41d6-bbb4-b835dccca991 -->
- Set up Vercel Blob Storage
- Create storage utility in `lib/storage.ts`
- Implement file upload to blob storage
- Implement file retrieval from blob storage
- Store deployed site files
- **Verification**: Static files are uploaded and retrievable from blob storage

### [x] Step: User Site Serving
<!-- chat-id: a4a1fd64-f01e-4b49-9bce-9362e7406e2e -->
- Create site serving route: `app/sites/[username]/[slug]/route.ts` (using route handler for raw HTML)
- Implement subdomain/path routing in `middleware.ts`
- Fetch deployed site from blob storage
- Serve HTML with proper headers
- Handle 404 for non-existent projects
- **Verification**: User sites are accessible at `{username}.sheetrocket.site/{slug}`

### [ ] Step: Deployment API & UI
<!-- chat-id: 331604f3-dec3-47b0-b628-e94e7ea2ccb2 -->
- Create deploy API endpoint: `/api/deploy/route.ts`
- Implement deployment trigger from editor
- Add deployment status tracking
- Create deployment history UI
- Add "Powered by SheetRocket" badge to free tier sites
- **Verification**: User can deploy site and access it via public URL

### [ ] Step: Live Data Integration
- Implement client-side data fetching from public API
- Add JavaScript to templates for dynamic data loading
- Implement auto-refresh mechanism (optional)
- Test data updates reflect on deployed sites
- **Verification**: Sheet data changes appear on deployed websites

---

### Phase 6: Dashboard & Project Management

### [ ] Step: Project List View
- Create dashboard home page with project list
- Build project card component
- Display project metadata (name, template, status, views)
- Implement quick actions (view site, view API, edit, delete)
- Add empty state for no projects
- **Verification**: Dashboard displays all user projects with correct information

### [ ] Step: Project Overview Page
- Create project overview page: `app/(dashboard)/dashboard/[projectId]/page.tsx`
- Display project details and statistics
- Show deployed URL and API endpoint
- Add quick edit and settings links
- Display recent analytics
- **Verification**: Project overview shows comprehensive project information

### [ ] Step: Project Settings Page
- Create settings page: `app/(dashboard)/dashboard/[projectId]/settings/page.tsx`
- Implement project name and slug editing
- Add project status toggle (active/paused)
- Implement project deletion with confirmation
- Add sheet reconnection option
- **Verification**: User can update project settings

### [ ] Step: Usage Analytics Dashboard
- Create analytics components
- Display daily views and API calls
- Show usage vs. tier limits with progress bars
- Create 7-day historical chart
- Add export/download analytics option
- **Verification**: Analytics display accurately and update in real-time

### [ ] Step: User Settings & Profile
- Create user settings page: `app/(dashboard)/settings/page.tsx`
- Implement profile editing (name, email)
- Add password change functionality
- Display current subscription tier
- Add account deletion option
- **Verification**: User can update profile and settings

---

### Phase 7: Monetization & Stripe Integration

### [ ] Step: Stripe Setup
- Create Stripe account (test and production)
- Install Stripe SDK
- Configure Stripe API keys
- Create Stripe products and prices
- Set up Stripe webhooks
- **Verification**: Stripe account is configured and accessible

### [ ] Step: Tier System Implementation
- Add tier field to User model
- Implement tier checking middleware
- Create tier configuration in `config/tiers.ts`
- Implement feature gating based on tier
- Add tier badge to dashboard
- **Verification**: Tier-based features are properly restricted

### [ ] Step: Pricing Page
- Create pricing page: `app/(marketing)/pricing/page.tsx`
- Display free and paid tier features
- Add "Upgrade" CTA buttons
- Show current tier for logged-in users
- Create comparison table
- **Verification**: Pricing page displays correctly and is responsive

### [ ] Step: Stripe Checkout Integration
- Create Stripe checkout service in `lib/stripe.ts`
- Implement checkout session creation
- Create checkout API endpoint
- Build upgrade flow in dashboard
- Redirect to Stripe Checkout
- Handle successful payment redirect
- **Verification**: User can initiate checkout and complete payment

### [ ] Step: Subscription Management
- Implement Stripe webhook handler: `/api/webhooks/stripe/route.ts`
- Handle subscription.created event
- Handle subscription.updated event
- Handle subscription.deleted event
- Update user tier in database on events
- Implement subscription cancellation flow
- Add billing portal integration
- **Verification**: Subscription status syncs correctly between Stripe and database

### [ ] Step: Usage Limit Enforcement
- Implement tier limit checks in public API
- Implement view counting per project
- Add upgrade prompts when approaching limits
- Display limit warnings at 80% usage
- Block access when limits exceeded (free tier)
- **Verification**: Free tier limits are enforced correctly

---

### Phase 8: Polish, Testing & Optimization

### [ ] Step: Marketing Pages
- Create homepage: `app/(marketing)/page.tsx`
- Build hero section with value proposition
- Add features section
- Create demo/examples section
- Add testimonials placeholder
- Create footer with links
- **Verification**: Homepage is visually appealing and explains product clearly

### [ ] Step: Onboarding Flow
- Create welcome/onboarding modal for new users
- Add tooltips for key features
- Create help documentation pages
- Add contextual help in editor
- Implement guided tour (optional)
- **Verification**: New users understand how to create their first project

### [ ] Step: Error Handling & User Feedback
- Implement toast notifications for success/error
- Add loading states to all async actions
- Create error pages (404, 500)
- Improve error messages for common issues
- Add retry mechanisms for failed requests
- **Verification**: All user actions provide clear feedback

### [ ] Step: Performance Optimization
- Optimize bundle size (code splitting)
- Implement lazy loading for components
- Optimize images and assets
- Add caching headers
- Implement database query optimization
- Run Lighthouse performance audit
- **Verification**: API p95 < 500ms, page load p95 < 2s

### [ ] Step: Security Audit
- Review all authentication flows
- Test CSRF protection
- Verify input validation on all endpoints
- Test rate limiting effectiveness
- Review XSS prevention measures
- Implement Content Security Policy
- Test OAuth token security
- **Verification**: No critical security vulnerabilities found

### [ ] Step: Mobile Responsiveness
- Test all pages on mobile devices
- Optimize touch interactions
- Test deployed templates on mobile
- Fix any layout issues
- Test forms on mobile keyboards
- **Verification**: All features work smoothly on mobile

### [ ] Step: Unit & Integration Tests
- Write tests for Google Sheets service
- Write tests for rate limiting logic
- Write tests for template rendering
- Write tests for authentication flows
- Write tests for API endpoints
- Run test suite and achieve >60% coverage
- **Verification**: `pnpm test` passes with adequate coverage

### [ ] Step: End-to-End Testing
- Set up Playwright (optional for MVP)
- Write E2E test for complete user flow
- Test signup → connect sheet → customize → deploy
- Test upgrade flow
- Test sheet data updates
- **Verification**: Critical user paths work end-to-end

---

### Phase 9: Launch Preparation

### [ ] Step: Production Environment Setup
- Configure production environment variables
- Set up production database
- Configure production Stripe keys
- Set up production email service
- Configure production domain
- **Verification**: Production environment is fully configured

### [ ] Step: Monitoring & Logging
- Set up Sentry for error tracking
- Configure Vercel Analytics
- Set up database monitoring
- Create alert rules for critical errors
- Test error reporting
- **Verification**: Monitoring tools are active and reporting correctly

### [ ] Step: Documentation
- Create user guide/help center
- Document API usage with examples
- Create FAQ section
- Write troubleshooting guides
- Document template customization
- **Verification**: Documentation is comprehensive and accessible

### [ ] Step: Customer Support Setup
- Set up support email
- Create support ticket system (or use email)
- Prepare response templates
- Create internal support documentation
- **Verification**: Support channel is ready and tested

### [ ] Step: Final Production Testing
- Run full regression test suite
- Test all critical user flows in production
- Verify Stripe payments work correctly
- Test email delivery
- Verify all integrations work
- Load test API endpoints
- **Verification**: All systems operational in production

### [ ] Step: Soft Launch
- Deploy to production
- Create first test users
- Monitor error logs and performance
- Gather initial feedback
- Fix any critical issues
- **Verification**: Application is stable and functional

---

## Verification Commands

Throughout implementation, use these commands to verify code quality:

```bash
pnpm install          # Install dependencies
pnpm dev             # Start development server
pnpm lint            # Run ESLint
pnpm type-check      # TypeScript type checking
pnpm test            # Run unit tests
pnpm test:e2e        # Run E2E tests
pnpm build           # Build for production
pnpm prisma migrate dev    # Run database migrations
pnpm prisma studio   # Open Prisma Studio
```

## Success Criteria

The implementation is complete when all 15 success criteria from the spec are met:

1. ✅ User can sign up, verify email, and log in
2. ✅ User can connect Google Sheet (OAuth or public URL)
3. ✅ Sheet data is correctly fetched and parsed
4. ✅ Public API endpoint returns sheet data as JSON
5. ✅ User can select from 3 templates
6. ✅ Visual customization works with live preview
7. ✅ Website is deployed and accessible via public URL
8. ✅ Sheet data changes reflect on website
9. ✅ Dashboard shows all user projects
10. ✅ Free tier limits are enforced (1 sheet, 100 views/day)
11. ✅ Paid tier upgrade via Stripe works
12. ✅ Usage analytics display correctly
13. ✅ API p95 latency < 500ms
14. ✅ Website p95 load time < 2s
15. ✅ All security measures implemented
