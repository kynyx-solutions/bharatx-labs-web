# BharatX Labs — Website

Next.js 14 (App Router) + TypeScript codebase for **bharatxlabs.com**, built from the approved designs.
Designed & developed by **Kynyx Solutions**.

## Quick start

```bash
npm install
cp .env.example .env.local      # fill in values as you go
npm run dev                     # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`, `npm run typecheck`.
Requires Node.js 18.17+ (Node 20 LTS recommended).

### Try the demo flows locally
- **Verify a certificate:** `/verify` → enter `BXL/2026/0001`
- **Download my certificate:** `/my-certificate` → name `Sample Learner`, mobile `9876543210`, OTP `123456` (dev mode)
- **Enroll:** `/enroll` → completes with a demo enrollment ID (Razorpay not connected yet)
- **Certificate PDF:** after the OTP step on `/my-certificate`, click **Download PDF**.
  In dev mode you can also open `/api/certificates/pdf?id=BXL/2026/0001` directly.

## Certificates (implemented)
Certificates follow the **NSIC co-issued bilingual format** (Hindi / English): NSIC header and centre details,
BharatX Labs Foundation logo, learner photo, S. No., date, parent's name, course + hours, dates, grade, conduct,
Authorized Signatory (BharatX Labs Foundation), NSIC centre seal and Head of Centre, plus a QR code for verification.

- On screen: `components/Certificate.tsx` (scales to any width).
- PDF: `lib/pdf/CertificatePdf.tsx` + `app/api/certificates/pdf/route.tsx` (A4 landscape, `@react-pdf/renderer`).
  Hindi uses the **Hind** font in `lib/pdf/fonts/` (SIL Open Font License, see OFL.txt).
- Issuing centres (address, unit name, Head of Centre label, seal image): `lib/data/centres.ts` — Okhla and Bodhgaya
  are set up; add more there. Put each centre's **official seal PNG** (supplied by NSIC) in `public/certificates/seals/`
  and set its `seal` path. Until then a dashed "Centre seal" placeholder prints.
- Certificate fields per learner: `lib/certificates.ts` (`serialNo`, `guardianName`, `photoUrl`, `conduct`, `centreId`, …).
  Enrollment now collects the parent's name and a passport photo (JPG/PNG, < 2 MB).
- **Access control:** `/api/otp/verify` sets a signed, httpOnly cookie (30 min) listing the learner's certificate IDs;
  the PDF route only serves those (always in production; in dev set `CERT_PDF_REQUIRE_SESSION=true`).
  Set `CERT_SESSION_SECRET` in production.
- To do: scanned signature PNGs for both signatories, centre seal PNGs, and caching generated PDFs in storage.

## Project structure

```
app/
  layout.tsx                    Partner bar + header + footer on every page, SEO metadata, JSON-LD
  page.tsx                      Homepage
  about/ solutions/ partner/ contact/ careers/ news/ stories/ blog/
  academy/page.tsx              Catalogue (30 programs, filters by category & level)
  academy/[slug]/page.tsx       Course detail TEMPLATE (generated for all 30 programs)
  academy/professional-certificate/   Flagship 40-hour program page
  batches/  enroll/  verify/  my-certificate/
  policies/[doc]/               privacy | terms | refund
  api/                          Backend stubs (see "Backend to build")
  sitemap.ts  robots.ts  not-found.tsx
components/                     Header, Footer, PartnerBar, Certificate, Catalogue, EnrollFlow,
                                VerifyForm, CertificatePortal, forms, filters…
lib/
  site.ts                       Contact details, venue, partner line, nav  ← fill placeholders here
  data/courses.ts               30 programs (from Lesson_Plan.xlsx) + flagship details
  data/curriculum.ts            20 modules / 301 hrs (from Course_Curriculum.xlsx)
  data/batches.ts               Upcoming batches (move to CMS/admin)
  data/content.ts               FAQs, blog, news, stories, careers
  data/policies.ts              DRAFT legal text — needs lawyer review
  certificates.ts               Mock certificate store → replace with DB queries
  otp.ts                        Dev-only OTP store → replace with Redis/DB + MSG91
public/logos/                   BharatX Labs, NSIC, MSME, BharatX, Cehro, digiGini (transparent PNGs)
```

## Design system
All tokens live at the top of `app/globals.css` (`--ink`, `--paper`, `--accent`, …).
To switch the accent to the cyan of the AIX logo, change `--accent` to `#7ce0ff`.
Fonts load through `next/font` in `lib/fonts.ts` (Bricolage Grotesque, IBM Plex Sans, JetBrains Mono, Fraunces).

## Content still needed from the client
Search the code for `[` placeholders and `TODO`. Main items:
- Fees, batch dates, seats left (`lib/data/batches.ts`)
- Phone, emails, office address (`lib/site.ts`)
- Team photos/names, founding story, testimonials, case studies, news photos
- Day-wise plans & outcomes for 29 programs (only Prompt Engineering has full details)
- Refund %, retention period, Grievance Officer (`lib/data/policies.ts`) — **lawyer review required**
- LinkedIn company page ID → `NEXT_PUBLIC_LINKEDIN_ORG_ID`
- Written permission to use the NSIC and Ministry of MSME logos. The MSME logo contains the
  State Emblem of India, whose use is restricted by law — confirm authorisation before launch.

## Backend to build (recommended order)
1. **Database** — PostgreSQL (Prisma or Drizzle). Tables: learners, batches, enrollments, payments, certificates, enquiries.
2. **CMS** — Sanity or Strapi for courses, batches, blog, news, stories; replace `lib/data/*` imports.
3. **Enrollment & payments** — `app/api/enroll`: create Razorpay order → Checkout → `/api/enroll/verify` signature check →
   webhook fallback → GST invoice, WhatsApp/email confirmation, AI Resume activation email.
4. **Certificates** — admin bulk issue (CSV upload), `findCertificateById` / `findCertificatesForLearner` from DB.
   PDF generation is already done; add caching in storage and an admin "revoke" flag.
5. **OTP** — MSG91 (DLT-registered template; start DLT registration early, it takes 1–2 weeks) + SMTP email;
   store hashed OTPs with expiry; signed session cookie so PDFs are only served to the verified learner.
6. **Forms** — `api/enquiry`, `api/careers` → DB + email/CRM; resume upload to S3/R2; add rate limiting & captcha.
7. **Admin panel** — batches, enrollments, attendance, results, certificate issue/revoke.

## Deploy
- **Vercel** (simplest) or **AWS Mumbai** (if data must stay in India).
- Point `bharatxlabs.com` DNS (Cloudflare recommended), set env vars, enable HTTPS.
- After launch: Google Search Console + sitemap (`/sitemap.xml`), GA4, Bing Webmaster Tools.
