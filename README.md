# BoreshaUI

**AI-assisted UI/UX design analysis and redesign generation.**

BoreshaUI takes an image of an existing interface, analyzes its visual design, explains what could be improved, and generates an updated HTML and React implementation. It helps designers and developers move from visual feedback to a front-end starting point.

The application includes an authenticated design workspace, streamed AI generation, code previews, saved design history, and subscription and storage integrations.

## What it does

1. **Upload a UI screenshot.** Start with an image of a website, mobile application, dashboard, or another interface.
2. **Analyze the design.** The AI evaluates the submitted image and returns structured feedback describing design issues and recommended improvements.
3. **Generate an improved version.** A second generation step uses the original image and improvement guidance to produce HTML and React code.
4. **Preview and inspect the result.** Review the generated interface and its source code in the design workspace.
5. **Save and revisit work.** Processed designs and their associated metadata are stored for the signed-in user's design history.

BoreshaUI includes both a standard request flow and a streaming flow so generated improvements can be displayed progressively.

## Main capabilities

- **Image-based UI/UX review:** analyzes interface screenshots and returns structured feedback about design issues and recommended improvements.
- **AI redesign generation:** generates an updated interface in HTML and React using the original design and improvement instructions as context.
- **Streaming generation:** streams analysis and generated-design updates to the workspace.
- **Code inspection:** displays generated HTML and React source code.
- **Live previews:** renders sanitized generated HTML and uses a JSX parser for React previews. The active preview path does not execute the generated React JavaScript bundle in the application window; Sandpack is also used for code presentation.
- **Improvement highlights:** generated elements can be tagged and associated with descriptions so the workspace can identify and highlight relevant parts of the preview.
- **Design history:** stores processed designs and displays saved designs in the user's dashboard.
- **Image storage:** stores uploaded design images in Cloudflare R2-compatible object storage.
- **Authentication:** supports Google and GitHub sign-in through Auth.js.
- **Subscription checkout:** includes Stripe checkout and webhook handling for subscription records, plus a billing-portal flow.

## How the AI workflow works

The main AI workflow is implemented in two stages.

### 1. Design analysis

The submitted image is sent to the configured vision-capable model through the Vercel AI SDK. The model returns structured data containing:
- Issues identified in the original design (whatsWrong)
- Recommended improvements, including categories and descriptions (improvements)

### 2. Improved interface generation

The original image and the improvement guidance are sent to a second generation prompt. The model produces:
- Improved HTML
- A React implementation
- Data elements describing selected improvements for preview highlighting

The configured model in src/lib/ai.ts is google/gemini-2.0-flash-001, accessed through OpenRouter. An Anthropic provider is also initialized in the code, but the inspected design-generation workflow uses the OpenRouter model.

## Technology stack

| Area | Technologies |
| --- | --- |
| Application framework | Next.js 14, React 18, TypeScript |
| Styling and UI | Tailwind CSS, Radix UI, Vanilla Extract |
| AI integration | Vercel AI SDK, OpenRouter, Gemini 2.0 Flash |
| Generated-code tooling | esbuild-wasm, Sandpack, React JSX Parser |
| Authentication | Auth.js (NextAuth), Google OAuth, GitHub OAuth |
| Database and ORM | PostgreSQL, Prisma |
| Object storage | Cloudflare R2 using the AWS S3 SDK |
| Image processing | Sharp, Pixelmatch |
| Payments | Stripe Checkout, Stripe webhooks, Stripe Billing Portal |
| Testing tools | Jest, Playwright |

## Application structure

The repository uses the Next.js App Router.

~~~text
src/
├── app/
│   ├── (main)/
│   │   ├── (auth)/             # Login and signup pages
│   │   ├── dashboard/          # Saved designs workspace
│   │   ├── playground/         # New and existing design workspace
│   │   ├── pricing/            # Subscription plans
│   │   └── billing/            # Stripe billing portal redirect
│   ├── (preview)/              # Preview-related pages
│   └── api/
│       ├── auth/                # Auth.js handlers
│       ├── roast/               # Standard design processing and deletion
│       ├── roast-streaming/     # Streaming design processing and updates
│       ├── subscribe/            # Stripe checkout session creation
│       └── webhooks/             # Stripe webhook endpoint
├── components/                  # UI, uploader, playground and preview components
├── lib/
│   ├── bundler/                 # Browser-side esbuild integration
│   ├── preprocessing/           # Generated HTML and React processing
│   ├── prompt.ts                # AI analysis and generation prompts
│   ├── roast.ts                 # AI design workflow
│   ├── render.tsx               # Generated-code rendering
│   └── ...
├── services/                    # Image, payment, roast and user services
└── types/                       # Shared TypeScript types

prisma/
└── schema.prisma                # PostgreSQL data model and migrations
~~~

## Getting started

### Prerequisites

- Node.js 20 or later
- pnpm (the repository specifies pnpm 10.2.0)
- A PostgreSQL database
- An OpenRouter API key
- Google and/or GitHub OAuth application credentials
- Cloudflare R2 credentials and a public image domain for image storage
- Stripe API and webhook credentials if you want to use subscription checkout

### 1. Clone the repository

~~~bash
git clone https://github.com/abdoulsalamally/boreshaui.git
cd boreshaui
~~~

### 2. Install dependencies

~~~bash
pnpm install
~~~

### 3. Configure environment variables

Copy the example file:

~~~bash
cp .env.example .env
~~~

Set the values for the integrations you intend to use:

~~~env
# Auth.js
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_GITHUB_ID=
AUTH_GITHUB_SECRET=
AUTH_TRUST_HOST=true

# PostgreSQL
DATABASE_URL=

# AI provider
OPENROUTER_API_KEY=

# Cloudflare R2 object storage
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_ENDPOINT=
R2_TOKEN_VALUE=
R2_ROAST_PUBLIC_DOMAIN=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Application URLs
APP_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
~~~

Notes:
- DATABASE_URL must point to a PostgreSQL database; this is the datasource configured in prisma/schema.prisma.
- R2_ROAST_PUBLIC_DOMAIN is used to construct public URLs for stored design images.
- The R2 bucket name is currently configured in src/config/image.ts as devboxai.
- Google and GitHub OAuth credentials are required only for the providers you plan to enable.
- Stripe variables are required for checkout and billing functionality.
- Never commit your populated .env file or expose server-side API credentials in client-side code.

### 4. Generate Prisma Client and apply migrations

~~~bash
pnpm prisma generate
pnpm prisma migrate deploy
~~~

For local development, create and manage migrations using Prisma's development migration workflow as appropriate for your database.

### 5. Start the development server

~~~bash
pnpm dev
~~~

Open http://localhost:3000.

## Available scripts

| Command | Description |
| --- | --- |
| pnpm dev | Start the Next.js development server |
| pnpm build | Generate Prisma Client and build the Next.js application |
| pnpm start | Apply deployed Prisma migrations and start Next.js |
| pnpm lint | Run the configured Next.js lint command |
| pnpm typecheck | Run TypeScript without emitting files |
| pnpm test | Run Jest |
| pnpm forwardStripeEvents | Forward Stripe CLI events to the local checkout webhook |

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/roast | Authenticated, non-streaming image analysis and redesign generation |
| POST | /api/roast-streaming | Authenticated streaming design analysis and generation |
| PUT | /api/roast-streaming | Streaming update flow for an existing design |
| DELETE | /api/roast/[designId] | Delete a saved design after an ownership check |
| GET / POST | /api/auth/[...nextauth] | Auth.js authentication handlers |
| POST | /api/subscribe | Create a Stripe Checkout session |
| POST | /api/webhooks/checkout | Handle supported Stripe checkout and subscription events |
| GET | /api/user | Return the authenticated user's account and subscription data |

## Data model

Prisma currently defines the following main models:

- **User:** account profile and authentication relationships.
- **Account, Session, VerificationToken:** Auth.js persistence models.
- **Subscription:** subscription plan, tier, active state and credit field.
- **RoastedDesigns:** original image URL, generated HTML/React, design feedback, improvement metadata and timestamps.

Each saved design is associated with a user through userId.

## Deployment notes

The repository contains a Dockerfile, Fly.io configuration, and LiteFS-related deployment files. However, the current Prisma schema uses PostgreSQL, while the deployment configuration still contains SQLite/LiteFS setup. Review and reconcile the database and deployment configuration before using those files for a production deployment; the presence of deployment files alone does not mean deployment has been validated.

## Current implementation notes

- The active AI design-generation path uses the OpenRouter model configured in src/lib/ai.ts; the presence of other provider packages does not mean model selection is exposed as a working user setting.
- Playground pages require an authenticated session. Saved-design pages and streaming updates check that the signed-in user owns the requested design.
- Uploaded images are checked using their decoded image format and dimensions, limited to 5 MB and 40 megapixels, and resized before processing.
- React previews use the JSX parser rather than executing the generated React JavaScript bundle in the application window. This is a safer, more limited preview path; generated React that relies on custom JavaScript logic may not render exactly as intended. Generated HTML is sanitized with DOMPurify before insertion.
- Stripe checkout and webhook handlers are present, but subscription lifecycle handling, webhook idempotency, and server-side plan/credit enforcement still need work. Do not rely on paid plans as an authorization boundary or enable paid production billing until those controls have been completed and tested.
- The included Playwright example tests the Playwright documentation website, not BoreshaUI application flows. Jest and Playwright are configured, but this README does not claim that a complete application test suite exists.
- The repository's Docker/Fly/LiteFS deployment configuration still needs to be reconciled with the PostgreSQL Prisma schema before using those deployment files.
- Rate limiting, abuse monitoring, comprehensive automated tests, and a formal security review remain outstanding.
- This README describes the implementation visible in the repository; it does not imply that external OAuth, AI, storage, database, or Stripe services have been configured or tested.

## Public release and production status

BoreshaUI is published as an evolving software project. The repository can be explored, reviewed, and run by developers who configure the required services, but it has **not** undergone a formal security audit or complete production-readiness validation.

Before operating a public multi-user production service, complete and test at least the following:

- Add distributed rate limiting and usage controls to AI and upload endpoints.
- Complete Stripe webhook idempotency and subscription lifecycle handling, then enforce entitlements and credits on the server.
- Reconcile and test the production database and deployment configuration.
- Add automated tests for authentication, design ownership, uploads, AI failure handling, and billing.
- Configure monitoring, backups, retention, privacy disclosures, and an account/data deletion process.

Do not use real customer data or treat the current billing implementation as a production payment entitlement system until the outstanding work above is completed.

## Contributing

Contributions are welcome. Please review CONTRIBUTING.md before opening a pull request.

## License

This project is licensed under the MIT License. See LICENSE.
