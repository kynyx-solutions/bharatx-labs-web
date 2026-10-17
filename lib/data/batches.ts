// TODO: replace with data from the CMS / admin panel (dates and live seat counts).
export type Batch = {
  id: string;
  title: string;
  href: string;
  duration: string;
  type: 'Regular' | 'Weekend';
  level: string;
  starts: string;
  seatsLeft: string;
  fee: string;
};

export const batches: Batch[] = [
  { id: 'pc-reg', title: 'Professional Certificate Program in AI, Generative AI & Business Automation', href: '/academy/professional-certificate', duration: '40 hrs', type: 'Regular', level: 'Beginner', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'pc-wkd', title: 'Professional Certificate Program in AI, Generative AI & Business Automation', href: '/academy/professional-certificate', duration: '40 hrs', type: 'Weekend', level: 'Beginner', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'pem-reg', title: 'Prompt Engineering Masterclass', href: '/academy/prompt-engineering-masterclass', duration: '5 days', type: 'Regular', level: 'Beginner', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'msme-wkd', title: 'AI for MSMEs & Small Businesses', href: '/academy/ai-for-msmes-and-small-businesses', duration: '3 days', type: 'Weekend', level: 'Beginner', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'dm-reg', title: 'AI Powered Digital Marketing', href: '/academy/ai-powered-digital-marketing', duration: '7 days', type: 'Regular', level: 'Intermediate', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'py-reg', title: 'Python for AI Beginners', href: '/academy/python-for-ai-beginners', duration: '15 days', type: 'Regular', level: 'Beginner', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'pbi-wkd', title: 'Power BI with AI Insights', href: '/academy/power-bi-with-ai-insights', duration: '7 days', type: 'Weekend', level: 'Intermediate', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'agent-wkd', title: 'AI Agent Development using No-Code Tools', href: '/academy/ai-agent-development-using-no-code-tools', duration: '15 days', type: 'Weekend', level: 'Intermediate', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
  { id: 'exec-wkd', title: 'Executive Program on AI Leadership & Digital Transformation', href: '/academy/executive-program-on-ai-leadership-and-digital-transformation', duration: '7 days', type: 'Weekend', level: 'Leaders', starts: '[DD MMM]', seatsLeft: '[N]', fee: '[₹ FEE]' },
];
