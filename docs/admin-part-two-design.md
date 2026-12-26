# Admin, part two: courses, dashboard, blog, SEO and website content

Approved by the owner on 27 December 2026. Part one is in [admin-dashboard-design.md](admin-dashboard-design.md).

## Why

The admin should run the whole website without a developer: courses with clear edit and delete buttons, blog posts, page text and photos, and how each page appears on Google. The dashboard should also show how the business is doing, not only what needs attention today.

## Approach

| Option | Trade-off |
|---|---|
| **Forms for the content of each designed page (chosen)** | The admin changes words, photos and buttons. The design cannot break. |
| Free page builder | Any layout is possible, but one wrong edit can break a page or the look of the site. |
| Separate content system (WordPress or similar) | A second login and server to look after, and course data in two places. |

## Limits

- Layout and colours are not editable.
- The certificate design and the NSIC / Ministry of MSME partner lines stay locked, because they depend on written approval.
- SEO tools help Google understand the site. They do not promise a ranking.

## Step 1: courses and dashboard

**Courses**
- The list has search, category and status filters, and Edit, Publish or Hide, and Delete on every row. It says which details are missing.
- Delete works for a course without batches. A course with batches can only be hidden or archived, because students and certificates depend on it. The flagship program cannot be hidden or deleted.
- "Change order" sets the order of the courses on the website, by dragging or with buttons.
- A course can have a photo and its own FAQ. Without a photo, the card keeps its drawn picture. Large photos are made smaller in the browser before upload.
- Course photos are public at `/media/<id>`. That address never serves student photos or resumes, which are in the same table.

**Dashboard**
- Today's work stays on top. Below it, for the last 3, 6 or 12 months: enquiries and admissions by month, fees received by month, how many enquiries became students, and the courses people ask for most.
- An admission is a confirmed, completed or not passed enrollment, counted in the month it was added. Spam, newsletter sign-ups and career applications are not enquiries.
- Upcoming batches show how full they are.

## Step 2: blog and SEO

- Posts with headings, text, lists, links, quotes and photos; category, author, cover photo, reading time. Draft, preview, publish now or on a date. Each post has its own page.
- Google title, description, address and share photo for every page, course and post, with a preview of the Google result.
- When an address changes, the old one forwards to the new one.
- Sitemap and structured data for courses, articles and FAQs are made automatically.
- Places for the Search Console code and the Analytics ID.

## Step 3: website content

- A form for each page: headings, text, photos and buttons. Preview before publishing, and earlier versions can be restored.
- FAQs, testimonials, news, gallery, contact details and policies are managed as lists.
- Empty items are not shown on the website, so no `[Name]` placeholders remain.

## How we know it works

Tests cover the rules above, and a browser walkthrough covers each screen on desktop and phone before a step is shown to the owner.
