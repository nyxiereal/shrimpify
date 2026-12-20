# Shrimpify!

Turn a photo into a shrimp. Click **SHRIMPIFY!** again to make the problem worse.

Open, paste or drop an image. Drag to center the face, then scroll or use **Edit** to zoom. **Save Image** downloads an 800 × 660 transparent PNG. The photo stays in your browser.

## Run locally

Install [Bun](https://bun.sh), then run these commands.

```sh
bun install --frozen-lockfile
bun run dev
```

Run `bun run build` to create the production site in `dist/`. Use `bun run preview` to serve that build locally.

## Artwork

The logo and desktop icons are prebuilt. The optional scripts in `art/` use Pillow, NumPy and a local copy of Arial Black.

The [beach](https://www.anwb.nl/vakantie/malediven/bezienswaardigheden), [cat](https://memi.klev.club/11659-s-kotikami-na-avu.html), [shrimp](https://pikbest.com/png-images/orange-cooked-shrimp-with-curved-body-and-seafood-culinary-presentation_11841062.html) and [assistant](https://id.pikbest.com/png-images/shrimp-png-isolated-on-transparent-background-high-resolution_10991404.html) come from third parties. See **Help > Image credits** in the app.
