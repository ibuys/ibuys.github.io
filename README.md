# sourceport.net

A Jekyll site built to work with GitHub Pages' default build. It only uses
plugins that GitHub Pages already allows (jekyll-feed, jekyll-seo-tag and
jekyll-sitemap), so you don't need GitHub Actions.

## Run it locally

```console
$ bundle install
$ bundle exec jekyll serve --drafts --livereload
```

Then open <http://localhost:4000>. Leave out `--drafts` to see the site the
way GitHub will publish it.

## Publish on GitHub Pages

1. Push this folder to a repo (e.g. `sourceport.net`) on `main`.
2. In the repo, go to **Settings → Pages → Build and deployment**: choose *Deploy from a branch*,
   then `main` and `/ (root)`.
3. The `CNAME` file already says `sourceport.net`. At your DNS provider, add:
   - `A` records for the apex domain: `185.199.108.153`, `185.199.109.153`,
     `185.199.110.153` and `185.199.111.153`
   - `AAAA` records (optional): `2606:50c0:8000::153`, `2606:50c0:8001::153`,
     `2606:50c0:8002::153` and `2606:50c0:8003::153`
   - `CNAME` for `www` → `<your-github-username>.github.io`
4. Once the certificate has been issued, tick **Enforce HTTPS**.
5. Verify the domain under your GitHub account's **Settings → Pages**. That stops
   anyone else's repo from claiming it if your Pages site is ever turned off.

## Writing posts

- **Drafts** go in `_drafts/name.md` (no date in the filename). They show up only with `--drafts`.
- **Publish** by moving the file to `_posts/YYYY-MM-DD-name.md`. Delete `draft: true`
  from its front matter, and remove its "coming soon" entry from `_data/upcoming.yml`.

Front matter:

```yaml
---
title: Bits on a Wire
description: One-sentence summary. Used as the subtitle, on the home page and in link previews.
topic: Networking              # small label above the title and on the home page
series: From the Wire Up       # optional
series_part: 1                 # optional
---
```

### What the Markdown looks like

| You want | Write |
|---|---|
| Footnote (Bigfoot popover) | `text.[^1]` … then `[^1]: The note.` anywhere below |
| Code with a filename bar | a fenced block, then `{: data-file="main.go"}` on the next line |
| Terminal session | ` ```console ` with `$ ` prompts. The copy button copies only the commands. |
| Argument | a numbered list, then `{: .argument}` on the next line. The last item is the conclusion. |
| Note under a premise | `<span class="because">Defended in §2</span>` |
| Callout | `{% include callout.html title="Note" content="…" %}` |
| Warning callout | add `type="warning"` |
| Abbreviation with tooltip | `*[MTU]: Maximum Transmission Unit` on its own line |
| Wide table or figure | `{: .wide}` after the table, or `class="wide"` on a `<figure>` |
| Pull quote | a blockquote, then `{: .pullquote}` |
| Highlight | `<mark>text</mark>` |

`/styleguide/` shows all of these, rendered.

## Layout

```
_config.yml            site settings; the home page intro text is here
_layouts/              default, home, post, page
_includes/             head (fonts, scripts), header, footer, callout
_data/upcoming.yml     "coming soon" list on the home page
_drafts/               unpublished posts
_posts/                published posts
assets/css/site.css    the whole theme; colors and sizes are tokens at the top
assets/js/site.js      code captions, copy buttons, heading links, table scrolling, Bigfoot
```

To make everything bigger or smaller, change the first rule after the tokens in
`site.css`: `html { font-size: clamp(1.25rem, 1.05rem + 0.55vw, 1.5rem) }`
(20px on phones → 24px on desktop).

## Before launch

1. **Self-host the fonts** (Source Serif 4, Source Sans 3, JetBrains Mono; all SIL OFL).
   Put the woff2 files in `assets/fonts/`, write your own `@font-face` rules, and
   remove the jsDelivr links in `_includes/head.html`. That removes the last
   third-party request on pages without footnotes.
2. **jQuery 2.2.4**: Bigfoot 2.1.4 doesn't work with jQuery 3+, so jQuery is pinned
   to 2.2.4 and only loads on pages that have footnotes. Its known XSS advisories
   only matter when untrusted HTML goes through jQuery, which a static blog doesn't
   do. You could still vendor both files into `assets/js/`, or switch to
   [littlefoot](https://github.com/goblindegook/littlefoot), which is Bigfoot without jQuery.
