# Growth And Metrics website

A static website: 22 pages of plain HTML, CSS and JavaScript. The finished pages are in this repository, so a web host can serve it as it is, with no build step.

## Connect it to Hostinger

**The first deployment replaces the current site.** Hostinger deletes files in the target folder that are not in this repository, including an existing WordPress site. Take a backup first, or deploy to a test folder or subdomain.

1. In hPanel, open **Websites**, choose the site, then **Advanced** and **Git**.
2. Choose **Connect with GitHub** and allow access to this repository.
3. Use branch `main`, source directory `./` and root directory `public_html`.
4. Press **Deploy**. Later changes to `main` go live automatically while auto-deployment is on.

The site expects to be at the root of a domain or subdomain, not in a subfolder.

## Change something

Do not edit the generated `.html` files, because the next build overwrites them.

| To change | Edit |
| --- | --- |
| Email, phone, WhatsApp, address, About text, social links | `src/site.mjs` |
| Service pages | `src/services-*.mjs` |
| Home, About, Contact and Privacy pages | `src/build.mjs` |
| The small examples beside service headings | `src/specimens.mjs` |
| Colors, fonts and layout | `assets/css/site.css` |

Then run `node src/build.mjs` (Node 18 or newer, nothing to install) and commit the result. This also updates `sitemap.xml`.

## Animations

Each one is used in a single place. The code is in `src/client`.

| Where | File |
| --- | --- |
| Header logo, every page | `electric.jsx`, using ElectricLogo from [React Bits](https://reactbits.dev) |
| Home | `ring.js` |
| SEO, AEO, GEO and LLMO | `planet.js` |
| Website development | `jelly.js` |
| Contact | `mesh.js` |
| Branding | `.light` in `assets/css/site.css` |
| Analytics | `.ribbon` in `assets/js/site.js` |

After changing a file in `src/client`, run `npm install && npm run build` in that folder, then `node src/build.mjs`.

## Before going live

- Fill in the contact details and About text in `src/site.mjs`. Gaps show on the site as dashed boxes, and the contact form sends nothing until an email or WhatsApp number is set.
- Check that the service pages describe what you really offer.
- After launch, add the site to Google Search Console and submit `sitemap.xml`.

Licenses: the fonts' licenses are in `assets/fonts`. ElectricLogo may be used in this website but not sold or shared as a component, see `src/client/ElectricLogo.LICENSE.md`.
