# Growth And Metrics website

22 pages of plain HTML, CSS and JavaScript, and a small PHP admin area for the blog, news and portfolio. Everything is in this repository, so a PHP web host can serve it as it is, with no build step.

## Connect it to Hostinger

**The first deployment replaces the current site.** Hostinger deletes files in the target folder that are not in this repository, including an existing WordPress site. Take a backup first, or deploy to a test folder or subdomain.

1. In hPanel, open **Websites**, choose the site, then **Advanced** and **Git**.
2. Choose **Connect with GitHub** and allow access to this repository.
3. Use branch `main`, source directory `./` and root directory `public_html`.
4. Press **Deploy**. Later changes to `main` go live automatically while auto-deployment is on.

The site expects to be at the root of a domain or subdomain, not in a subfolder.

## Blog, news and portfolio

Log in at `/admin/` to write, publish, edit and remove posts and projects. The whole team shares one login.

**First setup, once**

1. In hPanel, open **Databases**, then **Management**, and create a MySQL database. Note its name, username and password.
2. Open `/admin/` on the website, enter those details and choose the team's login ID and password.

**Where things are kept.** Posts are in the MySQL database. Pictures and the database details are in `growthandmetrics-private`, beside `public_html`, so a deployment does not touch them. Never put passwords in this repository, because it is public.

**Forgot the login?** In File Manager, delete `growthandmetrics-private/config.php` and set up `/admin/` again with the same database. Posts and pictures are kept.

| What | File |
| --- | --- |
| Public post pages, pictures and `sitemap-posts.xml` | `posts.php` |
| Login, post list and editor | `admin/index.php`, `src/client/admin.js`, `assets/css/admin.css` |
| Database, text cleaning and page layout | `app/lib.php` |
| Header and footer for posts, written by the build | `app/frame.html`, `app/site.json` |

It needs PHP 8.1 or newer with `pdo_mysql`, `dom`, `mbstring` and `gd`.

## Change something

Do not edit the generated `.html` files, because the next build overwrites them.

| To change | Edit |
| --- | --- |
| Email, phone, WhatsApp, address, About text, social links | `src/site.mjs` |
| Google Tag Manager container ID | `tagManager` in `src/site.mjs` |
| Service pages | `src/services-*.mjs` |
| Home, About, Contact and Privacy pages | `src/build.mjs` |
| The small examples beside service headings | `src/specimens.mjs` |
| Colors, fonts and layout | `assets/css/site.css` |

Then run `node src/build.mjs` (Node 18 or newer, nothing to install) and commit the result. This also updates `sitemap.xml`.

## Animations

Scenes load only when a visitor comes near them. The code is in `src/client`.

| What | Where it shows | File |
| --- | --- | --- |
| Electric logo | Header, every page | `electric.jsx`, using ElectricLogo from [React Bits](https://reactbits.dev) |
| Hanging ring | Home | `ring.js` |
| Spray paint cursor | Home, first screen | `spray.js` |
| Planet | Home, and SEO, AEO, GEO and LLMO | `planet.js` |
| Jellyfish scroll scene | Home, and website development | `jelly.js` |
| Dot waves | Footer, and the top of Contact | `mesh.js` |
| Edge light | Home, and branding | `.light` in `assets/css/site.css` |
| Chart | Home, and analytics | `.ribbon` in `assets/js/site.js` |
| Cursor, buttons, back to top, pause motion | Every page | `assets/js/site.js` |

After changing a file in `src/client`, run `npm install && npm run build` in that folder, then `node src/build.mjs`.

## Before going live

- Fill in the contact details and About text in `src/site.mjs`. The contact form sends nothing until an email or WhatsApp number is set, and says so to the visitor.
- Check that the service pages describe what you really offer.
- After launch, add the site to Google Search Console and submit `sitemap.xml`.

Licenses: the fonts' licenses are in `assets/fonts`. ElectricLogo may be used in this website but not sold or shared as a component, see `src/client/ElectricLogo.LICENSE.md`.
