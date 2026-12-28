// Business details used on every page. Fill in the empty ones, then run: node src/build.mjs
// Anything left empty shows as a marked gap on the site and stays out of the search markup.
export const site = {
  name: "Growth And Metrics",
  url: "https://growthandmetrics.com",
  email: "",
  phone: "",        // shown as written, for example "+00 00000 00000"
  whatsapp: "",     // digits only, with country code. The contact form sends here first.
  address: "",      // leave empty if you do not want one shown
  areaServed: "",   // the city, country or region you serve
  social: [],       // full profile addresses, for example "https://www.linkedin.com/company/..."
  about: "",        // who runs the agency, their experience, and who you work with
};

// The background videos. `src` is the address the page plays.
const cdn = "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev";
export const videos = {
  hero: `${cdn}/aaaf/mk-consulting-hero-720.mp4`,
  gradient: `${cdn}/prompts%20(i've%20added%20them%20to%20the%20motionsites)/agencygradientArea-720.mp4`,
  drift: `${cdn}/aaaf/driftlab-hero-720.mp4`,
};

export const groups = {
  found: { name: "Get found", line: "Show up when people search, ask an AI assistant or open a map.", fx: "planet" },
  ads: { name: "Get clicks now", line: "Paid campaigns for when you need enquiries this month.", fx: "ribbon" },
  known: { name: "Get known", line: "A brand people recognize before they need you.", fx: "gradient" },
  build: { name: "Win the enquiry", line: "Websites and apps that turn a visit into a conversation.", fx: "drift" },
  keep: { name: "Keep customers", line: "Follow up quickly, stay in touch and see what is working.", fx: "mesh" },
};
