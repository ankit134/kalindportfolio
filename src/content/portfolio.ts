import { buildPortfolioScript, buildSessionLines } from './buildSession'
import { SHELL_TERMINAL } from './shellPrompt'
import type { DisplayLine, PortfolioContent, PortfolioProfile } from './types'

export const profile: PortfolioProfile = {
  name: 'Kalind Koirala',
  title: 'Software Engineer',
  tagline: '<Software Engineer && Realtor/>',
  location: 'Kathmandu, Nepal',
  education: 'B.E. Computer Engineering',
  status: 'Available for freelance work',
  stats: [
    { value: '3+', label: 'Years Exp.' },
    { value: '3+', label: 'Apps Shipped' },
    { value: '1', label: 'Web Platform' },
    { value: '10+', label: 'Downloads' },
  ],
  profileImage: {
    src: '/images/profile.jpeg',
    alt: 'Kalind Koirala',
    caption: '~/profile.jpeg — 800×800',
  },
  bio: [
    '3+ years building cross-platform apps, managing teams, and shipping products',
    '— from mobile to web. Based in Kathmandu, working globally.',
    '',
    'Started with Flutter & Dart in 2021. Led teams, owned projects end-to-end,',
    'and mentored junior developers. Now building websites from scratch —',
    'no drag-and-drop. Architecture through deployment.',
  ],
  skills: [
    'Flutter',
    'Dart',
    'Firebase',
    'Laravel',
    'PHP',
    'REST APIs',
    'HTML',
    'CSS',
    'JavaScript',
    'WordPress',
    'Figma',
    'CI/CD',
    'Riverpod',
    'Bloc',
    'GetX',
    'Project Management',
  ],
  experience: [
    {
      role: 'Project Manager & Lead Developer',
      company: 'Elite Technology',
      period: '2023 – 2024',
      highlights: [
        'Led mobile app development for cross-platform Android/iOS using Flutter & Laravel',
        'Managed teams, conducted code reviews, implemented CI/CD pipelines',
      ],
    },
    {
      role: 'Associate Mobile App Developer',
      company: 'Aspark System',
      period: '2022 – 2023',
      highlights: [
        'Shipped 7+ production apps: e-commerce, school management, real estate, events',
        'Integrated Google Maps, payment systems, and RESTful APIs',
      ],
    },
    {
      role: 'Junior Flutter Developer',
      company: 'So Ezze',
      period: '2021 – 2022',
      highlights: [
        'Built e-commerce delivery app — UI/UX in Figma, Google Maps, REST APIs, GetX',
      ],
    },
    {
      role: 'Freelancer & Flutter Tutor',
      company: 'Independent',
      period: '2023 – Present',
      highlights: [
        'Freelance projects end-to-end; Flutter mentoring; WordPress & custom web solutions',
      ],
    },
  ],
  projects: [
    {
      slug: 'swadhinapp',
      name: 'Swadhinapp',
      category: 'mobile',
      summary:
        'Lifestyle app with news, events, and community features. Flutter cross-platform.',
      stack: ['Flutter', 'Dart', 'Firebase'],
      image: 'https://kalindkoirala.com.np/images/swadhin.jpg',
    },
    {
      slug: 'doc-scanner',
      name: 'DOC — Document Scanner',
      category: 'mobile',
      summary:
        'Document scanning with OCR. Scan, organize, and share with cloud integration.',
      stack: ['Flutter', 'OCR', 'Cloud Storage'],
      image: 'https://kalindkoirala.com.np/images/doc-on-call.png',
    },
    {
      slug: 'jandr-gems',
      name: 'J&G — Jewellery & Gems',
      category: 'mobile',
      summary:
        'E-commerce jewelry app with galleries, product details, and shopping cart.',
      stack: ['Flutter', 'E-Commerce', 'REST APIs'],
      image: 'https://kalindkoirala.com.np/images/jandr.png',
    },
    {
      slug: 'aakash-realtor',
      name: 'Aakash Realtor',
      category: 'web',
      summary:
        'Real estate platform for properties, agent listings, and inquiries. Custom-coded web.',
      stack: ['HTML', 'CSS', 'JavaScript', 'Custom Web'],
      image: 'https://kalindkoirala.com.np/images/aakash-realtor.jpeg',
    },
  ],
  contact: [
    {
      label: 'web',
      href: 'https://kalindkoirala.com.np/#contact',
      display: 'kalindkoirala.com.np',
    },
    {
      label: 'phone',
      href: 'tel:+9779860052311',
      display: '+977-9860052311',
    },
    {
      label: 'github',
      href: 'https://github.com/kalind7',
      display: 'github.com/kalind7',
    },
    {
      label: 'linkedin',
      href: 'https://np.linkedin.com/in/kalind-koirala-9773421a6',
      display: 'linkedin.com/in/kalind-koirala',
    },
  ],
}

export const portfolio: PortfolioContent = {
  siteMeta: {
    title: 'Kalind Koirala — Software Engineer',
    description:
      'Software Engineer & Project Lead from Kathmandu, Nepal. Cross-platform Flutter apps and custom web solutions.',
    author: 'Kalind Koirala',
  },
  terminal: SHELL_TERMINAL,
  profile,
  sessionScript: buildPortfolioScript(profile),
}

export const sessionLines: DisplayLine[] = buildSessionLines(
  portfolio.sessionScript,
  portfolio.terminal,
)
