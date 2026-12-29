// Builds every page of the site into the repository root.
// Run: node src/build.mjs   (Node 18 or newer, nothing to install)
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { groups, site } from "./site.mjs";
import { specimens } from "./specimens.mjs";
import found from "./services-found.mjs";
import ads from "./services-ads.mjs";
import known from "./services-known.mjs";
import websites from "./services-build.mjs";
import keep from "./services-keep.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const services = [...found, ...ads, ...known, ...websites, ...keep];
const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
const today = new Date().toISOString().slice(0, 10);

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inSentence = (name) => (/^(SEO|PPC|CRM|Google|Meta|WhatsApp)/.test(name) ? name : name[0].toLowerCase() + name.slice(1));
const version = (path) => `${path}?v=${createHash("sha1").update(readFileSync(join(root, path))).digest("hex").slice(0, 8)}`;
const css = version("assets/css/site.css");
const siteJs = version("assets/js/site.js");
const electricJs = version("assets/js/electric.js");

// ---- Pieces ----

const link = (s, extra = "") => `<a href="/services/${s.slug}/"${extra}>${esc(s.name)}</a>`;
const inGroup = (key) => services.filter((s) => s.group === key);
const columns = () => Object.entries(groups).map(([key, g]) => `<div><b>${g.name}</b>${inGroup(key).map((s) => link(s)).join("")}</div>`).join("");
const scene = (name, cls = "") => `<div class="scene ${cls}" data-scene="${name}" data-file="${version(`assets/js/${name}.js`).replace("assets/js/", "")}"></div>`;
const pill = (text, href, cls = "") => `<a class="button ${cls}" href="${href}"><span data-text="${esc(text)}">${esc(text)}</span></a>`;
const contactButton = pill("Contact us", "/contact/");
const crumbs = (trail) => `<nav aria-label="Breadcrumb"><ol class="crumbs">${trail.map(([name, path], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`).join("")}</ol></nav>`;
const table = (items) => `<dl class="table">${items.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
const steps = (items) => `<ol class="steps">${items.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;
const checks = (items) => `<ul class="checks">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const faqs = (items, title) => `<section class="section grey"><div class="split"><h2>${title}</h2><div class="faq">${items.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>`;

// Large letters that rise into place one after another when the page opens.
let letter = 0;
const rising = (text) => {
  letter = 0;
  return `<span class="sr">${esc(text)}</span><span class="rise" aria-hidden="true">${text.split(" ").map((word) => `<span class="word">${[...word].map((c) => `<i style="--i:${letter++}">${esc(c)}</i>`).join("")}</span>`).join(" ")}</span>`;
};

// A strip of words that moves sideways. The copy is hidden from screen readers.
const strip = (items, cls = "") => {
  const list = items.map((i) => `<li>${i}</li>`).join("");
  return `<div class="strip ${cls}"><ul>${list}</ul><ul aria-hidden="true" inert>${list}</ul></div>`;
};
const example = (s, cls = "") => `<figure class="example ${cls}" data-example="${s.slug}"><figcaption>Example</figcaption>${specimens[s.slug]}</figure>`;

// Service groups as full panels that stack on top of each other while scrolling.
const panels = () => `<div class="panels" id="services">${Object.entries(groups).map(([key, g]) => {
  const list = inGroup(key);
  return `<section class="panel panel-${key}"><div class="panel-text"><h3>${g.name}</h3><p>${g.line}</p><ul>${list.map((s) => `<li>${link(s, ` data-show="${s.slug}" data-cursor="Open"`)}</li>`).join("")}</ul></div><div class="cards" aria-hidden="true" inert>${list.map((s, i) => example(s, i ? "" : "on")).join("")}</div></section>`;
}).join("")}</div>`;

// Sample visits for the chart, one value a day.
const visits = [184, 212, 259, 211, 216, 137, 172, 231, 294, 258, 302, 312, 214, 243, 386, 357, 344, 417, 382, 253, 286, 372, 391, 437, 414, 481, 349, 356, 512, 588];
const ribbon = `<figure class="ribbon" data-values="${visits}" data-top="600" data-cursor="Drag">
<figcaption><span>Website visits</span><span class="delta"></span></figcaption>
<div class="value"><span class="digits"><span>3</span><span>9</span><span>1</span></span> visits</div>
<div class="plot"><svg aria-hidden="true"></svg><div class="scale" aria-hidden="true"><span>600</span><span>300</span><span>0</span></div><input type="range" min="0" max="${visits.length - 1}" value="${visits.length - 8}" aria-label="Day"></div>
<div class="days" aria-hidden="true"><span>Day 1</span><span>Day ${visits.length}</span><span class="pill">Day ${visits.length - 7}</span></div>
<details><summary>Sample data. Show as a table</summary><div class="scroll" tabindex="0"><table><tr><th>Day</th><th>Visits</th></tr>${visits.map((v, i) => `<tr><td>${i + 1}</td><td>${v}</td></tr>`).join("")}</table></div></details></figure>`;

// The scroll scene with the jellyfish: words pass behind it, then two short texts.
const drift = (words, title, caption, texts, extra = "") => `<section class="drift" data-words="${words.join("|")}"><div class="drift-view">${scene("jelly")}
<div class="ticks" aria-hidden="true">${Array.from({ length: 17 }, (_, i) => `<i>${i % 4 ? "" : `0${i / 4 + 1}`}</i>`).join("")}</div>
<div class="caption">${extra}${title}<p>${caption}</p></div>
${texts.map((t) => `<div class="drift-text">${t}</div>`).join("")}</div></section>`;

const light = '<div class="light" aria-hidden="true"><i></i><i></i></div>';
const topicStrip = strip(["Logo design", "Naming", "Brand strategy", "Color", "Typography", "Tone of voice", "Guidelines", "Packaging"], "small");

// Four pages open with a reference scene. The rest open on the wall with an example of the work.
const heads = {
  "seo-aeo-geo-llmo": (s, trail) => `<section class="head planet">${scene("planet")}<div class="copy">${crumbs(trail)}<h1>${rising("SEO, AEO, GEO and LLMO")}</h1><p class="lede">One plan, so that customers find you on Google, in AI answers and on maps, and find the right facts.</p><div class="buttons">${contactButton}</div></div></section>`,
  "website-development": (s, trail) => drift(["WEBSITES THAT", "LOAD FAST", "READ CLEARLY", "AND SELL"], `<h1>${esc(s.h1)}</h1>`, "Scroll to see how we think about them", [
    "<p>Every page starts with the question a buyer asks first, and answers it in plain words.</p>",
    `<p>Hand-coded, or easy for your team to edit. We recommend one after hearing who will look after it.</p>${contactButton}`], crumbs(trail)),
  branding: (s, trail) => `<section class="head light-head">${light}<div class="copy">${topicStrip}<h1>${esc(s.h1)}</h1><p class="lede">Strategy, name, logo, colors and voice that belong together, wherever people meet you.</p><div class="buttons">${contactButton}${pill("See what is included", "#included", "quiet dot")}</div></div></section>`,
  "analytics-tracking": (s, trail) => `<section class="head wall wide-example"><div class="copy">${crumbs(trail)}<h1>${rising("Numbers you can act on")}</h1><p class="lede">${esc(s.h1)}. Move along the chart to read a day and compare it with the one before.</p><div class="buttons">${contactButton}</div></div>${ribbon}</section>`,
};
const shortTitle = {
  "google-business-profile": "Win the map", "content-marketing": "Say what only you know", "google-ads": "Ads that bring enquiries", "meta-ads": "Stop the scroll",
  ppc: "One budget, every platform", "social-media-marketing": "Social with a reason", "social-media-management": "Your feed, handled", "photo-video-shoots": "Shoot once, use it everywhere",
  "app-development": "Apps with one clear job", "conversion-optimization": "More from every visit", crm: "No lead forgotten", "email-marketing": "Emails worth opening", "whatsapp-marketing": "Reply in seconds",
};
const exampleHead = (s, trail) => `<section class="head wall with-example"><div class="copy">${crumbs(trail)}<h1><span class="kicker">${esc(s.long)}</span> ${rising(shortTitle[s.slug])}</h1><p class="lede">${esc(groups[s.group].line)}</p><div class="buttons">${contactButton}</div></div><div class="tilt">${example(s, "on")}</div></section>`;
const plainHead = (trail, title, lede, extra = "") => `<section class="head wall"><div class="copy">${crumbs(trail)}<h1>${rising(title)}</h1><p class="lede">${esc(lede)}</p>${extra}</div></section>`;

const contactLines = [
  site.phone && `<a href="tel:${site.phone.replace(/[^+\d]/g, "")}">${esc(site.phone)}</a>`,
  site.email && `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`,
  site.whatsapp && `<a href="https://wa.me/${site.whatsapp}">WhatsApp</a>`,
  site.address && esc(site.address),
].filter(Boolean);

// ---- Search markup: only facts that also appear on the page ----

const organization = {
  "@type": "Organization", "@id": `${site.url}/#organization`, name: site.name, url: `${site.url}/`,
  logo: `${site.url}/assets/logo.png`, description: "Digital marketing agency offering SEO, AI search optimization, paid ads, social media, branding, websites, apps, CRM, email and WhatsApp marketing.",
  ...(site.email && { email: site.email }), ...(site.phone && { telephone: site.phone }),
  ...(site.address && { address: site.address }), ...(site.areaServed && { areaServed: site.areaServed }),
  ...(site.social.length && { sameAs: site.social }),
};

const website = { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.name, publisher: { "@id": organization["@id"] }, inLanguage: "en" };

function markup({ path, title, desc, trail, service, faq }) {
  const url = site.url + path;
  const graph = [organization, website,
    { "@type": { "/contact/": "ContactPage", "/about/": "AboutPage" }[path] ?? "WebPage", "@id": `${url}#page`, url, name: title, description: desc, isPartOf: { "@id": `${site.url}/#website` }, inLanguage: "en" }];
  if (trail) graph.push({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + p })) });
  if (service) graph.push({ "@type": "Service", name: service.long, serviceType: service.long, description: service.answer, url, provider: { "@id": organization["@id"] }, ...(site.areaServed && { areaServed: site.areaServed }) });
  if (faq) graph.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return ld(graph);
}
function ld(graph) {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

// ---- Google Tag Manager: Google's current snippet, as high in the head as possible ----

const tagManager = site.tagManager ? `<!-- Google Tag Manager -->
<script async src="https://www.googletagmanager.com/gtm.js?id=${site.tagManager}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>
<!-- End Google Tag Manager -->
` : "";

// ---- Page frame ----

function frame(path, options, body) {
  const { type = "website", image = `${site.url}/assets/share.png`, robots = "max-image-preview:large", title, desc, index = true, closing = "Tell us your goal and what you have tried so far." } = options;
  const current = (p) => (path === p ? ' aria-current="page"' : "");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
${tagManager}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${site.url}${path}">\n<meta name="robots" content="${robots}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preload" href="/assets/fonts/anton-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/${css}">
<script type="module" src="/${siteJs}"></script>
<script type="module" src="/${electricJs}"></script>
${index ? `<script type="application/ld+json">${options.markup ?? markup({ path, ...options })}</script>` : ""}
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<a class="logo" href="/"><img src="/assets/logo.svg" alt="${site.name} home" width="1530" height="260"><span class="electric" data-src="/assets/logo-mark.svg" aria-hidden="true"></span></a>
<nav class="line-nav" aria-label="Main">
${[["Services", "/services/"], ["AI search", "/services/seo-aeo-geo-llmo/"], ["Websites", "/services/website-development/"], ["Portfolio", "/portfolio/"], ["Blog", "/blog/"], ["About", "/about/"], ["Contact", "/contact/"]].map(([n, p]) => `<a href="${p}"${["/blog/", "/portfolio/"].includes(p) && path === "{{path}}" ? " data-nav" : current(p)}>${n}</a>`).join("")}
</nav>
<details class="menu"><summary>Menu</summary><nav class="menu-panel" aria-label="All pages"><div class="menu-main"><a href="/">Home</a><a href="/services/">Services</a><a href="/portfolio/">Portfolio</a><a href="/blog/">Blog</a><a href="/about/">About</a><a href="/contact/">Contact</a></div><div class="menu-services">${columns()}</div></nav></details>
</header>
<main id="main">${body}</main>
<footer class="site-footer">
${path === "/contact/" ? "" : `<div class="footer-top">${scene("mesh")}<h2><a href="/contact/" data-cursor="Write to us">Let’s grow</a></h2><p>${closing}</p>${contactButton}</div>`}
<nav class="cols" aria-label="Services">${columns()}</nav>
<div class="base"><span>© ${today.slice(0, 4)} ${site.name}</span><a href="/services/">All services</a><a href="/portfolio/">Portfolio</a><a href="/blog/">Blog</a><a href="/news/">News</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a>${contactLines.concat(site.social.map((u) => `<a href="${esc(u)}">${esc(new URL(u).hostname.replace("www.", ""))}</a>`)).map((l) => `<span>${l}</span>`).join("")}</div>
</footer>
</body>
</html>
`;
}

const pages = [];
function page(path, options, body) {
  const html = frame(path, options, body);
  const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (options.index !== false) pages.push(path);
}

// Clear old output, so that renamed pages do not linger.
for (const dir of ["services", "about", "contact", "privacy"]) rmSync(join(root, dir), { recursive: true, force: true });

// ---- Home ----

const homeFaq = [
  ["What does a digital marketing agency do?", "It helps a business get found, earn trust and win customers online. That can include search, ads, social media, websites, email and messaging, along with the tracking that shows which of them is working."],
  ["What is the difference between SEO, AEO, GEO and LLMO?", "SEO makes your site findable. AEO writes clear answers to questions. GEO earns citations in AI search results. LLMO corrects what AI models say about your brand. We run them as one plan, because they share the same pages."],
  ["Can we start with just one service?", "Yes. Most problems have one sensible first step, and we would sooner prove that before adding more."],
  ["Can you guarantee first place on Google?", "No, and no agency can. We can show you the plan, do the work properly and report honestly on the results."],
];
page("/", {
  title: "Growth And Metrics | Digital Marketing Agency", faq: homeFaq,
  desc: "Growth And Metrics is a digital marketing agency for SEO, AI search, Google and Meta Ads, social media, branding, websites, apps, CRM and WhatsApp.",
}, `<section class="home-hero wall">${scene("spray")}<h1><span class="huge">${rising("Built for growth")}</span> <span class="under">A digital marketing agency for search, ads, social media and websites</span></h1>${scene("ring")}<div class="buttons">${contactButton}${pill("See all services", "#services", "quiet")}</div></section>
<section class="head light-head statement">${light}<div class="copy">${strip(["SEO", "AI search", "Google Ads", "Meta Ads", "Social media", "Branding", "Shoots", "Websites", "Apps", "CRM", "Email", "WhatsApp"], "small")}<h2 class="soft">Get found, get chosen and stay remembered.</h2><p class="lede">Growth And Metrics is a digital marketing agency. We help businesses show up on Google and in AI answers, win customers through ads, social media and better websites, and keep them with CRM, email and WhatsApp.</p><div class="buttons">${pill("Start a conversation", "/contact/")}${pill("How we work", "#how", "quiet dot")}</div></div><div class="platforms"><p>Platforms our services cover</p>${strip(["Google Ads", "Search Console", "Google Analytics", "Google Business Profile", "Facebook", "Instagram", "WhatsApp", "LinkedIn", "YouTube", "Microsoft Advertising"])}</div></section>
<section class="head planet services-head">${scene("planet")}<div class="copy"><h2>Seventeen services. One orbit.</h2><p class="lede">Search, ads, social, websites and follow-up pull in the same direction, because one plan holds them together.</p></div></section>
${panels()}
${drift(["WEBSITES THAT", "LOAD FAST", "READ CLEARLY", "AND SELL"], "<h2>Websites and apps</h2>", "Planned around the questions a buyer asks", [
  "<p>Every page starts with the question a buyer asks first, and answers it in plain words.</p>",
  `<p>Hand-coded, or easy for your team to edit. You choose with our advice.</p>${pill("Website development", "/services/website-development/")}`])}
<section class="section black numbers"><div><h2>See what changed, and why</h2><p class="lede">Move along the line. A good report works the same way: one number, the day before, and what we do next.</p><p><a href="/services/analytics-tracking/">Analytics and tracking</a></p></div>${ribbon}</section>
<section class="section" id="how"><h2>How we work</h2>${steps([["Measure", "We record where you stand today and check that the tracking can be trusted."], ["Choose", "We agree on the few changes most likely to matter, and what we will leave alone."], ["Do the work", "One plan covers every channel, with clear owners and dates."], ["Report and adjust", "You see results against the starting point and decide what comes next."]])}</section>
${faqs(homeFaq, "Common questions")}`);

// ---- Services ----

const servicesTrail = [["Home", "/"], ["Services", "/services/"]];
page("/services/", {
  title: "Digital Marketing Services | Growth And Metrics", trail: servicesTrail,
  desc: "All digital marketing services from Growth And Metrics: SEO, AEO, GEO, LLMO, Google Ads, Meta Ads, social media, branding, websites, apps, CRM and more.",
  closing: "Not sure where to start? Describe the problem in your own words.",
}, `${plainHead(servicesTrail, "Digital marketing services", "From the first search to the repeat sale. Take one service, or combine a few that support each other.")}
${panels()}
<section class="section"><h2>All services at a glance</h2>${`<dl class="table">${services.map((s) => `<div><dt>${link(s)}</dt><dd>${esc(s.desc)}</dd></div>`).join("")}</dl>`}</section>`);

const answerTitle = {
  "google-business-profile": "What is Google Business Profile management?", "google-ads": "What does Google Ads management include?",
  "meta-ads": "What are Meta Ads?", "photo-video-shoots": "What is a brand shoot?", "analytics-tracking": "What is marketing analytics?",
};
for (const s of services) {
  const trail = [...servicesTrail, [s.name, `/services/${s.slug}/`]];
  const name = inSentence(s.name);
  const middle = s.parts
    ? `<section class="section black"><h2>${esc(s.partsH)}</h2><div class="parts">${s.parts.map((p) => `<div id="${p.id}"><h3><b>${p.name}</b> ${p.goal}</h3><p class="full">${p.long}</p><p>${esc(p.text)}</p>${checks(p.points)}</div>`).join("")}</div></section>`
    : `<section class="section black" id="included"><h2>What is included</h2>${table(s.included)}</section>`;
  page(`/services/${s.slug}/`, { title: s.title, desc: s.desc, trail, service: s, faq: s.faq, closing: `Say what you have tried with ${name} so far, or that you are starting fresh.` }, `${(heads[s.slug] ?? exampleHead)(s, trail)}
${strip(services.filter((o) => o !== s).map((o) => link(o)), "links")}
<section class="section"><div class="split"><h2>${s.answerH ?? answerTitle[s.slug] ?? `What is ${name}?`}</h2><div class="prose"><p class="big">${esc(s.answer)}</p><h3>${esc(s.problemH)}</h3>${s.problem.map((p) => `<p>${esc(p)}</p>`).join("")}</div></div></section>
${middle}
<section class="section"><h2>How it works</h2>${steps(s.steps)}</section>
<section class="section two"><div class="box"><h2>What we measure</h2>${checks(s.measure)}</div><div class="box accent"><h2>${esc(s.noteH)}</h2><p>${esc(s.note)}</p></div></section>
${faqs(s.faq, "Common questions")}
<section class="section"><h2>Works well with</h2><div class="next">${s.related.map((r) => `<a href="/services/${r}/" data-cursor="Open">${example(bySlug[r]).replace("<figure", '<figure aria-hidden="true"')}<b>${esc(bySlug[r].name)}</b></a>`).join("")}</div></section>`);
}

// ---- About, contact, privacy, not found ----

const aboutTrail = [["Home", "/"], ["About", "/about/"]];
page("/about/", {
  title: "About Growth And Metrics | Digital Marketing Agency", trail: aboutTrail,
  desc: "How Growth And Metrics works: one plan across search, ads, social media and websites, clear reporting, and accounts that stay in your name.",
  closing: "See if we are a good fit.",
}, `${plainHead(aboutTrail, "Marketing that explains itself", "You should know what is being done, why it was chosen and what it brought in.")}
<section class="section"><div class="split"><h2>Who we are</h2><p class="big">${esc(site.about || "Growth And Metrics is a digital marketing agency. We plan search, ads, social media, branding, websites and customer follow-up as one job, so each part helps the next.")}</p></div></section>
<section class="section black"><h2>What you can expect</h2>${table([["One plan", "Search, ads, content and follow-up support each other instead of competing for credit."], ["Your accounts stay yours", "Ad accounts, analytics, domains and profiles are set up in your company’s name."], ["Plain reports", "You see the numbers that matter, including the ones that went down."], ["No shortcuts", "We do not buy links, reviews or followers, and we do not promise rankings."]])}</section>`);

const contactTrail = [["Home", "/"], ["Contact", "/contact/"]];
page("/contact/", {
  title: "Contact Growth And Metrics | Digital Marketing Agency", trail: contactTrail,
  desc: "Contact Growth And Metrics about SEO, ads, social media, websites, apps, CRM or WhatsApp marketing. Tell us your goal and what you have tried.",
}, `<section class="head mesh">${scene("mesh")}<div class="copy">${crumbs(contactTrail)}<h1>${rising("Tell us what you want to grow")}</h1><p class="lede">A few lines about your business, your goal and what you have tried is enough to start.</p>
${contactLines.length ? `<h2 class="small">Contact details</h2>${contactLines.map((l) => `<p>${l}</p>`).join("")}` : ""}</div>
<form data-contact data-whatsapp="${esc(site.whatsapp)}" data-email="${esc(site.email)}">
<label>Your name<input name="name" autocomplete="name" required></label>
<label>Email or phone number<input name="reply" required></label>
<label>What do you need help with?<select name="service"><option>Not sure yet</option>${services.map((s) => `<option>${esc(s.name)}</option>`).join("")}</select></label>
<label>Your message<textarea name="message" rows="5" required></textarea></label>
<button class="button"><span data-text="${site.whatsapp ? "Continue in WhatsApp" : site.email ? "Continue in email" : "Send message"}">${site.whatsapp ? "Continue in WhatsApp" : site.email ? "Continue in email" : "Send message"}</span></button>
<p role="status"></p></form></section>`);

const privacyTrail = [["Home", "/"], ["Privacy", "/privacy/"]];
page("/privacy/", {
  title: "Privacy | Growth And Metrics", trail: privacyTrail,
  desc: "What this website collects, what happens when you use the contact form, and which other services are involved.",
}, `${plainHead(privacyTrail, "Privacy", site.tagManager ? "This website uses Google Tag Manager, which can load analytics and advertising tags." : "This website does not set cookies for visitors and has no analytics or advertising tags.")}
<section class="section">${table([...(site.tagManager ? [["Google Tag Manager", "Every public page loads Google Tag Manager from Google, so Google receives your IP address and basic browser details. Tags added through it can measure visits and advertising, and may set cookies. You can block or delete cookies in your browser settings."]] : []), ["The contact form", "The form does not store anything on this website. It opens WhatsApp or your email app with your message filled in, and we receive it only if you press send there."], ["Server logs", "Our web host keeps standard server logs, which include IP addresses, to run and protect the site."], ["Your message", "We use what you send to reply to you. You can ask us to delete it at any time through the contact page."]])}</section>`);

page("/404.html", { title: "Page not found | Growth And Metrics", desc: "This page does not exist.", index: false },
  plainHead([["Home", "/"], ["Not found", "/404.html"]], "This page is gone", "The address may have changed. The services page lists everything we do.", `<div class="buttons">${pill("See all services", "/services/")}</div>`));

// ---- For the posts written in the admin area: posts.php fills in this frame ----

writeFileSync(join(root, "app/frame.html"), frame("{{path}}", {
  title: "{{title}}", desc: "{{desc}}", type: "{{type}}", image: "{{image}}", robots: "{{robots}}", markup: ld([organization, website, "{{markup}}"]),
}, "{{body}}"));
writeFileSync(join(root, "app/site.json"), JSON.stringify({ name: site.name, url: site.url, adminCss: version("assets/css/admin.css"), adminJs: version("assets/js/admin.js") }, null, 2) + "\n");

writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\nSitemap: ${site.url}/sitemap-posts.xml\n`);
console.log(`Built ${pages.length} pages.`);
if (!site.email && !site.whatsapp) console.warn("The contact form cannot send anything yet: add an email or WhatsApp number in src/site.mjs.");
