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

const link = (s) => `<a href="/services/${s.slug}/">${esc(s.name)}</a>`;
const inGroup = (key) => services.filter((s) => s.group === key);
const columns = () => Object.entries(groups).map(([key, g]) => `<div><b>${g.name}</b>${inGroup(key).map(link).join("")}</div>`).join("");
const scene = (name) => `<div class="scene" data-scene="${name}" data-file="${version(`assets/js/${name}.js`).replace("assets/js/", "")}"></div>`;
const contactButton = `<a class="button" href="/contact/">Contact us</a>`;
const crumbs = (trail) => `<nav aria-label="Breadcrumb"><ol class="crumbs">${trail.map(([name, path], i) => i === trail.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`).join("")}</ol></nav>`;
const table = (items) => `<dl class="table">${items.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>`;
const steps = (items) => `<ol class="steps">${items.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;
const checks = (items) => `<ul class="checks">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const faqs = (items, title) => `<section class="section split"><h2>${title}</h2><div class="faq" style="margin-top:0">${items.map(([q, a], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>`;
const closing = (title, text) => `<section class="section dark"><div class="closing"><div><h2>${esc(title)}</h2><p class="intro">${esc(text)}</p></div><div class="buttons">${contactButton}</div></div></section>`;
const copy = (trail, h1, lede, button = contactButton) => `<div class="copy">${crumbs(trail)}<h1>${esc(h1)}</h1><p class="lede">${esc(lede)}</p>${button && `<div class="buttons">${button}</div>`}</div>`;

// Sample visits for the analytics chart, one value a day.
const visits = [184, 212, 259, 211, 216, 137, 172, 231, 294, 258, 302, 312, 214, 243, 386, 357, 344, 417, 382, 253, 286, 372, 391, 437, 414, 481, 349, 356, 512, 588];
const ribbon = `<figure class="ribbon" data-values="${visits}" data-top="600">
<figcaption><span>Website visits</span><span>Sample data</span></figcaption>
<div class="value"><span class="digits"><span>5</span><span>8</span><span>8</span></span> visits</div>
<div class="plot"><svg aria-hidden="true"></svg><div class="scale" aria-hidden="true"><span>600</span><span>300</span><span>0</span></div><input type="range" min="0" max="${visits.length - 1}" value="${visits.length - 8}" aria-label="Day"></div>
<div class="days" aria-hidden="true"><span>Day 1</span><span>Day ${visits.length}</span><span class="pill">Day ${visits.length - 7}</span></div>
<p class="delta" style="margin-top:1rem"></p>
<details><summary>Show as a table</summary><div class="scroll" tabindex="0"><table><tr><th>Day</th><th>Visits</th></tr>${visits.map((v, i) => `<tr><td>${i + 1}</td><td>${v}</td></tr>`).join("")}</table></div></details></figure>`;

// Five pages have a head of their own. The rest show an example of the work.
const heads = {
  "seo-aeo-geo-llmo": (s, trail) => `<section class="head planet dark">${scene("planet")}${copy(trail, s.h1, "Customers search on Google, ask AI tools and check maps. We make sure they find you, and find the right facts.")}</section>`,
  "website-development": (s, trail) => `<section class="head jelly">${crumbs(trail)}<h1><span>Website</span> <span>development</span></h1>${scene("jelly")}<div class="copy"><p class="lede">Fast, clear websites that are ready for search and easy to buy from.</p><div class="buttons">${contactButton}</div></div></section>`,
  branding: (s, trail) => `<section class="head light-head"><div class="light" aria-hidden="true"><i></i><i></i></div>${copy(trail, s.h1, "Strategy, name, logo, colors and voice that belong together.")}</section>`,
  "analytics-tracking": (s, trail) => `<section class="head with-example">${copy(trail, s.h1, "Move along the chart to read a day and compare it with the one before.")}${ribbon}</section>`,
};
const exampleHead = (s, trail) => `<section class="head with-example">${copy(trail, s.h1, groups[s.group].line)}<figure class="example"><figcaption>Example</figcaption>${specimens[s.slug]}</figure></section>`;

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

function markup({ path, title, desc, trail, service, faq }) {
  const url = site.url + path;
  const graph = [organization,
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: `${site.url}/`, name: site.name, publisher: { "@id": organization["@id"] }, inLanguage: "en" },
    { "@type": { "/contact/": "ContactPage", "/about/": "AboutPage" }[path] ?? "WebPage", "@id": `${url}#page`, url, name: title, description: desc, isPartOf: { "@id": `${site.url}/#website` }, inLanguage: "en" }];
  if (trail) graph.push({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + p })) });
  if (service) graph.push({ "@type": "Service", name: service.long, serviceType: service.long, description: service.answer, url, provider: { "@id": organization["@id"] }, ...(site.areaServed && { areaServed: site.areaServed }) });
  if (faq) graph.push({ "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

// ---- Page frame ----

const pages = [];
function page(path, options, body) {
  const { title, desc, index = true } = options;
  const current = (p) => (path === p ? ' aria-current="page"' : "");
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
<meta name="theme-color" content="#0a130d">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="preload" href="/assets/fonts/funnel-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/${css}">
<script type="module" src="/${siteJs}"></script>
<script type="module" src="/${electricJs}"></script>
${index ? `<script type="application/ld+json">${markup({ path, ...options })}</script>` : ""}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
<a class="logo" href="/"><img src="/assets/logo.svg" alt="${site.name} home" width="1530" height="260"><span class="electric" data-src="/assets/logo-mark.svg" aria-hidden="true"></span></a>
<nav aria-label="Main">
<details class="menu"><summary>Services</summary><div class="menu-panel">${columns()}</div></details>
<a class="about-link" href="/about/"${current("/about/")}>About</a>
<a class="button" href="/contact/"${current("/contact/")}>Contact</a>
</nav>
</header>
<main id="main">${body}</main>
<footer class="site-footer">
<nav class="cols" aria-label="All services">${columns()}</nav>
<div class="base"><span>© ${today.slice(0, 4)} ${site.name}</span><a href="/services/">All services</a><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/privacy/">Privacy</a>${contactLines.concat(site.social.map((u) => `<a href="${esc(u)}">${esc(new URL(u).hostname.replace("www.", ""))}</a>`)).map((l) => `<span>${l}</span>`).join("")}</div>
</footer>
</body>
</html>
`;
  const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (index) pages.push(path);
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
}, `<section class="home-hero dark"><h1><span class="huge">Built for growth</span> ${scene("ring").replace("div class", "span class").replace("</div>", "</span>")}<span class="under">A digital marketing agency for search, ads, social media and websites</span></h1><div class="buttons">${contactButton}<a class="button quiet" href="/services/">See all services</a></div></section>
<section class="section split"><h2>What Growth And Metrics does</h2><p class="big">We help businesses get found on Google and in AI answers, win customers through ads, social media and better websites, and keep them with CRM, email and WhatsApp. Every service is tied to a number you care about, such as enquiries, bookings or sales.</p></section>
<section class="section mist"><h2>Your customer’s path, and where we help</h2><ol class="path">${Object.entries(groups).map(([key, g]) => `<li><h3>${g.name}</h3><p>${g.line}</p><ul>${inGroup(key).map((s) => `<li>${link(s)}</li>`).join("")}</ul></li>`).join("")}</ol></section>
<section class="section dark"><h2>Which service should come first?</h2><div class="cases">${[
  ["You need enquiries this month", "Start with ads and a page that makes it easy to get in touch.", ["google-ads", "conversion-optimization"]],
  ["Competitors show up and you do not", "Start with search, and with your Google listing if customers are nearby.", ["seo-aeo-geo-llmo", "google-business-profile"]],
  ["Enquiries arrive but few people buy", "Start with faster replies and steady follow-up.", ["crm", "whatsapp-marketing"]],
].map(([t, d, l]) => `<div><h3>${t}</h3><p>${d}</p>${l.map((s) => link(bySlug[s])).join("<br>")}</div>`).join("")}</div></section>
<section class="section"><h2>How we work</h2>${steps([["Measure", "We record where you stand today and check that the tracking can be trusted."], ["Choose", "We agree on the few changes most likely to matter, and what we will leave alone."], ["Do the work", "One plan covers every channel, with clear owners and dates."], ["Report and adjust", "You see results against the starting point and decide what comes next."]])}</section>
${faqs(homeFaq, "Common questions").replace('class="section split"', 'class="section split mist"')}
${closing("Tell us what you want to grow", "Share your website and your goal. We will reply with the questions we would ask first.")}`);

// ---- Services ----

const servicesTrail = [["Home", "/"], ["Services", "/services/"]];
page("/services/", {
  title: "Digital Marketing Services | Growth And Metrics", trail: servicesTrail,
  desc: "All digital marketing services from Growth And Metrics: SEO, AEO, GEO, LLMO, Google Ads, Meta Ads, social media, branding, websites, apps, CRM and more.",
}, `<section class="head">${copy(servicesTrail, "Digital marketing services, from first search to repeat sale", "Take one service, or combine a few that support each other.")}</section>
<section class="section">${Object.entries(groups).map(([key, g]) => `<div class="group"><div><h2>${g.name}</h2><p>${g.line}</p></div><ul>${inGroup(key).map((s) => `<li>${link(s)}<p>${esc(s.desc)}</p></li>`).join("")}</ul></div>`).join("")}</section>
${closing("Not sure where to start?", "Describe the problem in your own words. We will suggest the smallest useful first step.")}`);

const answerTitle = {
  "google-business-profile": "What is Google Business Profile management?", "google-ads": "What does Google Ads management include?",
  "meta-ads": "What are Meta Ads?", "photo-video-shoots": "What is a brand shoot?", "analytics-tracking": "What is marketing analytics?",
};
for (const s of services) {
  const trail = [...servicesTrail, [s.name, `/services/${s.slug}/`]];
  const name = inSentence(s.name);
  const parts = s.parts && `<section class="section"><h2>${esc(s.partsH)}</h2><div class="parts">${s.parts.map((p) => `<div id="${p.id}"><h3>${p.name}: ${p.goal.toLowerCase()}<small>${p.long}</small></h3><p>${esc(p.text)}</p>${checks(p.points)}</div>`).join("")}</div></section>`;
  const included = s.included && `<section class="section" style="padding-top:0"><h2>What is included</h2>${table(s.included)}</section>`;
  const problem = `<section class="section split"><h2>${esc(s.problemH)}</h2><div class="prose">${s.problem.map((p) => `<p>${esc(p)}</p>`).join("")}</div></section>`;
  page(`/services/${s.slug}/`, { title: s.title, desc: s.desc, trail, service: s, faq: s.faq }, `${(heads[s.slug] ?? exampleHead)(s, trail)}
<section class="section dark split"><h2>${s.answerH ?? answerTitle[s.slug] ?? `What is ${name}?`}</h2><p class="big">${esc(s.answer)}</p></section>
${parts ? parts + problem.replace('split"', 'split" style="padding-top:0"') : problem + included}
<section class="section mist"><h2>How it works</h2>${steps(s.steps)}</section>
<section class="section two"><div><h2>What we measure</h2>${checks(s.measure)}</div><div><h2>${esc(s.noteH)}</h2><p>${esc(s.note)}</p></div></section>
${faqs(s.faq, "Common questions").replace('class="section split"', 'class="section split" style="padding-top:0"')}
<section class="section mist"><h2>Works well with</h2><div class="next">${s.related.map((r) => `<div>${link(bySlug[r])}<p>${esc(bySlug[r].desc.split(/(?<=\.) /)[0])}</p></div>`).join("")}</div></section>
${closing("Tell us what you want to change", `Say what you have tried with ${name} so far, or that you are starting fresh.`)}`);
}

// ---- About, contact, privacy, not found ----

const aboutTrail = [["Home", "/"], ["About", "/about/"]];
page("/about/", {
  title: "About Growth And Metrics | Digital Marketing Agency", trail: aboutTrail,
  desc: "How Growth And Metrics works: one plan across search, ads, social media and websites, clear reporting, and accounts that stay in your name.",
}, `<section class="head">${copy(aboutTrail, "Marketing should explain itself", "You should know what is being done, why it was chosen and what it brought in.")}</section>
<section class="section split"><h2>Who we are</h2>${site.about ? `<p class="big">${esc(site.about)}</p>` : `<p class="gap">who runs the agency, their experience, where you are based and who you work with. Real names and photos help customers and search engines trust the site.</p>`}</section>
<section class="section" style="padding-top:0"><h2>What you can expect from us</h2>${table([["One plan", "Search, ads, content and follow-up support each other instead of competing for credit."], ["Your accounts stay yours", "Ad accounts, analytics, domains and profiles are set up in your company’s name."], ["Plain reports", "You see the numbers that matter, including the ones that went down."], ["No shortcuts", "We do not buy links, reviews or followers, and we do not promise rankings."]])}</section>
${closing("See if we are a good fit", "Tell us about your business and what you expect from an agency.")}`);

const contactTrail = [["Home", "/"], ["Contact", "/contact/"]];
page("/contact/", {
  title: "Contact Growth And Metrics | Digital Marketing Agency", trail: contactTrail,
  desc: "Contact Growth And Metrics about SEO, ads, social media, websites, apps, CRM or WhatsApp marketing. Tell us your goal and what you have tried.",
}, `<section class="head mesh">${scene("mesh")}${copy(contactTrail, "Tell us what you want to grow", "A few lines about your business, your goal and what you have tried is enough to start.", "")}</section>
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
}, `<section class="head">${copy(privacyTrail, "Privacy", "This website does not set cookies and has no analytics or advertising tags.", "")}</section>
<section class="section">${table([["The contact form", "The form does not store anything on this website. It opens WhatsApp or your email app with your message filled in, and we receive it only if you press send there."], ["Server logs", "Our web host keeps standard server logs, which include IP addresses, to run and protect the site."], ["Your message", "We use what you send to reply to you. You can ask us to delete it at any time through the contact page."]])}</section>`);

page("/404.html", { title: "Page not found | Growth And Metrics", desc: "This page does not exist.", index: false },
  `<section class="head" style="min-height:32rem"><h1>This page does not exist</h1><p class="lede">The address may have changed. The services page lists everything we do.</p><div class="buttons"><a class="button" href="/services/">See all services</a></div></section>`);

writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${site.url}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages.`);
