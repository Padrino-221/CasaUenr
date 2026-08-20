/**
 * Default website content for CASA UENR.
 * The site builder pre-fills from these, and every public section
 * falls back to them when no saved setting exists.
 */

export interface HeroSlide {
  kicker: string;
  title: string[];
  description: string;
  cta: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
  image?: string;
}

export interface Pillar {
  icon: string;
  title: string;
  body: string;
}

export interface Leader {
  role: string;
  name: string;
  photo: string;
  profile: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavGroup {
  label: string;
  href: string;
  children: NavLinkItem[];
}

export const siteDefaults = {
  hero: {
    kicker: "CASA UENR",
    title: ["Christ Apostolic", "Students & Associates"],
    description:
      "A vibrant Christian community at the University of Energy and Natural Resources, Sunyani.",
    cta: { label: "Join Us", href: "/about" },
    ctaSecondary: { label: "Our Programs", href: "/events" },
  },

  home: {
    quickAccess: [
      { label: "Venue", value: "Sunyani Campus, UENR", sub: "Exact location & directions" },
      { label: "Service Times", value: "Sundays @ 8:00 AM", sub: "Midweek Word & Prayer @ 6:30 PM" },
      { label: "WhatsApp Community", value: "Join our official network", sub: "Stay connected with students" },
    ],
    ctas: [
      { label: "Join a Ministry", sub: "Find your place to serve", href: "/ministries", color: "primary" },
      { label: "Submit Prayer Request", sub: "We'll pray with you", href: "/contact?request=Need%20Prayer", color: "purple" },
      { label: "Pay Dues / Tithe", sub: "Give via mobile money", href: "/give#give", color: "orange" },
    ],
    featureGrid: [
      { label: "Spirit-Led Fellowship", desc: "Experiencing the transforming power of the Holy Spirit through passionate worship and prayer.", color: "blue" },
      { label: "Academic Excellence", desc: "Striving for the highest academic honors while keeping our anchor firm in Christ.", color: "purple" },
      { label: "Purpose Discovery", desc: "Helping students identify their divine callings and develop into kingdom-focused leaders.", color: "orange" },
      { label: "Genuine Family", desc: "A warm support network ensuring no student walks through their university journey alone.", color: "green" },
    ],
    visitingCta: {
      title: "Visiting for the first time?",
      description: "Come as you are. Tell us you're new and we'll make sure you feel at home from the moment you walk in.",
      ctaLabel: "I'm New Here",
      ctaHref: "/contact",
    },
  },

  pillars: {
    kicker: "What we stand for",
    title: "Core Impact Pillars",
    items: [
      { icon: "BookOpen", title: "Discipleship & Teaching", body: "Equipping students with the Word of God for transformative living." },
      { icon: "Users", title: "Fellowship & Community", body: "Building authentic relationships in a loving, supportive community." },
      { icon: "Megaphone", title: "Evangelism & Outreach", body: "Taking the gospel to every corner of the university and beyond." },
    ],
  },

  about: {
    kicker: "About Us",
    title: "Who We Are",
    description:
      "CASA UENR is a faith-based student association committed to spiritual growth, academic excellence, and community service.",
    vision: "To raise a generation of godly students who will impact the world.",
    mission: "To create an enabling environment for students to encounter God, grow in faith, and serve humanity.",
    statementOfFaith: "We believe in the authority of Scripture, the deity of Jesus Christ, salvation by grace through faith, the power of the Holy Spirit, and the local church as the engine for local and global transformation.",
    featureGrid: [
      { label: "Spirit-Led Fellowship", desc: "Experiencing the transforming power of the Holy Spirit through passionate worship and prayer.", color: "blue" },
      { label: "Academic Excellence", desc: "Striving for the highest academic honors while keeping our anchor firm in Christ.", color: "purple" },
      { label: "Purpose Discovery", desc: "Helping students identify their divine callings and develop into kingdom-focused leaders.", color: "orange" },
      { label: "Genuine Family", desc: "A warm support network ensuring no student walks through their university journey alone.", color: "green" },
    ],
  },

  ministries: {
    kicker: "Get Involved",
    title: "Ministry Units",
    description: "God has given you unique gifts. Plug into one of our specialized wings and sharpen your potential.",
    items: [
      { title: "Worship & Praise", body: "Leading the congregation in heartfelt worship." },
      { title: "Evangelism", body: "Reaching out with the gospel on campus and in the community." },
      { title: "Discipleship", body: "Nurturing new believers in their walk with Christ." },
      { title: "Welfare", body: "Supporting students with material and emotional needs." },
    ],
  },

  leadership: {
    kicker: "Leadership",
    title: "Our Leaders",
    description: "Meet the dedicated servants leading CASA UENR.",
    members: [] as Leader[],
  },

  events: {
    kicker: "Events & Calendar",
    title: "What's Happening at CASA",
    description: "Never miss an All-Night, campus crusade, social hangout, or academic workshop.",
    weeklyGatherings: [
      { name: "Sunday Main Service", time: "8:00 AM", venue: "Sunyani Campus, UENR" },
      { name: "Midweek Word & Prayer", time: "Wednesdays @ 6:30 PM", venue: "LT Hall, UENR" },
    ],
    items: [
      { title: "Sunday Main Joint Service", date: "", time: "8:00 AM - 11:30 AM", venue: "Main Auditorium, Sunyani Campus", category: "Service", description: "", image: "" },
      { title: "Midweek Word & Prayer Study", date: "", time: "6:30 PM - 8:30 PM", venue: "LT Hall, UENR", category: "Study", description: "", image: "" },
      { title: "Mega Campus Crusade & Rally", date: "", time: "7:00 PM onwards", venue: "UENR Hostel Square", category: "Outreach", description: "", image: "" },
    ],
  },

  gallery: {
    kicker: "Gallery",
    title: "Photo Gallery",
    description: "Moments from our fellowship and activities.",
  },

  contact: {
    kicker: "Contact",
    title: "Get in Touch",
    description: "Reach out to the CASA UENR executive committee.",
    address: "University of Energy and Natural Resources, Sunyani",
    phone: "+233 XX XXX XXXX",
    email: "info@casa-uenr.org",
  },

  give: {
    kicker: "Give & Support",
    title: "Honoring God Through Giving",
    description: "Support campus evangelism, church building projects, equipment upgrades, and student welfare packages.",
    causes: [
      { title: "Campus Evangelism", body: "Fund crusades, outreach programmes, and evangelistic materials that take the Gospel to every corner of campus." },
      { title: "Church Building Projects", body: "Support the development of dedicated spaces where the campus family can worship and gather." },
      { title: "Equipment Upgrades", body: "Keep our sound, media, and livestream equipment current so every service reaches more people." },
      { title: "Student Welfare Packages", body: "Help students in need with care packages, academic support, and emergency assistance." },
    ],
    momoTitle: "Pay Dues & Tithe",
    momoDescription: "Give your dues, offerings, and welfare contributions directly by mobile money — it takes less than a minute.",
    momoSteps: [
      { title: "Open your MoMo wallet", body: "Dial *170# or open your MoMo app and choose \"Send Money\"." },
      { title: "Send to the church account", body: "Send to the church MoMo number." },
      { title: "Add a reference", body: "Use the reference \"Dues\", \"Offering\", or \"Welfare\" so we can record it correctly." },
      { title: "Confirm & keep your receipt", body: "Approve the transaction and keep the confirmation SMS as your receipt." },
    ],
    inPersonTitle: "In-Person Giving",
    inPersonDescription: "Tithes and offerings are also received at every Sunday service (8:00 AM, Sunyani Campus). For bank transfers or other questions, reach our welfare team through the contact page — every gift, however small, advances the Kingdom on campus.",
  },

  footer: {
    brandHeading: "CASA UENR",
    brandDescription:
      "Christ Apostolic Students & Associates, University of Energy and Natural Resources, Sunyani.",
    serviceTimes: [
      { name: "Sunday Main Service", detail: "8:00 AM — Sunyani Campus, UENR" },
      { name: "Midweek Word & Prayer", detail: "Wednesdays @ 6:30 PM" },
    ],
    social: [
      { label: "Facebook", href: "#" },
      { label: "Instagram", href: "#" },
      { label: "Twitter", href: "#" },
    ],
    explore: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About" },
      { href: "/events", label: "Events" },
      { href: "/gallery", label: "Gallery" },
      { href: "/ministries", label: "Ministries" },
      { href: "/contact", label: "Contact" },
    ],
  },

  branding: {
    logo: "/logo.png",
    siteName: "CASA UENR",
  },

  fonts: {
    displayFont: "Inter",
    bodyFont: "Inter",
  },

  colors: {
    primary: "#1E67FC",
    primaryDark: "#0F53D6",
    primaryLight: "#3B82F6",
    accent: "#10B981",
    surface: "#F4F7FC",
    text: "#0F172A",
    textMuted: "#94A3B8",
  },

  styles: {
    cornerRadius: 24,
  },

  flow: {
    navGroups: [
      { label: "Home", href: "/", children: [] },
      { label: "About", href: "/about", children: [] },
      { label: "Events", href: "/events", children: [] },
      { label: "Gallery", href: "/gallery", children: [] },
      { label: "Ministries", href: "/ministries", children: [] },
      { label: "Contact", href: "/contact", children: [] },
    ],
  },
};

export type SiteSectionKey = keyof typeof siteDefaults;
