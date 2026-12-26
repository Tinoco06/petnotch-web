# petnotch-web

The website of [PetNotch](https://github.com/Tinoco06/PetNotch): **[petnotch.site](https://petnotch.site)**. Still being reviewed.

It has two pages, one for each app: `/` for the Mac, with a notch that works, and `/windows/`, with a floating island that works too. Whoever comes from Windows lands on theirs. Both are also in Spanish, at `/es/` and `/es/windows/`, and the texts of each language live in `src/texts`.

```bash
npm install --ignore-scripts
npm run dev                # http://localhost:4321/?mac, /windows/ and the same under /es/
npm run check && npm test  # types, and the rules that can be checked alone
npm run build              # static files in dist/
npm run pets               # copies the pet art from the app's repository, ../project_island by default
npm run shots -- <folder>  # brings new pictures of the Windows panel
npm run share              # draws the pictures for shared links, and the icons
```

Made with [Astro](https://astro.build) and [GSAP](https://gsap.com). No trackers, no cookies, and nothing is asked to other sites.

On Vercel it needs no settings: import the repository and it is ready. Every push to `main` publishes it, and every other branch gets a link of its own to look at it first.

Working on the Windows page? Start with [docs/WINDOWS.md](docs/WINDOWS.md).

[MIT](LICENSE). The pet art is original: Nori and Tango were drawn by Angelfmoncada, who also makes the Windows version and the pictures of its panel.
