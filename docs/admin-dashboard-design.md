# BharatX Labs admin dashboard: design (part one)

Date: 27 December 2026. Status: approved by the owner on 27 December 2026.

## Why

The website's forms do not save anything today. Enquiries, newsletter sign-ups, "notify me" requests, career applications and enrollments are all lost, although visitors see a success message. Courses and batches can only be changed in code, and the two certificates on record are samples.

The admin dashboard gives the owner one place to follow up leads, manage courses and batches, keep student records and issue certificates.

## Decided by the owner

- An admin dashboard similar to the AIxperts Labs one.
- It covers leads and enquiries, courses, website changes, and student, training and certificate data.
- One admin login for now. Staff logins come later.

## Goals

- Every form on the website is saved, and the admin gets an email about it.
- The admin can add, edit, hide and archive courses and batches without a developer.
- One record follows a person from enquiry to certificate.
- Certificates are issued, corrected and cancelled from the admin, and `/verify` checks real records.

## Not in part one

- Staff accounts and roles
- Online payment (Razorpay), GST invoices, coupons
- WhatsApp or SMS sending from the system (a button opens WhatsApp with the number filled in)
- Editing homepage text, FAQs, photos, testimonials, blog, news and policies
- Attendance, online tests, a student login
- Changing the site's layout, colours or certificate design

## What would make it a failure

- An enquiry is lost without anyone knowing.
- A student's phone, photo or parent's name becomes public. The parent's name and photo printed on a certificate are the exception: `/verify` already shows them.
- A course edit breaks a public page or an issued certificate.

## Approaches considered

| Approach | Trade-off |
| --- | --- |
| **Inside this website, at `/admin` (chosen)** | One project, one server, one login. Courses edited in the admin appear on the site directly. The screens must be built here, using the AIxperts admin as the model. |
| One shared admin for AIxperts and BharatX | Less to build at first, but it mixes two brands' student data, and the AIxperts admin cannot edit courses. |
| The Laravel version of the AIxperts admin | Has the most features, but needs PHP, MySQL and a second system connected to this site. |

## The screens

The look is light, with the logo's green and orange. It works on a phone. No numbered labels.

```
+----------------+--------------------------------------------------+
| BharatX Labs   |  Leads                     [Add lead] [Download]  |
|                |  Search...   Status v   Type v   Date v           |
| Dashboard      | ------------------------------------------------- |
| Leads        4 |  Riya Sharma   Join a course   New       Today    |
| Students       |  98xxxxxx10    Power BI        [WhatsApp] [Open]  |
| Batches        | ------------------------------------------------- |
| Courses        |  ABC College   Campus          Contacted  2 days  |
| Certificates   |  98xxxxxx22    Follow up: 29 Dec                  |
| Settings       |                                                   |
+----------------+--------------------------------------------------+
```

### Dashboard

New leads, follow-ups due today or overdue, upcoming batches with seats left, fees pending, and students who passed but have no certificate. Every item opens the matching list.

### Leads

- Holds every form: join a course, campus, team training, AI solution, newsletter, notify me, careers.
- Statuses: New, Contacted, Interested, Enrolled, Closed, Spam.
- Each lead has dated notes, a follow-up date, a WhatsApp button and a call button.
- Leads from phone calls or walk-ins can be added by hand.
- "Convert to student" copies the details, so nothing is typed twice.
- A second form from the same phone or email stays as its own lead, and the lead page shows the person's earlier ones.
- Career applications include the resume PDF. Newsletter sign-ups have their own tab.

### Students

- Name, parent's name, phone, email, profile, organisation, GSTIN, photo and notes.
- All their enrollments, payments and certificates on one page.
- Enrollment statuses: Pending, Confirmed, Completed, Not passed, Cancelled.
- Payments are entered by hand: amount, date, method, reference. The page shows paid and due.
- "Erase personal data" for a student who asks for it. Issued certificates stay, so they can still be verified; the screen says so before erasing.

### Batches

- Course, Regular or Weekend, start and end date, class time, centre, fee, total seats.
- Statuses: Draft, Open, Full, Completed, Cancelled. Only Open and Full show on the website.
- Seats left = total seats minus Confirmed enrollments. It is never typed by hand.
- The batch page lists its students. Results and grades are entered there.
- A batch becomes Full by itself when no seats are left.

### Courses

- Title, category, level, days, short description, and the detail page: summary, who it is for, prerequisites, tools, outcomes, day-by-day plan.
- An optional usual fee, shown on the website when no batch is open and used as the starting fee for new batches.
- Statuses: Draft, Published, Archived. "Preview" shows a draft before it is published.
- A course can be deleted only while it has no batches, enrollments or certificates. Otherwise the button is Archive.
- The web address is fixed once a course is published, so old links and Google results keep working.
- The 30 current courses are loaded in at the start.
- A new course gets a general picture for its category. The 30 current ones keep their own.
- The Professional Certificate page keeps its designed layout. Its batches, dates and fees come from the admin.
- Archived courses disappear from the catalogue, the homepage and the course picker without leaving gaps or errors.

### Certificates

- Issued to students marked Completed, one at a time or for a whole batch.
- The certificate number (`BXL/2026/0001`) is given automatically and never reused. The admin enters the NSIC serial number; for a batch, the first one, and the rest follow in order. A serial number already used at that centre is refused.
- Before issuing, a preview shows the certificate with the real photo and names.
- An issued certificate keeps its own copy of the details, so later course or student edits do not change it. Corrections are made on the certificate and recorded in the history.
- Cancelling needs a reason. `/verify` then shows "This certificate has been cancelled", and the PDF cannot be downloaded.
- The two sample certificates are removed from the live site.
- `/verify` also finds certificates by the registered name with the registered mobile number or email (added at the owner's request). Both must match, and repeated tries are limited.

### Settings

Change password, choose the email address for alerts, and view the change history.

## What changes on the public website

- Forms show success only when the data has been saved. Otherwise they show an error and the phone number.
- Catalogue, course pages, batches and enrollment read from the database. A saved change appears within a minute.
- If there is no open batch, the page offers "Notify me" instead of an empty table.
- **Enrollment stops asking for payment for now.** Today it says "You're enrolled" and "receipt sent" although no payment is taken. In part one the last step becomes "Reserve your seat", and the message says the team will call to confirm the seat and the fee. The GST, total and coupon lines are hidden until online payment exists.
- On `/my-certificate`, the code goes to the student's registered email, because SMS is not connected.

## Security and data

- Login with email and password. Two-step login was removed at the owner's request. After repeated wrong attempts, login pauses for a while. A session ends after 12 hours.
- If the password is lost, a new one is set with a command on the server.
- Every admin page and action checks the login on the server. `/admin` is hidden from search engines.
- Photos and resumes are kept in the database and open only for a logged-in admin, except the photo on a certificate.
- The history records who changed what and when. It stores the admin's identity, so staff logins can be added later without changing old records.
- Public forms have spam protection and a limit on repeated submissions.
- A backup is taken every night and kept for 30 days. Restoring one is tested before launch.

## How it is built

- In this Next.js project, with PostgreSQL (already the choice in the README and `.env.example`) and plain SQL files for table changes.
- Tables: admins, sessions, leads, lead notes, students, courses, batches, enrollments, payments, certificates, files, one-time codes, history.
- The public pages keep their design; only the source of their data changes.
- Email uses the SMTP settings already planned. If an email fails, the lead is still saved and the dashboard shows that the alert was not sent.
- If the database is unavailable, already generated public pages keep showing, and forms show an error.

## How we know it works

- Automated tests for login, saving forms, seat counts, certificate numbers, cancelling, and blocking anyone who is not logged in.
- One full run in the browser: enquiry, student, batch, payment, result, certificate, `/verify`, PDF.
- The existing checks on the public pages (contrast, phone width, console errors) pass again.

## Order of work

- Database, login, and saving all forms, with the Leads screen. This stops enquiries being lost.
- Courses and batches, and connecting the public pages.
- Students, payments and enrollment.
- Certificates, `/verify` and `/my-certificate`.

## Needed from the owner before launch (building can start without these)

- Where the site will be hosted. The database should be in the Mumbai region.
- An email account for sending alerts and codes, and the address that receives alerts.
- Real course fees, batch dates and seats.
- Confirmation of the next certificate number and NSIC serial number, if any have already been issued.

## Left to the builder

Table and column details, component structure, exact wording of labels, and the choice of small libraries.

## Part two (separate design)

Website content editing, blog, email and WhatsApp messages, online payment, and staff roles.
