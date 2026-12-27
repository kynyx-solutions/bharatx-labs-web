/**
 * Everything on the public pages that the admin can change, with the texts the website starts with.
 * Not here, because they are fixed: the certificate, the NSIC and Ministry of MSME partner lines, and the design.
 * Empty parts are left off the website, so never put a [note to fill in] here. Use `need` instead.
 */
import { slugify } from '@/lib/data/courses';
import { button, choice, courses, date, email, lines, list, long, number, phone, photo, text, web, type Sections } from './fields';

const page = <S extends Sections>(name: string, path: string, sections: S) => ({ name, path, sections });
const keys = (...titles: string[]) => titles.map(slugify);

const EMPTY = 'Leave it empty to hide this part.';
const title = (start: string, hint = EMPTY) => text('Heading', start, { hint });
const main = (start: string) => text('Main heading', start, { required: true });
const eyebrow = (start: string) => text('Small line above', start, { max: 80 });
const lead = (start = '') => long('Text', start, { mark: true });
const cards = (label: string, item: string, start: [string, string][]) =>
  list(label, item, { title: text('Title'), text: long('Text', '', { mark: true }) }, start.map(([t, p]) => ({ title: t, text: p })));
const closing = (heading: string, words: string, first: [string, string], second?: [string, string]) => ({
  title: 'Last band',
  fields: { title: title(heading), text: long('Text', words), first: button('First button', ...first), second: button('Second button', ...(second ?? ['', ''])) },
});
const questions = (start: [string, string][]) => list('Questions', 'question', { q: text('Question'), a: long('Answer', '', { mark: true }) }, start.map(([q, a]) => ({ q, a })), { must: ['q', 'a'] });

export const storyTypes = { learner: 'Learner', business: 'Business', institution: 'Institution' };
export const newsTypes = { News: 'News', Events: 'Event', Media: 'In the media' };

const policy = (name: string, path: string, note: string, intro: string, parts: [string, string][]) => page(name, path, {
  doc: {
    title: name, note,
    fields: {
      updated: date('Last updated', { need: true, hint: 'The date from which the final text applies. Not shown while empty.' }),
      intro: long('Introduction', intro, { mark: true, required: true }),
      parts: list('Parts', 'part', { title: text('Title'), text: long('Text', '', { mark: true, max: 6000 }) }, parts.map(([t, p]) => ({ title: t, text: p })), { must: ['title', 'text'] }),
    },
  },
});

export const pages = {
  general: page('Contact details and shared parts', '/contact', {
    contact: {
      title: 'Contact details', note: 'Shown on the contact page, the homepage and in messages to visitors. Details you leave empty are not shown.',
      fields: {
        phone: phone('Phone or WhatsApp number', { need: true }),
        email: email('Main email', { need: true, hint: 'Also used wherever one of the emails below is empty' }),
        office: long('Registered office', '', { need: true, max: 300 }),
        hours: text('Office hours', '', { need: true, max: 80, hint: 'For example: Mon – Sat, 10 AM – 6 PM' }),
        partnerships: email('Email for AI solutions and partnerships'),
        support: email('Email for learners who need help'),
        verify: email('Email for checking certificates'),
        careers: email('Email for job applications'),
        media: email('Email for the press'),
      },
    },
    classes: {
      title: 'Classes', note: 'The starting values for a new batch, and shown wherever the website talks about batches in general.',
      fields: { time: text('Class time', '10 AM – 12 PM', { required: true, max: 60 }), seats: number('Seats per batch', 50) },
    },
    footer: { title: 'Bottom of every page', fields: { text: long('Text', 'Certification courses in AI and digital skills, and AI solutions for businesses.', { max: 300 }) } },
    resume: {
      title: 'AI Resume box', note: 'Shown on the Courses and Professional Certificate pages.',
      fields: {
        badge: text('Badge', 'FREE with every course', { max: 60 }),
        title: title('Free AI Resume subscription for every learner.'),
        text: lead('Everyone who joins a BharatX Labs program gets a free subscription to AI Resume, to build a strong resume, practise interviews and get in front of industry.'),
        button: button('Button', 'Explore AI Resume', 'https://airesume.kynyx.com/'),
        validity: text('Free for how long', '', { need: true, max: 60, hint: 'For example: 6 months from enrollment' }),
        points: cards('Features', 'feature', [
          ['ATS resume score', 'Upload your resume and get a score out of 100, the skills found and what to fix for your target role.'],
          ['Resume builder', 'Ten sections, four templates, a live preview and a clean PDF download.'],
          ['Mock interviews with Aria', 'Role-specific questions read aloud. Answer on camera and see which key points you covered.'],
          ['Connect with industry', 'Get matched to roles with a clear fit score, and connect with recruiters and industry experts.'],
        ]),
      },
    },
    partners: {
      title: 'Partner logos', note: 'The NSIC and Ministry of MSME logos are fixed and come first.',
      fields: {
        items: list('Partners', 'partner', { name: text('Name'), logo: photo('Logo') }, [
          { name: 'BharatX Group', logo: { src: '/logos/bharatx.png', alt: '' } }, { name: 'Cehro India', logo: { src: '/logos/cehro.png', alt: '' } }, { name: 'digiGini', logo: { src: '/logos/digigini.png', alt: '' } },
        ], { must: ['name', 'logo'] }),
      },
    },
  }),

  home: page('Homepage', '/', {
    hero: {
      title: 'Top of the page',
      fields: {
        eyebrow: eyebrow('Certification courses · New Delhi'),
        title: text('Main heading', 'Learn AI. Build real projects. Get certified **with NSIC.**', { required: true, mark: true }),
        text: lead('{programs} classroom programs in AI, automation, data and digital skills, from 2 to 15 days. For students, professionals and business owners.'),
        first: button('First button', 'Find your course', '#find-your-course'), second: button('Second button', 'See upcoming batches', '/batches'),
        photo: photo('Photo', '/images/hero-classroom.jpg', 'Illustration of a trainer helping a learner at a laptop during an AI class'),
        facts: list('Facts below', 'fact', { title: text('Fact'), text: text('Text') }, [{ title: '{programs} programs', text: '2 to 15 days' }, { title: 'All levels', text: 'Beginner to advanced' }, { title: 'Certificate', text: 'Verified by QR code' }, { title: 'AI Resume', text: 'Free with every course' }], { max: 4 }),
      },
    },
    program: {
      title: 'Flagship program', note: 'The name, hours and next batch date fill in by themselves.',
      fields: {
        tag: text('Small line', 'Flagship program with NSIC', { max: 80 }),
        text: lead('Classroom training at NSIC Technical Services Centre, Okhla Phase III, New Delhi. Lead faculty: Pradeep Kumar. Certificate after project submission and test, plus a **free AI Resume subscription**.'),
        button: text('Button text', 'View program details', { max: 60 }),
      },
    },
    build: {
      title: 'What learners build', note: 'The four pictures are part of the design.',
      fields: {
        title: title('See what you will build.'), text: lead('Every course ends with your own project. Here are four examples.'),
        items: list('Examples', 'example', { title: text('Title'), course: courses('Course') }, [
          { title: 'An AI agent that replies to customers', course: keys('AI Agent Development using No-Code Tools') }, { title: 'A sales dashboard that explains itself', course: keys('Power BI with AI Insights') },
          { title: 'Posters for a real campaign', course: keys('AI Content Creation & Social Media') }, { title: 'A resume built for ATS checks', course: keys('AI Resume Building & Career Accelerator') },
        ], { fixed: true, hint: 'In the order of the pictures: chat, dashboard, posters, resume. Empty a title to hide that picture.' }),
      },
    },
    paths: {
      title: 'Which course is right for you?',
      fields: {
        title: title('Which course is right for you?'), text: lead('Tell us who you are. We’ll show you where to start.'), button: button('Button', 'Ask a counsellor', '/contact'),
        items: list('Learners', 'learner', { who: text('Who', '', { max: 40 }), goal: text('Their goal'), courses: courses('Courses to start with', [], 3) }, [
          { who: 'Student or job seeker', goal: 'Build skills that help you get hired.', courses: keys('Python for AI Beginners', 'Data Analytics using Excel & AI', 'AI Resume Building & Career Accelerator') },
          { who: 'Working professional', goal: 'Finish work faster and grow in your role.', courses: keys('Prompt Engineering Masterclass', 'AI Tools for Office Productivity', 'Power BI with AI Insights') },
          { who: 'Business owner', goal: 'Use AI to market, sell and serve customers.', courses: keys('AI for MSMEs & Small Businesses', 'Business Automation using AI', 'AI Powered Digital Marketing') },
          { who: 'Teacher or trainer', goal: 'Plan, teach and assess with AI.', courses: keys('AI for Teachers & Educators', 'AI in Education & EdTech', 'ChatGPT & Generative AI for Beginners') },
        ], { fixed: true, hint: 'Each has its own icon and colour. Empty “Who” to hide one.' }),
      },
    },
    courses: { title: 'Courses', fields: { title: title('Browse our certification courses.'), text: lead('Delivered with NSIC Technical Services Centre, from 2-day workshops to 15-day deep dives. Every program ends with a project and a test.'), button: button('Button', 'See all {programs} programs', '/academy') } },
    steps: {
      title: 'How you get certified', note: 'This is below the NSIC certificate, whose own text is fixed.',
      fields: {
        title: title('How you get certified'),
        items: cards('Steps', 'step', [['Enroll in a batch', 'Choose a regular or weekend batch, with up to {seats} learners.'], ['Learn by doing', 'Theory and lab practicals in every session, with faculty to guide you.'], ['Submit a project', 'Apply what you learned to a real problem and submit it for review.'], ['Pass the test', 'Clear the final test and receive your certificate.']]),
        vision: long('Line below', 'We share the national goal of a developed India by 2047, and aim to help build the AI skills it needs.', { max: 300 }),
      },
    },
    career: {
      title: 'Career support',
      fields: {
        badge: text('Badge', 'FREE with every course', { max: 60 }), title: title('Finish the course. Then get ready for the job.'), text: lead('Every learner gets a free AI Resume subscription, along with help for resumes and interviews.'), button: button('Button', 'Explore AI Resume', 'https://airesume.kynyx.com/'),
        points: lines('Points', ['ATS resume score with fixes for your target role', 'Resume builder with templates and PDF download', 'Spoken mock interviews with instant feedback', 'Connect with recruiters and industry experts']),
      },
    },
    groups: {
      title: 'Colleges and companies',
      fields: {
        title: title('Training a whole campus or team?'),
        items: list('Cards', 'card', { title: text('Title'), text: long('Text'), photo: photo('Photo'), button: button('Button') }, [
          { title: 'Colleges & universities', text: 'AI courses for students, faculty training, lab setup and placement readiness, with reports for NAAC and NIRF.', photo: { src: '/images/campus-lab.jpg', alt: 'Illustration of college students discussing a project in a computer lab' }, button: { label: 'Book a campus demo', href: '/partner#institutions' } },
          { title: 'Companies & government', text: 'Role-wise training for HR, finance, marketing and operations, and digital literacy drives. On-site or online.', photo: { src: '/images/team-training.jpg', alt: 'Illustration of a trainer helping office staff at a meeting table' }, button: { label: 'Request a training plan', href: '/partner#enterprise' } },
        ], { max: 4 }),
      },
    },
    solutions: { title: 'AI for businesses', fields: { title: title('We also build AI for businesses.'), text: lead('AI strategy, workflow automation, chatbots and custom AI agents, built by the same organisation that teaches you.'), button: button('Button', 'Explore AI solutions', '/solutions') } },
    results: {
      title: 'Results', note: 'Below the numbers, the website shows the first three success stories that have a quote.',
      fields: {
        items: list('Numbers', 'number', { value: text('Number', '', { max: 20 }), label: text('What it counts') }, ['Learners certified', 'Partner institutions', 'AI projects delivered', 'Average learner rating'].map((label) => ({ label })), { need: true, max: 4, must: ['value', 'label'], hint: 'For example 500+ or 4.8/5. Only write what you can prove. A number that is empty is not shown.' }),
        button: button('Button', 'Read success stories', '/stories'),
      },
    },
    faqs: {
      title: 'Questions and answers',
      fields: {
        title: title('Frequently asked questions'),
        items: questions([
          ['Is BharatX Labs connected with the Ministry of MSME and NSIC?', 'Yes. BharatX Labs is the {partner}, and our classroom programs run at the NSIC Technical Services Centre, Okhla Phase III, New Delhi.'],
          ['What is the flagship program?', 'The Professional Certificate Program in Artificial Intelligence, Generative AI & Business Automation: 40 hours of theory and practicals, with {seats} learners per batch.'],
          ['What are the batch timings?', 'Our usual class time is {time}. You can choose a regular (weekday) batch or a weekend batch.'],
          ['How do I earn the certificate?', 'Attend the sessions, complete the practicals, submit your project and pass the final test. The certificate is issued once both are cleared.'],
          ['Who can join the certification courses?', 'Students, job seekers, working professionals, teachers and MSME owners. Foundation programs need no coding background; advanced programs list their prerequisites.'],
          ['Can colleges and companies get custom programs?', 'Yes. We design batch-wise programs for institutions and role-wise programs for companies, with progress reports and completion data.'],
          ['What is the refund policy?', 'Our [Refund & Cancellation Policy](/policies/refund) explains how cancellations and refunds work.'],
        ]),
      },
    },
    contact: { title: 'Contact', note: 'Phone, email and address come from “Contact details and shared parts”.', fields: { title: text('Heading', 'Not sure where to start? Talk to us.', { required: true }), text: lead('Tell us your background and goal, and we’ll suggest the right course and batch. You can also ask about campus, team or AI solution projects. A real person replies within one working day.') } },
  }),

  academy: page('Courses', '/academy', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('BharatX Academy'), title: main('{programs} certification programs in AI, tech and digital skills.'), text: lead('Classroom training at NSIC Technical Services Centre, Okhla, New Delhi. Theory plus practicals, regular and weekend batches, a certificate after your project and test, and a **free AI Resume subscription** for every learner.') } },
    program: { title: 'Flagship program', fields: { tag: text('Small line', 'Flagship · 40 hours', { max: 80 }), button: text('Button text', 'View program', { max: 60 }) } },
    browse: { title: 'List of courses', fields: { title: text('Heading', 'Browse programs', { required: true }) } },
    curriculum: {
      title: 'Curriculum',
      fields: {
        eyebrow: eyebrow('Master curriculum'), title: title('{modules} modules, {hours} hours.'), text: lead('The full module bank our programs are built from, designed with NSIC Technical Services Centre.'), button: button('Button', 'Request detailed syllabus', '/contact'),
        items: list('Modules', 'module', { title: text('Module'), hours: number('Hours', 10) }, ([
          ['Foundation Digital Skills', 12], ['AI Fundamentals', 14], ['Prompt Engineering', 12], ['Generative AI Applications', 15], ['AI Productivity Tools', 12], ['AI for Business & MSMEs', 10], ['No-Code AI Automation', 20], ['AI Agents & Business Workflows', 20], ['Career Readiness', 10], ['Capstone Project', 20],
          ['AI-Powered Digital Marketing & Content Creation', 25], ['Data Analytics using Excel, SQL & Power BI', 12], ['Python Programming for AI & Data Science', 15], ['Cloud Computing using AWS, Azure & Google Cloud', 12], ['Full Stack Web Development with AI Tools', 10], ['UI/UX Design with AI Tools', 20], ['Business Analytics using Power BI & Tableau', 20], ['AI for Finance, Accounting & Banking', 10], ['Entrepreneurship, Startup & Innovation Management', 20], ['Job Readiness Program with AI, Communication & Interview Preparation', 12],
        ] as [string, number][]).map(([t, hours]) => ({ title: t, hours }))),
      },
    },
    batch: { title: 'Batch details', fields: { title: title('Batch details'), items: cards('Facts', 'fact', [['Venue', '{venue}'], ['Timing', '{time}'], ['Batch types', 'Regular (weekday) or Weekend'], ['Batch size', 'Up to {seats} learners'], ['Format', 'Theory + practicals in the lab'], ['Certification', 'Project submission + final test']]) } },
    end: closing('Not sure which program fits you?', 'Tell us your background and goal. Our counsellors will suggest the right program and the next batch date.', ['See upcoming batches', '/batches'], ['Talk to a counsellor', '/contact']),
  }),

  flagship: page('Professional Certificate', '/academy/professional-certificate', {
    hero: {
      title: 'Top of the page', note: 'The name, fee, hours and next batch date fill in by themselves. Change the fee under Courses.',
      fields: {
        text: lead('A 40-hour, hands-on classroom program that takes you from AI basics to automating real business work, ending with a project and a certificate.'),
        included: text('Included free', 'AI Resume subscription: resume builder, mock interviews & industry connect'), button: text('Main button text', 'Reserve my seat', { required: true, max: 60 }), second: button('Second button', 'Ask for the brochure', '/contact'),
      },
    },
    audience: { title: 'Who it is for', fields: { title: title('Who this program is for'), items: cards('Learners', 'learner', [['Students & graduates', 'Add job-ready AI skills and a certified project to your resume.'], ['Working professionals', 'Work faster and take on AI-related responsibilities at work.'], ['MSME owners & teams', 'Automate routine work and use AI in marketing and operations.'], ['Job seekers & career switchers', 'Build a practical skill set for AI-enabled roles. No coding needed.']]) } },
    topics: {
      title: 'What you’ll cover',
      fields: {
        title: title('What you’ll cover'), text: lead('Drawn from the BharatX Labs–NSIC master curriculum.'),
        items: cards('Topics', 'topic', [['AI Fundamentals', 'What AI and GenAI are, how they work, and where they help.'], ['Prompt Engineering', 'Structured prompts that give accurate, consistent output.'], ['Generative AI Applications', 'Text, image, audio and video generation for real tasks.'], ['AI Productivity Tools', 'AI in documents, spreadsheets, email and presentations.'], ['AI for Business & MSMEs', 'Use cases in sales, marketing, customer service and finance.'], ['No-Code AI Automation', 'Build workflows that run repetitive tasks automatically.'], ['AI Agents & Business Workflows', 'Agents that research, respond and act across your tools.'], ['Capstone Project', 'Solve a real business problem with AI and submit it for review.']]),
      },
    },
    outcomes: { title: 'What you’ll walk away with', fields: { title: title('What you’ll walk away with'), items: lines('Points', ['Confidence using leading AI tools for everyday work', 'A working business automation you built yourself', 'A capstone project to show employers or clients', 'A Professional Certificate after project submission and test', '**Free AI Resume subscription** to build your resume, practise interviews and connect with industry'], { mark: true, hint: 'One on each line' }) } },
    faculty: { title: 'Lead faculty', note: 'Not shown without a name.', fields: { name: text('Name', 'Pradeep Kumar'), role: text('Role and experience', '', { need: true, hint: 'For example: AI trainer, 10 years of experience' }), bio: long('About them', '', { need: true, max: 600 }), photo: photo('Photo of the faculty', '', '', { need: true }) } },
    resume: { title: 'AI Resume box', note: 'The rest of this box is under “Contact details and shared parts”.', fields: { badge: text('Badge', 'FREE with this program', { max: 60 }), title: text('Heading', 'Free AI Resume subscription included.') } },
    faqs: {
      title: 'Questions and answers', note: 'Learners will also ask about missed sessions and paying in parts. Add these once the rules are decided.',
      fields: { title: title('Program FAQs'), items: questions([['Do I need a technical or coding background?', 'No. The program is designed for beginners. Basic computer and smartphone use is enough to start.'], ['Should I bring my own laptop?', 'Lab systems are available at the centre. You are welcome to bring your own laptop if you prefer to keep your work on it.'], ['How is the certificate awarded?', 'After completing the sessions, you submit a project and take a final test. The certificate is issued once both are cleared.']]) },
    },
    end: { title: 'Last band', fields: { title: title('Only {seats} seats per batch. Reserve yours.'), button: text('Button text', 'Reserve my seat', { max: 60 }) } },
  }),

  batches: page('Upcoming batches', '/batches', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Upcoming batches'), title: main('Pick a start date that works for you.'), text: lead('Classroom batches at {venue}. Seats are first come, first served.') } },
    list: { title: 'List of batches', note: 'The batches themselves come from Batches.', fields: { note: text('Line below the list', 'Weekend batches run on Saturdays and Sundays.'), empty: text('Heading when no batch is open', 'New batch dates are coming soon.', { required: true }), emptyText: long('Text when no batch is open', 'Leave your WhatsApp number below and we’ll message you as soon as a batch opens.') } },
    notify: { title: 'Message me', fields: { title: title('Don’t see a date that suits you?'), text: lead('Leave your WhatsApp number and the program you want. We’ll message you as soon as a new batch opens.') } },
  }),

  partner: page('Partner with us', '/partner', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Partner with us'), title: main('AI skilling at scale for campuses, companies and MSME clusters.'), text: lead('Bring our certification programs to your students, employees or members, delivered on your premises, at NSIC Technical Services Centre, or online.'), first: button('First button', 'Colleges & universities', '#institutions'), second: button('Second button', 'Companies', '#enterprise'), third: button('Third button', 'Government & CSR', '#government') } },
    institutions: {
      title: 'Colleges and universities',
      fields: {
        eyebrow: eyebrow('For colleges & universities'), title: title('Make every graduate AI-ready before placement season.'), button: button('Button', 'Book a campus demo', '/contact'),
        items: cards('Cards', 'card', [['Value-added courses', 'Certification programs run inside your academic calendar, department by department.'], ['Faculty development programs', 'FDPs on AI for teaching, research and assessment, built on our AI for Educators track.'], ['AI & innovation lab setup', 'Lab design, tool stack, lab manuals and trainer support for an on-campus AI lab.'], ['Placement readiness', 'Job Readiness and Career Accelerator programs for final-year batches, plus free AI Resume access for every student enrolled.'], ['Workshops & hackathons', '2-day AI bootcamps, build-a-thons and guest sessions for the whole campus.'], ['Reports for accreditation', 'Batch-wise attendance, scores and certificates in formats ready for NAAC and NIRF.']]),
      },
    },
    enterprise: {
      title: 'Companies',
      fields: {
        eyebrow: eyebrow('For companies & MSMEs'), title: title('Upskill your team, role by role.'), text: lead('We map each role to the right programs, train on-site or at NSIC TSC, and report completion back to HR.'), button: button('Button', 'Request a training plan', '/contact'),
        items: list('Teams', 'team', { title: text('Team'), text: text('Recommended programs') }, [['Leadership', 'Executive Program on AI Leadership & Digital Transformation'], ['Sales & marketing', 'AI Powered Digital Marketing · AI Content Creation & Social Media'], ['Finance & accounts', 'AI for Finance & Accounting · Data Analytics using Excel & AI'], ['Operations & admin', 'AI Tools for Office Productivity · Business Automation using AI'], ['Analysts', 'Power BI with AI Insights · Python for AI Beginners'], ['Tech teams', 'AI Engineering with LLMs · RAG & Vector Databases · MLOps']].map(([t, p]) => ({ title: t, text: p }))),
      },
    },
    government: { title: 'Government and CSR', fields: { eyebrow: eyebrow('For government, PSUs & CSR'), title: title('Digital and AI literacy drives that reach the last mile.'), text: lead('As the {partner}, we design skilling programs for MSME clusters, government departments and CSR initiatives, with attendance, assessment and outcome reporting built in.'), points: lines('Points', ['AI for Government & Smart Governance training', 'MSME cluster workshops on AI adoption', 'CSR-funded digital literacy programs', 'Sector programs for agriculture, health and education']) } },
    how: { title: 'How a partnership works', fields: { title: title('How a partnership works'), items: cards('Steps', 'step', [['Needs assessment', 'A call to understand your learners, goals and calendar.'], ['Program design', 'We pick and adapt programs from our catalogue and share a plan.'], ['Delivery', 'Trainer-led sessions with practicals, at your venue or ours.'], ['Assessment & report', 'Projects, tests, certificates and a completion report.']]) } },
    end: closing('Let’s plan a program for your organisation.', '', ['Book a 30-minute call', '/contact']),
  }),

  solutions: page('AI Solutions', '/solutions', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('AI Solutions'), title: main('AI that saves time, cuts cost and grows revenue. Built for how Indian businesses actually work.'), text: lead('From a first AI roadmap to production systems your team uses every day. We build in English and Indian languages, and integrate with the tools you already run, including WhatsApp, Tally, Excel and your CRM.'), first: button('First button', 'Book a free AI assessment', '/contact'), second: button('Second button', 'See what we build', '#services') } },
    services: {
      title: 'Services',
      fields: {
        items: list('Services', 'service', { title: text('Title'), text: text('Text'), points: lines('Points') }, [
          { title: 'AI Strategy & Readiness', text: 'Know where AI will pay off before you spend on it.', points: ['Use-case discovery workshops with each department', 'Data and systems readiness audit', 'ROI estimate for each shortlisted use case', '90-day AI roadmap with budget and owners', 'AI usage and data privacy policy', 'Leadership briefing session'] },
          { title: 'Intelligent Automation', text: 'Hand repetitive work to AI so your team can focus on customers.', points: ['Lead capture, follow-up and CRM updates', 'Invoice, purchase order and document processing', 'Automated MIS reports and dashboards', 'WhatsApp and email auto-replies', 'HR onboarding and attendance workflows', 'Built on n8n, Make, Power Automate or custom code'] },
          { title: 'Enterprise AI Systems', text: 'Custom AI that knows your business, your documents and your customers.', points: ['Customer support chatbots on web and WhatsApp', 'Internal knowledge assistants (RAG) on your documents', 'AI agents for sales, research and operations', 'Voice agents for calls in Hindi and English', 'Analytics copilots on Power BI and Excel data', 'Secure deployment, monitoring and support'] },
          { title: 'Workforce Transformation', text: 'Tools only work when people know how to use them.', points: ['Skills assessment across teams', 'Role-wise training from the Academy catalogue', 'Executive program on AI leadership', 'Certification and completion reports'] },
        ], { fixed: true, hint: 'Each has its own drawing. Empty a title to hide that service.' }),
      },
    },
    industries: { title: 'Industries', fields: { title: title('Industries we serve'), text: lead('Use cases we see delivering results in each sector.'), items: cards('Industries', 'industry', [['MSMEs & manufacturing', 'Quality inspection, predictive maintenance, inventory and order automation.'], ['Retail & D2C', 'Product content, WhatsApp commerce, customer support and demand forecasting.'], ['Education', 'Admissions chatbots, content generation, assessment and student analytics.'], ['Healthcare', 'Appointment assistants, records summarisation and front-desk automation.'], ['Agriculture', 'Crop advisory bots, weather and price alerts in local languages.'], ['Government & PSUs', 'Citizen service assistants, document digitisation and grievance analytics.']]) } },
    steps: {
      title: 'How an engagement runs',
      fields: {
        title: title('How an engagement runs'),
        items: list('Steps', 'step', { when: text('When', '', { max: 40 }), title: text('Title'), text: long('Text') }, [['WEEK 1–2', 'Discover', 'Workshops, process mapping and a shortlist of use cases with expected ROI.'], ['WEEK 3–5', 'Prototype', 'A working proof of concept on your real data, reviewed with your team.'], ['WEEK 6–10', 'Deploy', 'Production build, integrations, security review and go-live.'], ['ONGOING', 'Train & support', 'Team training, monitoring and monthly improvements.']].map(([when, t, p]) => ({ when, title: t, text: p })), { must: ['title'] }),
        note: text('Line below', 'Timelines are typical and depend on scope.'),
      },
    },
    cases: {
      title: 'Case studies',
      fields: { title: text('Heading', 'Case studies', { hint: 'Not shown until there is a case study.' }), items: list('Case studies', 'case study', { title: text('Client or project'), industry: text('Industry', '', { max: 60 }), text: long('Problem, what was built, and the result'), value: text('Result as a number', '', { max: 20 }), label: text('What the number means') }, [], { need: true, must: ['title', 'text'], hint: 'Only with the client’s permission.' }) },
    },
    end: closing('Not sure where AI fits in your business?', 'Book a free 30-minute AI assessment. We’ll suggest three use cases worth trying first.', ['Book a free assessment', '/contact']),
  }),

  about: page('About', '/about', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('About us'), title: main('Making AI useful for India’s businesses and the people who power them.'), text: lead('BharatX Labs builds practical AI systems for organisations and trains learners to use them. We work where the need is greatest: MSMEs, students, job seekers and institutions.') } },
    story: {
      title: 'Our story',
      fields: {
        title: title('Our story'),
        founding: long('How it started', '', { need: true, max: 1000, mark: true, hint: 'When BharatX Labs started, who founded it and the problem they saw. Two or three sentences.' }),
        text: long('Text', 'Most AI conversations stop at demos. Small businesses and young professionals need something different: tools that work on their real problems, and training that leads to real skills. That is the gap we exist to close.\n\nToday we do two things side by side. Our solutions team designs and deploys AI for organisations, and our Academy runs certification programs in AI, technology and digital literacy, delivered with NSIC Technical Services Centre, Okhla.', { mark: true, max: 4000, hint: 'An empty line starts a new paragraph.' }),
      },
    },
    partners: { title: 'Partners', note: 'The logos are under “Contact details and shared parts”. The government partnership card above this part is fixed.', fields: { title: title('Our partners'), text: lead('Organisations we work with to take AI skills and solutions further.') } },
    mission: { title: 'Mission and vision', fields: { title: title('Mission and vision'), mission: long('Mission', 'Help every MSME and learner put AI to productive use, with hands-on training and solutions that deliver measurable results.', { max: 400 }), vision: long('Vision', 'An India where AI skills are as common as computer skills, and where small businesses compete on equal footing with large ones.', { max: 400 }) } },
    values: { title: 'What we stand for', fields: { title: title('What we stand for'), items: cards('Values', 'value', [['Practical over hype', 'Every program and project starts with a real problem and ends with something that works.'], ['Learning by building', 'Theory plus practicals in every session, and a project before every certificate.'], ['Access for all', 'Programs for beginners, MSME owners and advanced engineers, on weekdays and weekends.'], ['Responsible AI', 'Data privacy, honest limits and human oversight are part of everything we teach and build.']]) } },
    team: { title: 'Leadership and faculty', fields: { title: title('Leadership and faculty'), text: lead('The people who design our programs and lead our client work.'), items: list('People', 'person', { name: text('Name'), role: text('Role'), photo: photo('Photo') }, [{ name: 'Pradeep Kumar', role: 'Lead Faculty, Professional Certificate Program' }], { hint: 'Someone without a photo is shown with their initials.' }) } },
    end: closing('Learn with us, build with us, or partner with us.', '', ['Explore programs', '/academy'], ['Contact us', '/contact']),
  }),

  contact: page('Contact', '/contact', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Contact'), title: main('Talk to us. A real person replies within one working day.') } },
    form: { title: 'Form', note: 'Phone, emails and address are under “Contact details and shared parts”. The training centre card is fixed.', fields: { title: text('Heading', 'Send an enquiry', { required: true }), text: lead('Choose what you’re looking for and we’ll route you to the right team.') } },
  }),

  stories: page('Success stories', '/stories', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Success stories'), title: main('Real people. Real projects. Real results.'), text: lead('Learners, businesses and institutions on what changed after working with BharatX Labs.') } },
    featured: { title: 'Featured story', note: 'Shown once it has a quote and a name.', fields: { quote: long('Quote', '', { max: 400 }), name: text('Name'), who: text('Who they are', '', { hint: 'For example: Student, Delhi · Professional Certificate Program' }), photo: photo('Photo'), video: web('Video', { video: true, hint: 'Link of the YouTube video' }) } },
    list: {
      title: 'Stories', note: 'Only add real people who have agreed to be shown.',
      fields: { items: list('Success stories', 'story', { name: text('Name'), type: choice('Kind', storyTypes), who: text('Who they are', '', { hint: 'For example: Final-year student, Delhi' }), quote: long('Quote', '', { max: 600 }), before: text('Before'), after: text('After'), program: text('Program or project'), photo: photo('Photo') }, [], { need: true, must: ['name', 'quote'], hint: 'The first three also appear on the homepage.' }) },
    },
    end: closing('Completed a program? Share your story.', 'Tell us what you built and what changed. Featured learners get a spotlight on our website and social media.', ['Share my story', '/contact'], ['Start your own', '/batches']),
  }),

  news: page('News and gallery', '/news', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('News & gallery'), title: main('Inside the classrooms, events and milestones.'), text: lead() } },
    featured: { title: 'Featured news', fields: { title: title('BharatX Labs becomes {partner}'), date: date('Date'), text: long('Text', '', { mark: true, max: 1000 }), photo: photo('Photo'), button: button('Button') } },
    list: {
      title: 'News',
      fields: { items: list('News', 'item', { title: text('Headline'), type: choice('Kind', newsTypes), date: date('Date'), text: long('Text', '', { mark: true, max: 1000 }), photo: photo('Photo'), link: web('Link to read more') }, [{ title: 'Batch 1 of the Professional Certificate Program begins at NSIC TSC, Okhla' }], { hint: 'Newest first' }) },
    },
    gallery: { title: 'Photo gallery', fields: { title: text('Heading', 'Photo gallery', { hint: 'Not shown until there is a photo.' }), items: list('Photos', 'photo', { photo: photo('Photo'), caption: text('Words below') }, [], { need: true }) } },
    videos: { title: 'Videos', fields: { title: text('Heading', 'Videos', { hint: 'Not shown until there is a video.' }), items: list('Videos', 'video', { title: text('Title'), link: web('YouTube link', { video: true }) }, [], { must: ['title', 'link'] }) } },
    media: { title: 'Media enquiries', fields: { title: title('Media enquiries'), text: lead('For the press kit, logos and interviews, write to {media}.'), button: button('Button', 'Contact our team', '/contact') } },
  }),

  blog: page('Blog', '/blog', {
    hero: { title: 'Top of the page', note: 'The articles are under Blog.', fields: { eyebrow: eyebrow('Blog'), title: main('Practical AI, explained simply.'), text: lead('Guides for learners, professionals and MSME owners, written by our trainers.') } },
    newsletter: { title: 'Newsletter', fields: { title: title('One useful AI tip, every week.'), text: lead('Join the BharatX Labs newsletter. No spam, unsubscribe anytime.') } },
  }),

  careers: page('Careers', '/careers', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Careers & trainers'), title: main('Help bring practical AI skills to India’s learners and MSMEs.'), text: lead('Join our team full-time, or teach with us as a trainer or guest expert alongside NSIC Technical Services Centre.') } },
    why: { title: 'Why work with us', fields: { title: title('Why work with us'), items: cards('Reasons', 'reason', [['Work that matters', 'Your teaching reaches students, job seekers and small businesses across India.'], ['Government partnership', 'Deliver programs as the {partner}.'], ['Stay at the frontier', 'Hands-on with the latest AI tools across teaching and client projects.'], ['Flexible models', 'Full-time, part-time, per-batch or guest sessions. Weekday or weekend.']]) } },
    roles: {
      title: 'Open roles',
      fields: {
        title: title('Open roles'),
        items: list('Roles', 'role', { title: text('Role'), text: text('Place and details'), type: text('Kind of work', '', { max: 40 }) }, [['AI Trainer — Generative AI & Prompt Engineering', 'New Delhi (NSIC TSC, Okhla), weekday or weekend batches', 'Per batch'], ['Trainer — Python, Data Analytics & Power BI', 'New Delhi, 2+ years teaching or industry experience', 'Per batch'], ['Trainer — No-Code Automation & AI Agents', 'New Delhi, hands-on with n8n, Make or similar', 'Part-time'], ['Academic Coordinator', 'New Delhi, batch operations, attendance and assessments', 'Full-time'], ['Admissions Counsellor', 'New Delhi or remote, learner enquiries and enrollments', 'Full-time'], ['AI Solutions Engineer', 'Remote or New Delhi, chatbots, automations and RAG systems', 'Full-time']].map(([t, p, type]) => ({ title: t, text: p, type }))),
        note: long('Line below', 'Don’t see your role? Send your profile to {careers}.', { mark: true, max: 300 }),
      },
    },
    apply: { title: 'Apply', fields: { title: text('Heading', 'Apply to teach or join the team', { required: true }), steps: lines('Steps', ['Submit your application and profile', 'Short call with our academic team', 'Demo session on a topic of your choice', 'Onboarding and your first batch']) } },
  }),

  enroll: page('Enroll', '/enroll', { hero: { title: 'Top of the page', note: 'The steps of the form are fixed.', fields: { title: main('Enroll in a program'), text: lead('Takes about 3 minutes. Our team then calls you to confirm your seat and the fee.') } } }),

  verify: page('Verify a certificate', '/verify', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('Certificate verification'), title: main('Verify a BharatX Labs certificate'), text: lead('Employers and institutions can confirm a certificate in seconds. Enter the certificate number, use the learner’s registered name with their mobile number or email, or scan the QR code.') } },
    help: { title: 'Help below the form', fields: { items: cards('Help', 'item', [['Scan the QR code', 'The QR code on every certificate opens this page with the details already filled in.'], ['For employers & HR', 'Need to verify many certificates at once? Write to {verify} for bulk verification.'], ['Lost your certificate?', 'Learners can [download a copy anytime here](/my-certificate) using their mobile number, email or registration number.']]) } },
  }),

  certificate: page('Download your certificate', '/my-certificate', {
    hero: { title: 'Top of the page', fields: { eyebrow: eyebrow('For learners'), title: main('Download your certificate'), text: lead('Find your certificate, download it as a PDF and add it to your LinkedIn profile in one click.') } },
    help: { title: 'Help below the form', fields: { items: cards('Help', 'item', [['Name looks wrong?', 'Write to {support} with your registration number for a corrected certificate.'], ['Changed your number?', 'Use your registration number or email instead, or [contact us](/contact) to update it.'], ['Employer checking a certificate?', 'Use our [public verification page](/verify); no login needed.']]) } },
  }),

  privacy: policy('Privacy Policy', '/policies/privacy', 'Ask a lawyer to check the final text. Still to be decided and added: the registered address, how many years records are kept, how fast requests are answered, and the name and contact of the Grievance Officer. If Google Analytics is on, mention its cookies.',
    'BharatX Labs (BharatX Labs Foundation) respects your privacy. This policy explains what personal data we collect, why, and the choices you have, in line with the Digital Personal Data Protection Act, 2023.', [
      ['Information we collect', 'Your name, parent’s name, passport-size photograph, phone/WhatsApp number, email, profession or college, and details you share in enquiry and enrollment forms. Payment is handled by our payment partner; we do not store card or bank details. We also keep attendance, assessment and certificate records, and basic website usage data through cookies.'],
      ['How we use it', 'To process enrollments and payments, run classes, issue and verify certificates, send batch updates (with your consent), activate your free AI Resume subscription, respond to enquiries and improve our programs.'],
      ['Who we share it with', 'Only with service providers who help us deliver programs: our payment gateway, the AI Resume platform (for your account), messaging and email providers, and training partners such as NSIC Technical Services Centre where needed for attendance and certification. We never sell your data.'],
      ['Certificate verification', 'Anyone who has your certificate number can see your name, photograph, parent’s name, program, training dates, grade and conduct remark on our verification page, exactly as printed on the certificate. This lets employers trust your certificate. Certificates are jointly issued with NSIC, which receives these details for its records.'],
      ['How long we keep it', 'Enrollment and certificate records are kept so that certificates remain verifiable. Marketing data is deleted when you withdraw consent.'],
      ['Your rights', 'You can ask to access, correct or delete your personal data, withdraw consent for messages, and raise a grievance. Write to {email}.'],
      ['Security', 'We use access controls, encrypted connections and trusted providers to protect your data.'],
    ]),
  terms: policy('Terms of Use', '/policies/terms', 'Ask a lawyer to check the final text. Still to be decided and added: the minimum attendance for a certificate, and the city whose courts have jurisdiction.',
    'These terms apply when you use our website or enroll in any BharatX Labs program. By enrolling, you agree to them.', [
      ['Eligibility', 'Programs are open to learners who meet the prerequisites listed on each program page. Learners under 18 need consent from a parent or guardian.'],
      ['Enrollment and seats', 'A seat is confirmed only after full payment. Seats are limited to {seats} per batch and allotted first come, first served.'],
      ['Attendance and certification', 'Certificates are issued only after you complete the program, submit the required project and clear the final assessment.'],
      ['Conduct at the venue', 'Carry your ID card at all times, follow instructions from trainers and venue staff, and use lab systems only for training.'],
      ['Course materials', 'Course content, prompt sheets and recordings are for your personal learning only and may not be resold or shared publicly.'],
      ['Changes to batches', 'We may reschedule a batch or change a trainer for operational reasons. You will be informed in advance and offered the options in our [Refund Policy](/policies/refund).'],
      ['Limitation of liability', 'Our programs build skills; they do not guarantee a job, income or business outcome.'],
      ['Governing law', 'These terms are governed by the laws of India.'],
    ]),
  refund: policy('Refund & Cancellation Policy', '/policies/refund', 'Ask a lawyer to check the final text. Still to be decided and added: how much is refunded and until when before a batch starts, whether and until when a learner may move to a later batch, and how many days a refund takes.',
    'We want every learner to start with confidence. Here is how cancellations and refunds work.', [
      ['Cancellation before the batch starts', 'Write to {email} before your batch starts. Our team will tell you the refund that applies.'],
      ['After the batch starts', 'Fees are not refundable once classes begin.'],
      ['If we cancel or reschedule', 'If we cancel a batch or change its dates, you can choose a full refund or a free transfer to another batch.'],
      ['How to request', 'Write to {email} with your registration number.'],
      ['Refunds', 'Approved refunds are credited to the original payment method.'],
      ['Institutional and corporate programs', 'Programs bought by colleges or companies follow the terms in their agreement with us.'],
    ]),
};

export type PageId = keyof typeof pages;
export const isPage = (id: string): id is PageId => Object.hasOwn(pages, id);
export const policyPages = ['privacy', 'terms', 'refund'] as const;
