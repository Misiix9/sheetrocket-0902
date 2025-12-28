# SheetRocket - Product Requirements Document

## Product Overview

**Product Name**: SheetRocket  
**Tagline**: "Turn any Google Sheet into a website or API in 30 seconds."  
**Version**: 1.0  
**Last Updated**: December 28, 2025

### Vision
Enable small businesses and non-technical users to create data-driven websites without learning complex CMS platforms by leveraging Google Sheets as their content management system.

### Problem Statement
Small businesses (restaurants, realtors, freelancers) use Google Sheets for managing their data but struggle to display this data on websites. Traditional CMS platforms like WordPress are too complex and have steep learning curves. Users want a simple solution where updating a cell in Google Sheets instantly updates their website.

## Target Users

### Primary Personas

1. **Small Business Owner** (Restaurant, Cafe)
   - Manages menu items and prices in Google Sheets
   - Needs to display menu on website
   - Updates prices/items frequently
   - No technical background

2. **Realtor/Agent**
   - Maintains property listings in Sheets
   - Wants a simple property showcase website
   - Updates listings regularly
   - Limited technical skills

3. **Freelancer/Consultant**
   - Tracks portfolio projects in Sheets
   - Needs portfolio website
   - Wants simple customization
   - Some technical knowledge

4. **Solopreneur**
   - Manages product catalog in Sheets
   - Needs simple e-commerce display
   - Budget-conscious
   - Basic technical skills

## Core Features

### 1. User Authentication & Account Management

**Requirements:**
- User registration with email/password
- Email verification
- Login/logout functionality
- Password reset flow
- User dashboard showing all projects

**User Flow:**
```
New User → Sign Up → Verify Email → Dashboard → Create Project
Returning User → Login → Dashboard → Manage Projects
```

### 2. Google Sheets Integration

**Requirements:**
- Support two connection methods:
  - **OAuth Method**: Users authenticate with Google, granting SheetRocket access to their sheets
  - **Public Sheet Method**: Users make their sheet public and paste the sheet URL/ID
- Sheet connection validation
- Automatic schema detection (column headers → data fields)
- Real-time data synchronization
- Support for multiple sheets within one Google Sheets document (tabs)

**Connection Flow:**
```
Dashboard → New Project → Choose Connection Method
  → OAuth: Google OAuth Flow → Select Sheet → Confirm
  → Public: Paste Sheet URL → Validate → Confirm
```

**Data Handling:**
- First row treated as headers/keys
- Subsequent rows as data entries
- Support for basic data types: text, numbers, URLs (for images)
- Empty rows ignored

### 3. API Generation

**Requirements:**
- Instant API endpoint creation upon sheet connection
- API URL format: `api.sheetrocket.io/{username}/{project-slug}`
- JSON response format
- CORS enabled for web usage
- Real-time data (no caching on free tier, configurable on paid tier)

**API Response Format:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Burger",
      "price": "$10",
      "image": "https://example.com/burger.jpg"
    }
  ],
  "metadata": {
    "lastUpdated": "2025-12-28T14:30:00Z",
    "recordCount": 1
  }
}
```

**API Features:**
- GET endpoint for retrieving all data
- Query parameters for filtering (paid tier)
- Rate limiting based on tier

### 4. Website Template System

**Requirements:**

#### Visual Customization Mode (Default)
- Pre-built responsive templates:
  - Menu/Catalog template
  - Directory/Listing template
  - Portfolio template
  - Pricing table template
  - Contact/Team directory template
- Visual customization panel:
  - **Colors**: Primary, secondary, background, text colors (color picker)
  - **Typography**: Font family selection (Google Fonts), font sizes (headings, body)
  - **Spacing**: Padding, margins (presets: compact, default, spacious)
  - **Images**: Logo upload, background images
  - **Layout**: Grid columns (2, 3, 4 columns), card style (modern, classic, minimal)
- Real-time preview of changes
- Mobile responsive preview mode

#### Advanced Code Editor Mode
- Full HTML/CSS/JavaScript editor
- Access to template source code
- Live preview
- Syntax highlighting
- Code validation
- Ability to reset to original template
- Warning: "Changes in advanced mode override visual customizations"

**Template Selection Flow:**
```
Project Created → Choose Template → Visual Customization → Preview
  → Advanced Mode (optional) → Edit Code → Preview → Publish
```

### 5. Website Hosting & Deployment

**Requirements:**
- Automatic deployment on template customization
- Public website URL: `{username}.sheetrocket.site/{project-slug}`
- Custom domain support (paid tier only)
- SSL/HTTPS by default
- CDN delivery for fast loading

### 6. Dashboard & Project Management

**Requirements:**
- List all user projects
- Project cards showing:
  - Project name
  - Template type
  - Status (active/paused)
  - View count (current day)
  - Quick actions: View site, View API, Edit, Delete
- Create new project button
- Account settings
- Subscription management

### 7. Monetization & Tier System

#### Free Tier
- 1 Google Sheet connection
- 100 page views per day
- Basic templates
- Visual customization
- Standard API access
- Community support
- SheetRocket branding on website

#### Paid Tier ($9/month)
- Unlimited Google Sheet connections
- Unlimited page views
- All templates
- Visual customization + Advanced mode
- Image URL support with automatic optimization
- Custom domain support
- Priority API access (lower latency)
- Remove SheetRocket branding
- Email support
- API caching options (5min, 15min, 1hr for better performance)

**Billing:**
- Stripe integration
- Monthly subscription billing
- Credit card payment
- Trial period: 14 days free (optional)
- Upgrade/downgrade anytime
- Usage alerts when approaching limits

### 8. Usage Analytics

**Requirements:**
- Daily page view counter per project
- API call counter
- Usage dashboard showing:
  - Current tier limits
  - Usage vs limits visualization
  - Historical usage (last 7 days)
- Alert when approaching limits (80% of free tier)

## Technical Requirements

### Technology Stack
- **Frontend**: React/Next.js (TypeScript)
- **Backend**: Node.js/TypeScript serverless functions
- **Deployment**: Vercel
- **Database**: PostgreSQL (user accounts, projects, settings)
- **Authentication**: NextAuth.js or Clerk
- **Payment**: Stripe
- **Google Sheets API**: Google APIs Node.js client
- **Storage**: Vercel Blob or S3 (for user uploads like logos)

### Performance Requirements
- API response time: < 500ms (p95)
- Website load time: < 2s (p95)
- Real-time updates: Sheet changes reflected within 5 seconds
- 99.9% uptime SLA

### Security Requirements
- HTTPS everywhere
- OAuth tokens encrypted at rest
- Rate limiting on API endpoints
- CSRF protection
- XSS prevention in templates
- SQL injection prevention
- Secure password hashing (bcrypt)

### Scalability Considerations
- Serverless architecture for auto-scaling
- Database connection pooling
- API rate limiting per user tier
- Efficient Google Sheets API quota usage

## User Flows

### Flow 1: New User Creates First Project
1. User visits sheetrocket.io
2. Clicks "Get Started" or "Sign Up"
3. Creates account (email + password)
4. Verifies email
5. Redirected to dashboard
6. Clicks "Create New Project"
7. Enters project name
8. Chooses connection method (OAuth or Public URL)
9. Connects Google Sheet
10. System validates sheet and shows preview
11. User selects template
12. User customizes template (colors, fonts)
13. User previews website
14. User clicks "Publish"
15. System generates API and website
16. User receives both URLs

### Flow 2: Existing User Updates Content
1. User updates Google Sheet (changes price)
2. SheetRocket detects change (webhook or polling)
3. API cache invalidated (if enabled)
4. Next API call returns fresh data
5. Website displays updated data

### Flow 3: User Upgrades to Paid Tier
1. User approaches free tier limits
2. Dashboard shows upgrade prompt
3. User clicks "Upgrade"
4. Redirected to pricing page
5. Selects paid plan
6. Enters payment details (Stripe)
7. Payment processed
8. Account upgraded immediately
9. New features unlocked

## MVP Scope (Phase 1)

### Must Have
- User authentication (signup, login, logout)
- Google Sheets connection (both OAuth and public URL)
- Basic API generation
- 2-3 basic templates (menu, directory, portfolio)
- Visual customization (colors, fonts only)
- Basic dashboard
- Free tier implementation
- Real-time data sync

### Should Have
- Advanced code editor mode
- Paid tier with Stripe integration
- Custom domain support
- Usage analytics
- 5+ templates

### Could Have
- Email notifications
- Template marketplace
- API filtering/search
- Webhooks for data changes
- White-label options

### Won't Have (V1)
- Mobile app
- Collaborative editing
- Version control for templates
- Advanced analytics/insights
- Third-party integrations (beyond Google Sheets)

## Success Metrics

### Key Performance Indicators (KPIs)
1. **User Acquisition**: 1,000 signups in first month
2. **Activation**: 60% of signups create their first project
3. **Conversion**: 5% of free users upgrade to paid within 30 days
4. **Retention**: 70% of paid users retain after first month
5. **Technical Performance**: API p95 latency < 500ms

### User Satisfaction
- Setup time: Average user creates website in < 5 minutes
- NPS score: > 40
- Support ticket volume: < 10% of users need support

## Open Questions & Assumptions

### Assumptions
1. Users have basic familiarity with Google Sheets
2. Most users will use public sheet method initially (simpler)
3. Primary use case is displaying data, not collecting it
4. Users prefer simplicity over advanced features
5. Real-time sync is more important than performance optimization

### Decisions Made
1. **Real-time data sync**: No caching on free tier to keep it simple
2. **Template approach**: Visual customization first, advanced mode for power users
3. **Pricing**: Single paid tier to keep it simple ($9/mo)
4. **Branding**: Free tier shows "Powered by SheetRocket" badge

### Future Considerations
1. Form builder to write data back to sheets
2. Authentication/password protection for websites
3. E-commerce integration (Stripe checkout)
4. Multiple Google Sheets in one project
5. CSV/Excel upload alternative
6. API webhooks for real-time notifications
7. Team collaboration features
8. White-label/agency tier
