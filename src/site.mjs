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
  tagManager: "GTM-TB4W9QWN", // Google Tag Manager container ID. Leave empty to remove it from every page.
  about: "",        // who runs the agency, their experience, and who you work with
};

export const groups = {
  found: { name: "Get found", line: "Show up when people search, ask an AI assistant or open a map." },
  ads: { name: "Get clicks now", line: "Paid campaigns for when you need enquiries this month." },
  known: { name: "Get known", line: "A brand people recognize before they need you." },
  build: { name: "Win the enquiry", line: "Websites and apps that turn a visit into a conversation." },
  keep: { name: "Keep customers", line: "Follow up quickly, stay in touch and see what is working." },
};
