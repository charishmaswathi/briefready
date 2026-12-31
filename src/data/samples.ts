export interface SampleRequestItem {
  id: string;
  label: string;
  channel: string;
  text: string;
}

export const SAMPLE_REQUESTS: SampleRequestItem[] = [
  {
    id: 'sample-clothing-store',
    label: 'Clothing Business Website',
    channel: 'Sample client note',
    text: `We need a modern website for our clothing business. It should have a homepage, product page, contact page and payment facility. The website should be simple and mobile-friendly. We need it as soon as possible. Customers should be able to browse products and purchase them.`,
  },
  {
    id: 'sample-architecture-site',
    label: 'Architecture Studio Website',
    channel: 'Sample email',
    text: `Hey team, we finally need to redo the studio website before our spring press push. Right now it feels dated and doesn't show off our residential projects properly. We want something modern, clean, and super fast that makes prospective clients want to reach out.

We'd definitely need a portfolio gallery with filters (probably residential, hospitality, and interiors), an about page introducing the partners, and a simple contact form. It would be nice if our marketing lead could update project photos herself without calling a developer every time. Also keep our existing domain and make sure it looks great on mobile since most people tap through from Instagram.

Can we aim to launch ASAP? Let me know what you need from our side and we'll pull together the folder of photos later.`,
  },
  {
    id: 'sample-booking-portal',
    label: 'Wellness Clinic Booking App',
    channel: 'Sample chat message',
    text: `Quick note after today's call — we're opening a second physiotherapy clinic and want patients to book appointments online instead of calling the front desk. Needs to handle 6 therapists across two locations, send automatic reminders, and take deposits when people reserve their first session.

Should feel calm and user-friendly for older patients too. Our receptionist needs a simple view to reschedule bookings and block off holidays. Oh, and we already use Stripe for in-person payments and Google Calendar for staff shifts, though we haven't decided how strictly those need to sync. Ideally live in about six weeks before the lease kicks in.`,
  },
  {
    id: 'sample-b2b-dashboard',
    label: 'Wholesale Order Portal',
    channel: 'Sample project note',
    text: `Our coffee roastery sells to around 40 cafes and right now everyone texts or emails their weekly bag orders. We want a private portal where cafe managers can log in, see their custom wholesale pricing, repeat last week's order in one click, and download monthly invoices.

Warehouse staff need a daily packing sheet exported as PDF. Needs to be professional and reliable during Monday morning order rushes. Budget isn't finalized yet, and our accountant asked if it can connect to Xero later, though maybe that's phase 2.`,
  },
];

export const LANDING_DEMO_SAMPLE = {
  label: 'Sample demonstration',
  rawRequest:
    'We need a modern, simple website redo before our spring launch. Must show our residential portfolio with filters, let our team swap photos easily, and capture client leads on mobile. Looking to go live ASAP.',
  highlights: [
    {
      phrase: 'modern, simple',
      type: 'unclear' as const,
      label: 'Vague style term',
      output: 'Clarify design references, typography direction, and accessibility bar.',
    },
    {
      phrase: 'residential portfolio with filters',
      type: 'confirmed' as const,
      label: 'Confirmed requirement',
      output: 'Filterable project portfolio showcasing residential work.',
    },
    {
      phrase: 'let our team swap photos easily',
      type: 'confirmed' as const,
      label: 'Confirmed requirement',
      output: 'Self-serve CMS editing workflow for non-technical staff.',
    },
    {
      phrase: 'ASAP',
      type: 'unclear' as const,
      label: 'Unbounded deadline',
      output: 'Replace with a fixed target launch date and review milestones.',
    },
  ],
  missing: [
    'Confirmed budget range and approval process',
    'Complete list of portfolio filter categories',
    'Final copy and high-resolution photo ownership',
  ],
};
