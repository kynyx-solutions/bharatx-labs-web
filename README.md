# BharatX Labs — Website

Next.js 14 (App Router) + TypeScript codebase for **bharatxlabs.com**, built from the approved designs.
Designed & developed by **Kynyx Solutions**.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run db:local                      # local PostgreSQL; leave it running in its own terminal
npm run db:migrate                    # creates the tables and loads the 31 programs
npm run admin -- you@example.com      # creates the admin login (asks for a password)
npm run db:demo                       # optional: made-up leads, students and batches
npm run dev                           # http://localhost:3000, admin at /admin
```

Other scripts: `npm run build` (needs the database), `npm start`, `npm run lint`, `npm run typecheck`, `npm test`
(uses the separate local database `bharatx_test`). Requires Node.js 20.12+ (22 LTS recommended).

## Admin (`/admin`)

One admin login with email and password. Dashboard, leads, students and fees, batches, courses, certificates, blog, Google texts (SEO), settings
and a change history. The design and the reasons behind it: [part one](docs/admin-dashboard-design.md), [part two](docs/admin-part-two-design.md).

- `app/admin/actions.ts`: everything the admin can change. Each action checks the login first.
- `lib/server/`: the rules (seat counts, certificate numbers, erasing personal data…). Tests: `tests/`.
- `db/migrations/`: tables. Add a new numbered file for each change; `npm run db:migrate` applies it.
- `db/covers/`: photos of the ten example posts. `covers.json` has the photographer, licence and source of each.
- `db/articles/`: their texts, loaded once into empty drafts. Later changes are made in the admin.
- Blog posts are stored as the parts listed in `lib/post-doc.ts`; anything else is dropped. Photos for the public site are at `/media/<id>`.
- Page titles and descriptions: defaults in `lib/data/pages.ts`, own texts from the admin. A new public page needs a line there and `pageMetadata()`.
- Texts, photos and lists of the public pages: the parts of each page and its starting texts are in `lib/content/pages.ts`, the kinds of fields and their checks in `lib/content/fields.ts`, drafts and versions in `lib/server/content.ts`. A page not yet published from the admin shows its starting text. A new field needs a line in `pages.ts` and its place in the page.
- **Publish:** saving in the admin changes only the admin's copy. The website's copy is `live_items` (courses, batches, posts, Google texts) and `page_content.live`. It changes only through the Publish page (`lib/server/publish.ts`). Public queries must read `shown('courses')` and so on from `lib/server/live.ts`, never the table itself.
- Every admin page, action and download must call `requireAdmin()`. A layout alone does not protect the pages inside it.
- Forgotten password: run `npm run admin -- <email>` on the server to set a new one.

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
- Certificates are issued in the admin from a finished batch and stored in the `certificates` table.
- **Checking one:** `/verify` works with the certificate number, or the registered name with the mobile number or email.
- **Downloading one:** `/my-certificate` emails a code to the registered address, then a signed, httpOnly cookie (30 min)
  unlocks the PDF. Set `CERT_SESSION_SECRET` and the SMTP settings on the live site.
- To do: scanned signature PNGs for both signatories, centre seal PNGs, and caching generated PDFs in storage.

## Project structure

```
app/
  layout.tsx                    Fonts and SEO metadata
  admin/                        Admin dashboard
  (site)/                       Public pages, with the partner bar, header and footer:
  page.tsx                      Homepage
  about/ solutions/ partner/ contact/ careers/ news/ stories/ blog/
  academy/page.tsx              Catalogue (30 programs, filters by category & level)
  academy/[slug]/page.tsx       Course detail TEMPLATE (generated for all 30 programs)
  academy/professional-certificate/   Flagship 40-hour program page
  batches/  enroll/  verify/  my-certificate/
  policies/[doc]/               privacy | terms | refund
  api/                          Forms, certificate check, codes and PDF
  sitemap.ts  robots.ts  not-found.tsx
components/                     Header, Footer, PartnerBar, Certificate, Catalogue, EnrollFlow,
                                VerifyForm, CertificatePortal, forms, filters…
lib/
  site.ts                       Venue, partner line, navigation
  data/courses.ts               Categories, course type, flagship text (courses are in the database; starting list: db/courses.json)
  content/pages.ts              Starting texts, FAQs, curriculum and policies (changed in the admin)
  data/batches.ts               Batch type (batches are in the database)
  data/content.ts               Blog categories
  certificates.ts               Certificate types
  otp.ts                        One-time codes
public/logos/                   BharatX Labs, NSIC, MSME, BharatX, Cehro, digiGini (transparent PNGs)
```

## Design system
All tokens live at the top of `app/globals.css` (`--ink`, `--paper`, `--accent`, …).
To switch the accent to the cyan of the AIX logo, change `--accent` to `#7ce0ff`.
Fonts are in `public/fonts/` and `app/fonts.css` (Bricolage Grotesque, IBM Plex Sans, JetBrains Mono, Fraunces, Hind; SIL Open Font License), so builds do not depend on Google.

## Content still needed from the client
The admin lists what is missing on each page under **Website pages**. Until it is filled in, that part is not shown. Main items:
- Fees, batch dates and seats (enter them in the admin)
- Phone, emails, office address (admin: Website pages, Contact details)
- Team photos/names, founding story, testimonials, case studies, news photos
- Day-wise plans & outcomes for 29 programs (enter them in the admin; only Prompt Engineering has full details)
- Refund %, retention period, Grievance Officer (admin: Website pages) — **lawyer review required**
- LinkedIn company page ID → `NEXT_PUBLIC_LINKEDIN_ORG_ID`
- Written permission to use the NSIC and Ministry of MSME logos. The MSME logo contains the
  State Emblem of India, whose use is restricted by law — confirm authorisation before launch.

## Still to build
- Online payment (Razorpay), GST invoices, codes over SMS (MSG91), WhatsApp messages from the system
- Staff logins

## Deploy
- **Vercel** (simplest) or **AWS Mumbai** (if data must stay in India).
- Point `bharatxlabs.com` DNS (Cloudflare recommended), set env vars, enable HTTPS.
- PostgreSQL. On Vercel, each production deploy runs new files in `db/migrations/` before the build (`vercel-build`), so the old
  version must still work with the new tables for a moment. Elsewhere, run `npm run db:migrate` before each release.
- Once: `npm run admin -- <email>` with the live `DATABASE_URL`. Also set `CERT_SESSION_SECRET`.
- Keep the server running between requests (a normal Node server). Emails are sent after the reply to the visitor, which some
  serverless hosts cut short.
- Behind a proxy, pass the visitor's address in `X-Real-IP`, or form limits will count all visitors as one.
- **Backups:** nightly `pg_dump -Fc "$DATABASE_URL"` to separate storage, kept 30 days. Test a `pg_restore` before launch.
- After launch: Google Search Console + sitemap (`/sitemap.xml`), GA4, Bing Webmaster Tools.
