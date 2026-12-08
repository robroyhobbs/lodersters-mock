# Loadsters website prototype

A working prototype of a redesigned [loadsters.com](https://www.loadsters.com) site, for review with the Loadsters team. It is not the live site.

## What's here

- `index.html`: home page, a short overview that links to each section
- `product.html`: the system, board explorer, specs, aircraft fit, how it works and the hold simulator
- `safety.html`: ramp injury data, EASA 2028 rules and the white papers
- `field-trials.html`: how a field trial works, what a station needs, letter of intent
- `company.html`: story, leadership bios, investors, news and press
- `contact.html`: demo and enquiry form (`?topic=` preselects the topic)
- `assets/css/site.css`, `assets/js/site.js`: styles and interactions (3D demo clips, board explorer, hold simulator, EASA countdown, team bios, demo request form)
- `scripts/localize_assets.py`: build step that downloads Loadsters' images and the IBM Plex Sans font so the published site hosts them itself
- `.github/workflows/pages.yml`: builds and publishes the site to GitHub Pages on every push to `doc` or `main`

## Publishing

One-time setup: in the repository go to **Settings → Pages**, and under **Build and deployment → Source** choose **GitHub Actions**. Every push to `doc` or `main` then publishes the site.

## Privacy

The site is kept out of search engines (`noindex, nofollow` meta tag and a `robots.txt` that disallows all crawlers). It has no analytics or tracking scripts. Fonts and images are self-hosted by the build; the only third-party content is the Loadsters demo video, embedded from Vimeo in do-not-track mode.

## Content sources

Copy, figures, images, video and links come from the current loadsters.com site and its white papers. Figures to confirm with Loadsters before wider sharing: the aircraft fit for 3, 4 and 5 boards shown in the simulator, and the board part descriptions in the explorer.
