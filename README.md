# Fontket

**Türkçeyi doğru yazan fontlar.** A free font browser for Turkish: every font is checked to make sure it really contains ğ, ş, ı, İ, ç, ö and ü.

## Features

- **Verified Turkish support** – a build script downloads a tiny subset of each Google Font and reads its character map to confirm all 12 Turkish letters (`ĞğŞşİıÇçÖöÜü`) exist. Fonts that miss any of them are marked *Türkçe eksik*.
- **Live preview** – type your own text and see it in every font at once. Change size and colours, with ready-made presets such as a YouTube-thumbnail look.
- **Filters** – category, Turkish-only, search by name or designer, sort by popularity, A–Z or newest.
- **Use-case pages** – hand-picked fonts with tips for YouTube thumbnails, logos, games, wedding invitations, social media, presentations and code. Each page has its own URL for search engines.
- **Font pairing** – 24 heading + body pairs with a short note on why they work. Type your own heading and paragraph, filter by mood, switch to a dark background and copy the CSS for both fonts.
- **Favourites** – saved in your browser, no account needed.
- **One-click use** – copy the CSS `<link>` and `font-family`, or open the font on Google Fonts to download.
- **Fast** – fonts load only when they scroll into view.

## Run locally

The page loads `data/fonts.json`, so it needs a local web server (opening `index.html` directly will not work):

```bash
npx serve .
# or
python -m http.server
```

## Update the font list

```bash
node scripts/build-fonts.mjs
```

This fetches the latest Google Fonts catalogue, checks every Latin font for Turkish letters and rewrites `data/fonts.json`. It takes a few minutes.

## Edit the use-case and pairing pages

The use-case font lists, texts and colours live in `scripts/collections.mjs`; the font pairs live in `scripts/pairs.mjs`. After changing them, regenerate the pages in `kullanim/` and `eslestirme/`:

```bash
node scripts/build-pages.mjs
```

Fonts and pairs that are missing or fail the Turkish check are dropped automatically, and the script lists them.

## Deploy

It is a static site with no build step, so it can be hosted for free on **GitHub Pages**: *Settings → Pages → Deploy from a branch → `main` / root*.

## Credits

All fonts come from [Google Fonts](https://fonts.google.com) and are released under open licences (SIL OFL or Apache 2.0), so they are free for personal and commercial use. This project is not affiliated with Google.

---

hseyinmax
