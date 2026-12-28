// Builds every page of the site into the repository root.
// Run: node src/build.mjs   (needs Node 18 or newer, nothing to install)
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { groups, site } from "./site.mjs";
import found from "./services-found.mjs";
import ads from "./services-ads.mjs";
import known from "./services-known.mjs";
import build from "./services-build.mjs";
import keep from "./services-keep.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const services = [...found, ...ads, ...known, ...build, ...keep];
const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
const today = new Date().toISOString().slice(0, 10);

const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inSentence = (name) => (/^(SEO|AEO|GEO|LLMO|PPC|CRM|Google|Meta|WhatsApp)/.test(name) ? name : name[0].toLowerCase() + name.slice(1));
const asset = (path) => `/${path}?v=${createHash("sha1").update(readFileSync(join(root, path))).digest("hex").slice(0, 8)}`;
const css = asset("assets/css/site.css");
const siteJs = asset("assets/js/site.js");
const motionJs = asset("assets/js/motion.js");

// ---- Shared pieces ----

const serviceLink = (s) => `<a href="/services/${s.slug}/">${esc(s.name)}</a>`;
const inGroup = (key) => services.filter((s) => s.group === key);
const groupColumns = (tag) => Object.entries(groups).map(([key, g]) => `<div><${tag}>${g.name}</${tag}>${inGroup(key).map(serviceLink).join("")}</div>`).join("");
const pairs = (items, tag = "dl") => tag === "dl"
  ? `<dl class="pairs">${items.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`
  : `<div class="pairs">${items.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>`;
const steps = (items) => `<ol class="steps">${items.map(([t, d], i) => `<li style="--n:${i + 1}"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;
const questions = (items, title = "Common questions") => `
<section class="section questions"><h2>${title}</h2>${pairs(items, "div")}</section>`;

const sample = [14, 16, 13, 18, 17, 21, 19, 24, 22, 27, 25, 31, 28, 30, 36, 33, 39, 37, 44, 41, 46, 52, 48, 55, 58, 63];
const chart = `<figure class="chart" data-values="${sample}">
<figcaption>Sample data, for illustration. Move along the line to compare weeks.
<div class="value"><b>${sample.at(-1)}</b> <span>enquiries in week ${sample.length}, ${sample.at(-1) - sample.at(-2)} more than the week before</span></div></figcaption>
<div class="plot"><svg aria-hidden="true"></svg><input type="range" min="0" max="${sample.length - 1}" value="${sample.length - 1}" aria-label="Week"></div>
<div class="axis" aria-hidden="true"><span>Week 1</span><span>Week ${sample.length}</span></div>
<details><summary>Show as a table</summary><div class="table" tabindex="0"><table><tr><th>Week</th><th>Enquiries</th></tr>${sample.map((v, i) => `<tr><td>${i + 1}</td><td>${v}</td></tr>`).join("")}</table></div></details>
</figure>`;

const canvasFx = (kind) => `<div class="fx" data-fx="${kind}"></div>`;
const backgrounds = {
  planet: canvasFx("planet"),
  mesh: canvasFx("mesh"),
  jelly: canvasFx("jelly"),
  edges: `<div class="fx edges" data-fx="edges" aria-hidden="true"><i></i><i></i></div>`,
  ribbon: "",
};

const crumbList = (trail) => trail.length < 2 ? "" : `<nav aria-label="Breadcrumb"><ol class="crumbs">${trail.map(([name, path], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`).join("")}</ol></nav>`;

const hero = ({ fx, trail = [], h1, lede, buttons = "" }) => `
<section class="hero hero-${fx}">${backgrounds[fx]}
<div class="hero-copy">${crumbList(trail)}<h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p>${buttons && `<div class="buttons">${buttons}</div>`}</div>
${fx === "ribbon" ? chart : ""}</section>`;

const contactButton = `<a class="button" href="/contact/">Contact us</a>`;

// Home only: the name across the page with a ring of services hanging in front of it.
const homeHero = (h1, lede, buttons) => `
<section class="hero hero-ring">
<div class="wordmark" aria-hidden="true"><img src="/assets/word-growth.svg" alt="" width="595" height="133"><img src="/assets/word-metrics.svg" alt="" width="418" height="133"></div>
<div class="fx front" data-fx="ring"></div>
<div class="hero-copy"><h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p><div class="buttons">${buttons}</div></div></section>`;

const closing = (title, text) => `
<section class="section dark finale"><div class="closing">
<div><h2>${esc(title)}</h2><p class="intro">${esc(text)}</p><div class="buttons">${contactButton}</div></div>
<div class="electric" data-fx="electric"><img src="/assets/logo-mark.svg" alt="" width="420" height="260"></div>
</div></section>`;

const phoneHref = `tel:${site.phone.replace(/[^+\d]/g, "")}`;
const contactLines = [
  site.phone && `<a href="${phoneHref}">${esc(site.phone)}</a>`,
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

function markup({ path, title, desc, trail, service, faq }) {
  const url = site.url + path;
  const graph = [organization,
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.name, publisher: { "@id": organization["@id"] }, inLanguage: "en" },
    { "@type": path === "/contact/" ? "ContactPage" : path === "/about/" ? "AboutPage" : "WebPage", "@id": `${url}#page`, url, name: title, description: desc, isPartOf: { "@id": `${site.url}/#website` }, inLanguage: "en" }];
  if (trail?.length > 1) graph.push({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + p })) });
  if (service) graph.push({ "@type": "Service", name: service.long, serviceType: service.long, description: service.answer, url, provider: { "@id": organization["@id"] }, ...(site.areaServed && { areaServed: site.areaServed }) });
  if (faq) graph.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

// ---- Page frame ----

const pages = [];
function page(path, options, body) {
  const { title, desc, cls = "", index = true } = options;
  const current = (p) => (path === p ? ' aria-current="page"' : "");
  const file = path.endsWith("/") ? `${path}index.html` : path;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${index ? `<link rel="canonical" href="${site.url}${path}">\n<meta name="robots" content="max-image-preview:large">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${site.url}${path}">
<meta property="og:image" content="${site.url}/assets/share.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preload" href="/assets/fonts/sofia-sans-extra-condensed-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
<script src="${siteJs}" defer></script>
<script src="${motionJs}" defer></script>
${index ? `<script type="application/ld+json">${markup({ path, ...options })}</script>` : ""}
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<a href="/">${path === "/" ? `<img class="mark-only" src="/assets/logo-mark.svg" alt="${site.name} home" width="420" height="260">` : `<img src="/assets/logo.svg" alt="${site.name} home" width="1530" height="260">`}</a>
<nav aria-label="Main">
<details class="menu"><summary>Services</summary><div class="menu-panel">${groupColumns("b")}</div></details>
<a class="about-link" href="/about/"${current("/about/")}>About</a>
<a href="/contact/"${current("/contact/")}>Contact</a>
</nav>
</header>
<main id="main">${body}</main>
<footer class="site-footer">
<nav class="cols" aria-label="All services">${groupColumns("b")}</nav>
<div class="base"><span>© ${today.slice(0, 4)} ${site.name}</span><a href="/services/">All services</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a>${contactLines.concat(site.social.map((u) => `<a href="${esc(u)}">${esc(new URL(u).hostname.replace("www.", ""))}</a>`)).map((l) => `<span>${l}</span>`).join("")}</div>
</footer>
</body>
</html>
`;
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), html);
  if (index) pages.push(path);
}

// Clear old output, so that renamed pages do not linger.
for (const dir of ["services", "about", "contact", "privacy"]) rmSync(join(root, dir), { recursive: true, force: true });

// ---- Home ----

const homeFaq = [
  ["What does a digital marketing agency do?", "It helps a business get found, earn trust and win customers online. That can include search, ads, social media, websites, email and messaging, along with the tracking that shows which of them is working."],
  ["Which service should I start with?", "If you need enquiries soon, start with ads and a page that converts. If customers already search for what you do, start with SEO. If leads arrive but do not buy, start with your CRM and follow-up."],
  ["What is the difference between SEO, AEO, GEO and LLMO?", "SEO makes your site findable. AEO writes clear answers to questions. GEO earns citations in AI search results. LLMO corrects what AI models say about your brand. They share the same base: useful, accurate, crawlable pages."],
  ["Can you guarantee first place on Google?", "No, and no agency can. We can show you the plan, do the work properly and report honestly on the results."],
];
page("/", {
  title: "Growth And Metrics | Digital Marketing Agency", cls: "home", faq: homeFaq,
  desc: "Growth And Metrics is a digital marketing agency for SEO, AI search, Google and Meta Ads, social media, branding, websites, apps, CRM and WhatsApp.",
}, `${homeHero("The digital marketing agency for growth you can measure", "Search, ads, social media, websites and follow-up, planned together and reported in plain numbers.", `${contactButton}<a class="button quiet" href="/services/">See all services</a>`)}
<section class="section green split"><h2>What does Growth And Metrics do?</h2><p class="answer">We help businesses get found on Google and in AI answers, win customers through ads, social media and better websites, and keep them with CRM, email and WhatsApp. Every service is tied to a number you care about, such as enquiries, bookings or sales.</p></section>
<section class="section"><h2>Choose what you need next</h2><div class="groups">${Object.entries(groups).map(([key, g]) => `<div class="group"><div><h3>${g.name}</h3><p>${g.line}</p></div><div class="links">${inGroup(key).map(serviceLink).join("")}</div></div>`).join("")}</div></section>
<section class="section dark search-now">${backgrounds.planet}<h2>Search now happens in more than one place</h2><p class="intro">People still use Google. They also ask ChatGPT, read AI summaries and check a map. Good pages can serve all of them.</p>
<dl class="pairs">${["seo", "aeo", "geo", "llmo"].map((s) => `<div><dt><a href="/services/${s}/">${bySlug[s].name}</a></dt><dd>${{ seo: "Search engines can find, read and rank your pages.", aeo: "Your page gives the clearest answer to a question.", geo: "AI search tools cite you as a source.", llmo: "AI models describe your brand correctly." }[s]}</dd></div>`).join("")}</dl></section>
<section class="section dark split line"><div class="prose"><h2>Numbers you can read in a minute</h2><p>A useful report shows what changed, why it changed and what happens next. We agree on the figures that matter before any campaign starts.</p><p><a href="/services/analytics-tracking/">How we set up analytics and tracking</a></p></div>${chart}</section>
<section class="section dark line"><h2>How we work</h2>${steps([["Measure", "We record where you stand today and check that the tracking can be trusted."], ["Choose", "We agree on the few changes most likely to matter, and what we will leave alone."], ["Do the work", "One plan covers every channel, with clear owners and dates."], ["Report and adjust", "You see results against the starting point and decide what comes next."]])}</section>
${questions(homeFaq)}
${closing("Tell us what you want to grow", "Share your website and your goal. We will reply with the questions we would ask first.")}`);

// ---- Services ----

const servicesTrail = [["Home", "/"], ["Services", "/services/"]];
page("/services/", {
  title: "Digital Marketing Services | Growth And Metrics", trail: servicesTrail,
  desc: "All digital marketing services from Growth And Metrics: SEO, AEO, GEO, LLMO, Google Ads, Meta Ads, social media, branding, websites, apps, CRM and more.",
}, `${hero({ fx: "mesh", trail: servicesTrail, h1: "Digital marketing services, from first search to repeat sale", lede: `${services.length} services in five groups. Take one, or combine a few that support each other.`, buttons: contactButton })}
<section class="section">${Object.entries(groups).map(([key, g]) => `<div class="group full"><div><h2>${g.name}</h2><p>${g.line}</p></div><div class="links">${inGroup(key).map((s) => `<div>${serviceLink(s)}<p>${esc(s.desc)}</p></div>`).join("")}</div></div>`).join("")}</section>
${closing("Not sure where to start?", "Describe the problem in your own words. We will suggest the smallest useful first step.")}`);

const answerTitle = {
  "google-business-profile": "What is Google Business Profile management?", "google-ads": "What does Google Ads management include?",
  "meta-ads": "What are Meta Ads?", "photo-video-shoots": "What is a brand shoot?", "analytics-tracking": "What is marketing analytics?",
};
for (const s of services) {
  const trail = [...servicesTrail, [s.name, `/services/${s.slug}/`]];
  const name = inSentence(s.name);
  page(`/services/${s.slug}/`, { title: s.title, desc: s.desc, trail, service: s, faq: s.faq }, `${hero({ fx: groups[s.group].fx, trail, h1: s.h1, lede: groups[s.group].line, buttons: contactButton })}
<section class="section ${s.group === "build" ? "dark" : "green"} split"><h2>${answerTitle[s.slug] ?? `What is ${name}?`}</h2><p class="answer">${esc(s.answer)}</p></section>
<section class="section split"><h2>${esc(s.problemH)}</h2><div class="prose">${s.problem.map((p) => `<p>${esc(p)}</p>`).join("")}</div></section>
<section class="section" style="padding-top:0"><h2>What is included</h2>${pairs(s.included)}</section>
<section class="section dark"><h2>How it works</h2>${steps(s.steps)}</section>
<section class="section two"><div><h2>What we measure</h2><ul class="ticks">${s.measure.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div><div><h2>${esc(s.noteH)}</h2><p>${esc(s.note)}</p></div></section>
${questions(s.faq, `Questions about ${name}`)}
<section class="section split"><h2>Works well with</h2><div class="links">${s.related.map((r) => serviceLink(bySlug[r])).join("")}</div></section>
${closing(`Talk to us about ${name}`, "Tell us what you have tried and what you want to change.")}`);
}

// ---- About, contact, privacy, not found ----

const aboutTrail = [["Home", "/"], ["About", "/about/"]];
page("/about/", {
  title: "About Growth And Metrics | Digital Marketing Agency", trail: aboutTrail,
  desc: "How Growth And Metrics works: one plan across search, ads, social media and websites, clear reporting, and accounts that stay in your name.",
}, `${hero({ fx: "edges", trail: aboutTrail, h1: "Marketing should explain itself", lede: "You should know what is being done, why it was chosen and what it brought in." })}
<section class="section split"><h2>Who we are</h2>${site.about ? `<p class="answer">${esc(site.about)}</p>` : `<p class="gap">who runs the agency, their experience, where you are based and who you work with. Real names and photos help both customers and search engines trust the site.</p>`}</section>
<section class="section green"><h2>What you can expect from us</h2><dl class="pairs">${[["One plan", "Search, ads, content and follow-up support each other instead of competing for credit."], ["Your accounts stay yours", "Ad accounts, analytics, domains and profiles are set up in your company’s name."], ["Plain reports", "You see the numbers that matter, including the ones that went down."], ["No shortcuts", "We do not buy links, reviews or followers, and we do not promise rankings."]].map(([t, d]) => `<div><dt>${t}</dt><dd style="color:inherit">${d}</dd></div>`).join("")}</dl></section>
${closing("See if we are a good fit", "Tell us about your business and what you expect from an agency.")}`);

const contactTrail = [["Home", "/"], ["Contact", "/contact/"]];
page("/contact/", {
  title: "Contact Growth And Metrics | Digital Marketing Agency", trail: contactTrail,
  desc: "Contact Growth And Metrics about SEO, ads, social media, websites, apps, CRM or WhatsApp marketing. Tell us your goal and what you have tried.",
}, `${hero({ fx: "mesh", trail: contactTrail, h1: "Tell us what you want to grow", lede: "A few lines about your business, your goal and what you have tried is enough to start." })}
<section class="section split"><div class="prose"><h2>Contact details</h2>${contactLines.length ? contactLines.map((l) => `<p>${l}</p>`).join("") : `<p class="gap">your email address, phone number and WhatsApp number.</p>`}</div>
<form data-contact data-whatsapp="${esc(site.whatsapp)}" data-email="${esc(site.email)}">
<label>Your name<input name="name" autocomplete="name" required></label>
<label>Email or phone number<input name="reply" required></label>
<label>What do you need help with?<select name="service"><option>Not sure yet</option>${services.map((s) => `<option>${esc(s.name)}</option>`).join("")}</select></label>
<label>Your message<textarea name="message" rows="6" required></textarea></label>
<button class="button">${site.whatsapp ? "Continue in WhatsApp" : site.email ? "Continue in email" : "Send message"}</button>
<p role="status"></p></form></section>`);

const privacyTrail = [["Home", "/"], ["Privacy", "/privacy/"]];
page("/privacy/", {
  title: "Privacy | Growth And Metrics", trail: privacyTrail,
  desc: "What this website collects, what happens when you use the contact form, and which other services are involved.",
}, `<section class="section split"><div>${crumbList(privacyTrail)}<h1 style="font-size:clamp(3rem,5vw,4.5rem)">Privacy</h1></div><div class="prose">
<p>This website does not set cookies and has no analytics or advertising tags.</p>
<h2 style="font-size:2.25rem">The contact form</h2><p>The form does not store anything on this website. It opens WhatsApp or your email app with your message filled in, and we receive it only if you press send there.</p>
<h2 style="font-size:2.25rem">Other services</h2><p>Our web host keeps standard server logs, which include IP addresses, to run and protect the site.</p>
<h2 style="font-size:2.25rem">Your message</h2><p>We use what you send to reply to you. You can ask us to delete it at any time through the <a href="/contact/">contact page</a>.</p></div></section>`);

page("/404.html", { title: "Page not found | Growth And Metrics", desc: "This page does not exist.", index: false },
  hero({ fx: "mesh", h1: "This page does not exist", lede: "The address may have changed. The services page lists everything we do.", buttons: `<a class="button" href="/services/">See all services</a><a class="button quiet" href="/">Go to the home page</a>` }));

writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages.`);
