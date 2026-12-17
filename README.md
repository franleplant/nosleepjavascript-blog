# NoSleep Javascript

[Read the blog](https://nosleepjavascript.com/) · [Subscribe by RSS](https://nosleepjavascript.com/rss.xml)

Hugo builds static pages from Markdown. Cloudflare Workers Static Assets serves them directly. Reading and navigation work with JavaScript disabled. A small script adds archive search, topic filters, a reading theme toggle, and code copying.

## Write a post

Run these commands at the root of this checkout. A fresh Mac checkout needs Hugo and Make. Use `brew install hugo` if Hugo isn't installed. This checkout also supports an ignored local binary at `.bin/hugo`.

```sh
make new slug=my-first-post
make preview
```

Open [localhost:1313](http://localhost:1313) and edit `content/my-first-post/index.md`. The folder name is the public URL, so keep it stable. Preview includes drafts and future posts. Save the file to reload the browser.

- Change the generated title and date. Write a short description for search results and link previews. An optional `searchTitle` sets a shorter browser and share title while keeping the original headline in the article and RSS.
- For a substantive update, set `lastmod: YYYY-MM-DD` to the actual revision date and leave `date` alone. The archive orders posts by latest revision, article pages show both dates, and the feed keeps the original publication dates.
- Set one `topic` for the archive dropdown. New topics appear automatically. Add optional search terms in `tags`, for example `[react, performance]`. Hugo uses both fields to suggest related reading.
- Each new post gets a pixel illustration automatically. To choose one yourself, set `art: 27` for the coffee mug or pick 1 to 32 from [the first sheet](static/objects.webp) and [the second sheet](static/objects-2.webp), counted left to right, row by row.
- Write Markdown below the second line of three dashes. Start section headings at `##`. Use fenced code blocks with the language after the opening backticks.
- Put images beside the Markdown and write `![Description](./screenshot.png)`. Only include files intended for publication. Posts allow trusted inline HTML.
- Leave `draft: true` until the article is ready. Two historical work-in-progress pieces live outside the site under `drafts/`.

## Publish

Set `draft: false` and check the post date. A future date requires another build once that date has passed. Stop preview with Ctrl+C. Publishing uses Git, Node with npx, and Cloudflare Wrangler. The first time on a new machine, sign in with `npx wrangler@4 login`.

```sh
git add content/my-first-post
git commit -m "Publish my first post"
make publish
```

`make publish` builds with warnings treated as errors, checks for a clean `develop` checkout, pushes that branch to GitHub, and deploys to Cloudflare. A Git push alone does not publish the website. Use `make build` to test locally without publishing.

## Traffic

- [Google Search Console](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Anosleepjavascript.com) shows search queries, impressions and clicks by landing page. The submitted sitemap at [sitemap.xml](https://nosleepjavascript.com/sitemap.xml) updates on every build.
- Cloudflare Web Analytics tracks browser visits, referrers and page views. Select this domain in the Web Analytics dashboard and keep bot filtering on. Cloudflare adds the beacon to proxied HTML in production. Keep the script permission in `static/_headers` and avoid adding a second tag. HTTP request counts include feed readers, crawlers and assets.

## Site files

- `content/about/_index.md` contains the About page. Article bylines default to Fran Guijarro. Use `author: nacho` for Ignacio Amigo.
- `layouts/` holds the HTML and RSS templates. `assets/` holds CSS and JavaScript. The logo, art, and licensed fonts live under `static/`.
- `wrangler.jsonc` routes both proxied hostnames to the static files in `public/`. Cloudflare redirects HTTP to HTTPS and www to the root domain. Keep those DNS records proxied. The old GitHub Pages project is outside the deployment workflow.
- `static/_redirects` preserves old image links and points feed aliases to `/rss.xml`. `static/sw.js` unregisters the legacy Gatsby offline cache for returning readers.
