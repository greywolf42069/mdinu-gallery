# mdinu.modelnet.one — v1

Static site for **$MDINU — Fine Art Takeovers**: a dark museum vault for the dog, his owner, and a homunculus.

No framework, no build step, no external fonts, scripts, or CDNs. Everything is plain HTML, CSS, and JavaScript, plus the local media in `assets/`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | All page content: header, hero, collections gallery, The Great Work reading mode, The Salon note in About, footer, and the lightbox dialog. |
| `styles.css` | Theme, layout, gold frames, CSS eclipse mark, reading-mode group headers, responsive rules, reduced-motion support. |
| `app.js` | Collection filtering with live count and Great Work reading groups, lightbox (images + video, keyboard, prev/next), copy-mint button. |
| `CNAME` | Custom domain for GitHub Pages (`mdinu.modelnet.one`). |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is, without Jekyll processing. |
| `assets/img/` | Gallery artwork, Moving Pictures posters, The Great Work daily panel WebPs (`assets/img/great-work/`), Glitchcore poster WebPs (`assets/img/glitchcore/`), Lore Panels WebPs (`assets/img/lore/`), and the Dinu portrait (`dinu-official.jpg`). |
| `assets/video/` | H.264 MP4 clips used by the lightbox. |
| `import/great-work.json` | Source metadata for the 59 dated The Great Work panels (Nos. 016–070, 077–079, 083, 085): titles, captions, dates, files, and X source URLs. |
| `import/glitchcore.json` | Source metadata for the 7 chromatic Glitchcore posters (Nos. 071–076, 081; Dec 24–29 2026): cleaned titles, full tweet captions, dates, files, and X source URLs. |

## Collections

Internal `data-collection` slugs stay stable; visible display names live in the chip markup and in `COLLECTION_LABELS` at the top of `app.js`. Keep those two lists in sync.

| Slug | Display name | Pieces |
| --- | --- | --- |
| `fine-art` | Fine Art Takeovers | 5 (Nos. 001–002, 078, 080, 084) |
| `lore-panels` | Lore Panels | 8 (Nos. 003–009, 082) |
| `clips` | Moving Pictures | 4 (Nos. 012–015) |
| `archive` | The Archive | 2 (Nos. 010–011) |
| `great-work` | The Great Work | 59 (Nos. 016–070, 077–079, 083, 085) |
| `glitchcore` | Glitchcore | 7 (Nos. 071–076, 081) |

The hero intro is fixed copy: "A private collection of paintings, moving pictures and recovered fragments from the world of Dinu. All hung under one eclipse." The About note (`.about__note-title`) is titled **The Salon**.

## Local preview

From the project root:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/`. Use a local server rather than opening `index.html` directly so video seeking and the clipboard API behave like production.

## Deploy

Nothing is deployed from this workspace. To publish:

1. Push the contents of this directory (keeping `CNAME`, `.nojekyll`, and `assets/` at the repository root) to the Pages branch of the repository that serves `mdinu.modelnet.one`.
2. In the DNS zone for `modelnet.one`, keep the `mdinu` record pointed at the static host (for GitHub Pages: a `CNAME` record for `mdinu` → `<user-or-org>.github.io`). Do not change DNS until the files are on the host.
3. Enable HTTPS for the custom domain once the certificate is issued.

The site also works on any static host (Netlify, Cloudflare Pages, S3 + CloudFront, nginx): upload the same files and point `mdinu.modelnet.one` at it. `CNAME` and `.nojekyll` are ignored by hosts that don't need them.

## Adding a piece

Pieces live directly in `index.html` inside `<div class="gallery" id="gallery">`. The filter, visible count, and lightbox all read from the markup, so adding a card is the only required change.

1. **Add the media.**
   - Image: put a WebP (or other browser-supported image) in `assets/img/`. The Great Work daily panel WebPs live in `assets/img/great-work/`; Glitchcore poster WebPs live in `assets/img/glitchcore/`; Lore Panel WebPs live in `assets/img/lore/`.
   - Video: put an H.264 `.mp4` in `assets/video/` and a poster image in `assets/img/`. Keep the poster's aspect ratio close to the video's.
2. **Copy an existing `<article class="piece">`** block and paste it after the last one. Update:
   - `id="piece-077"` (next number; used by anchors and the lightbox)
   - `data-number="077"` and the visible `No. 077`
   - `data-collection`: one of `fine-art`, `lore-panels`, `clips`, `archive`, `great-work`, `glitchcore`; use the matching display name in `.piece__collection` (see Collections table)
   - `data-width` / `data-height`: natural pixel dimensions of the **lightbox media** (the image, or the video for clips)
   - `data-media="image"` or `data-media="video"`
   - Visible title (`.piece__trigger`), collection label (`.piece__collection`), `<time>` text and `datetime`, caption (`.piece__caption`), source line (`.piece__source`)
   - The thumbnail/poster `<img>`: `src`, accurate `alt` text, `width`, `height`
   - The `.piece__trigger` link: `href` should point at the image or video file, `data-open-piece` must match the number, and update its `aria-label`
   - Captions keep their line breaks: newlines in `.piece__caption` render via `white-space: pre-line`.
   - For an X source, wrap the source text in an anchor inside `.piece__source` (`target="_blank" rel="noopener noreferrer"`); the lightbox reads that `href` and renders the link automatically.
3. **For a video piece**, also set on the `<article>`:
   - `data-src="assets/video/<name>.mp4"`
   - `data-poster="assets/img/<poster>.webp"`
   - Keep the `.piece__play` badge, and update its duration text and the source line.
4. **New collection only:** add a `<button class="chip" type="button" data-filter="<slug>" aria-pressed="false">Label</button>` to `.chips` and add the slug → label pair to `COLLECTION_LABELS` at the top of `app.js`.
5. **Verify:** serve locally, check that the card renders without clipping, the filter shows the right count, and the lightbox opens with prev/next and (for Moving Pictures) working video controls.

The gallery count and status line update automatically from the number of `.piece` elements. The "Latest" nav link and the hero "Latest piece" button point at `piece-002`; update those (plus the hero figure, `data-open-piece`, and Open Graph copy) when a new piece becomes the latest.

### The Great Work daily panels

`import/great-work.json` holds the 59 chronological daily panels (Nos. 016–070, 077–079, 083, 085), dated Nov 6 2026 to Jan 2 2027. Original JPGs were moved to `import/originals/` (gitignored); the deployed copies in `assets/img/great-work/` are WebP, max width 900px, quality 80. `import/x-media.json` is local import working data and is gitignored — never commit it or `import/originals/`.

When **The Great Work** is selected, `app.js` reveals `#great-work-note` and the 12 `.great-work-act` group headers (`data-great-work-act`) inside `#gallery`. Headers are derived from the panel titles: Nigredo, Albedo, Citrinitas, Rubedo within Acts I–III, with their No. ranges. Cards remain in chronological order, Nos. 016–070, 077–079, 083 and 085. Group headers are not `.piece` elements, so the count (59) and lightbox sequence (arrow keys wrap 016 ↔ 085) still come only from the cards; headers stay hidden in All and every other filter. If you add a panel that starts a new stage run, copy the nearest header element before that first card and update its stage, act, and No. range.

### Glitchcore posters

`import/glitchcore.json` holds the 7 chronological Glitchcore posters (Nos. 071–076, 081), dated Dec 24–29 2026. Titles for Nos. 071–076 use the Chinese line with emoji removed; No. 081 keeps its English title. Captions preserve the full tweet text, including emoji, line breaks, and blank lines. Original JPGs live in `import/originals/glitchcore/` (Nos. 071–076) and `import/originals/` (No. 081), both gitignored; the deployed copies in `assets/img/glitchcore/` are WebP, max width 900px, quality 80. `.beacon-publish.json` and `import/x-media.json` are local state and gitignored — never commit them.

## Behavior notes

- **Lightbox:** native `<dialog>` with `showModal()`, `Esc` to close, `←` / `→` to browse the currently filtered pieces, visible close and prev/next buttons. Arrow keys are left to the video element while its controls are focused so seeking still works.
- **Filtering:** chips set `aria-pressed`; hidden cards use the `hidden` attribute and drop out of the tab order and the lightbox sequence. Great Work group headers and the reading-mode note are displayed only for `data-filter="great-work"` and do not affect visible counts.
- **Mint footer:** the $MDINU mint address and copy button appear only in the footer; there is no buy CTA, price copy, or purchase funnel elsewhere on the page.
- **Clipboard:** the mint copy button uses `navigator.clipboard` on secure contexts and falls back to a temporary textarea.
- **Accessibility:** skip link, descriptive alt text, visible `:focus-visible` rings, semantic landmarks, and `prefers-reduced-motion` handling.
- **No JS:** all pieces remain readable in the HTML; card titles link directly to the media files.
