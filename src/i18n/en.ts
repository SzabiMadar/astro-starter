import type { Dictionary } from './hu';

const en: Dictionary = {
  nav: {
    home: 'Home',
    breadcrumbs: 'Breadcrumbs',
    label: 'Main navigation',
    open: 'Menu',
    skip: 'Skip to content',
    language: 'Language',
  },
  footer: { label: 'Footer' },
  gallery: { enlarge: 'Enlarge image', close: 'Close' },
  details: {
    phone: 'Phone',
    email: 'Email',
    address: 'Address',
    map: 'Open in maps',
    hours: 'Opening hours',
  },
  home: {
    title: 'A ready base for your next Astro site',
    description: 'A bilingual Astro template with content collections, a contact form and a design system.',
    lead: 'Two languages, a blog, a working contact form and a design system. Replace the copy and start building.',
    primary: 'Open the components',
    secondary: 'Try the form',
    planLabel: 'Page structure and the files behind it',
    featuresTitle: 'Where things live',
    features: [
      {
        title: 'Company details and domain',
        text: 'Fill them in once and every page reads them.',
        file: 'src/config/site.json',
      },
      { title: 'Languages', text: 'Hungarian and English, with translated URLs and hreflang.', file: 'src/i18n/' },
      { title: 'Content', text: 'Articles and text pages in Markdown, with validated fields.', file: 'src/content/' },
      {
        title: 'API',
        text: 'The contact form sends email through Resend, even without JavaScript.',
        file: 'src/endpoints/',
      },
      {
        title: 'Design system',
        text: 'Colour, type, spacing and motion from tokens, in light and dark.',
        file: 'src/styles/',
      },
      {
        title: 'Page transitions',
        text: 'The browser’s own view transitions, with no extra JavaScript.',
        file: 'src/styles/base/_transitions.scss',
      },
    ],
    postsTitle: 'Latest articles',
    ctaTitle: 'Try the contact form',
    ctaText: 'It works without any setup: during development the email is printed to the terminal.',
  },
  blog: {
    title: 'Blog',
    description: 'Articles about using the template.',
    empty: 'No articles yet. The first one goes in src/content/blog/en/.',
    published: 'Published:',
    updated: 'Updated:',
  },
  contact: {
    title: 'Contact',
    description: 'Write to us using the form.',
    lead: 'Tell us what you need and we will reply by email.',
    leadWithoutForm: 'Get in touch using the details below.',
    name: 'Name',
    email: 'Email address',
    message: 'Message',
    honeypot: 'Leave this field empty',
    privacyBefore: 'We only use your details to reply. Read more:',
    submit: 'Send message',
    sending: 'Sending…',
    errors: {
      name: 'Enter your name (100 characters at most).',
      email: 'Enter a working email address, such as name@example.com.',
      message: 'Write between 10 and 5000 characters.',
      invalid: 'Your message was not sent. Fix the marked fields and send it again.',
      server: 'Your message was not sent because email is not working right now. Try again in a few minutes.',
    },
  },
  thanks: {
    title: 'We got your message',
    description: 'Message sent.',
    text: 'We will reply to the email address you gave.',
    back: 'Back to the home page',
  },
  notFound: {
    title: 'This page was not found',
    text: 'It may have moved, or the address is wrong.',
    back: 'Back to the home page',
  },
};

export default en;
