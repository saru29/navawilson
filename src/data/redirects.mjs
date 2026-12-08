// Old WordPress URLs that already 301 on the live site, plus links from its footer. Keep vercel.json in step.
export const OLD_URLS = {
  '/about/': '/about-us/',
  '/contact/': '/contact-us/',
  '/corporate-lawyers/get-incorporated/': '/get-incorporated-in-ontario/',
  '/corporate-lawyers/start-a-new-business/': '/start-a-new-business/',
  '/litigation-lawyers/': '/commercial-litigation/',
  '/litigation-lawyers/real-estate-breaches/': '/real-estate-breaches/',
  '/real-estate-lawyers/buying-a-property/': '/buying-a-property/',
  '/real-estate-lawyers/selling-a-property/': '/selling-a-property/',
  '/corporate-law-services-in-the-gta/': '/corporate-lawyers/',
  '/real-state-law-service/': '/real-estate-lawyers/',
  '/litigation-lawyers-in-toronto/': '/litigation-lawyerss/',
};

// Practice areas taken off the site for now; they 302 to the Litigation page. Keep vercel.json in step.
export const HIDDEN_URLS = ['/landlord-and-tenant-board/', '/commercial-litigation/', '/small-claims-court/'];
