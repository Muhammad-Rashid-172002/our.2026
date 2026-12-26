# Our 2026 — A Year of Us ❤️

A cinematic, real-3D love story website for a New Year 2027 surprise.
Built with Next.js (App Router) · React · TypeScript · Tailwind CSS · Three.js · React Three Fiber · drei · postprocessing · GSAP · Framer Motion · Lenis · Lucide.

---

## 1. Run it

Requirements: **Node.js 20+**.

```bash
npm install
npm run dev        # open http://localhost:3000
```

Production:

```bash
npm run build
npm start          # http://localhost:3000
```

> It's a private surprise: `robots` is set to `noindex`, and everything sits behind a login.
> Because the login is checked on the server, host it somewhere that runs Next.js (e.g. Vercel, or `npm start` on any Node server) — not as plain static files.

---

## 🔐 Login

The site opens on a romantic login page. Every page, photo and song is locked until she logs in.

- **Username:** `rashid`  (not case-sensitive)
- **Password:** `sabawoon`

Change them in **`src/content/login.ts`** (also change `secret` there to any random text before going online).
The login page texts (title, hint after 2 wrong tries, error message) are in `loveStory.ts → login`.
She stays logged in for 30 days on that device (`days` in `login.ts`).

## 🎙️ The letter reads itself aloud

When she opens the envelope, the letter is read aloud while the current paragraph glows, and the music softly lowers.

- **Best option — your own voice:** record yourself reading the letter (phone voice memo), convert to mp3, put it in `public/audio/` (e.g. `letter-voice.mp3`) and set `letter.voice.src: "/audio/letter-voice.mp3"` in `loveStory.ts`.
- **If left empty:** the device's own most natural voice is used (Siri voices on iPhone/Mac, Google voices on Android, "Natural" neural voices in Microsoft Edge). Quality depends on her device.
- Turn auto-reading off with `letter.voice.autoplay: false` (a "Listen to this letter" button stays available).

---

## 2. Personalize everything in ONE file

👉 **`src/content/loveStory.ts`**

Every text on the site lives there. Anything written like `[Your Name]` or `[Write the full memory here.]` is a placeholder.

| What | Where in `loveStory.ts` |
|---|---|
| Your names | `names.me`, `names.wife` |
| Browser tab title / subtitle | `site` |
| Intro text + button | `intro` |
| Hero heading / text | `hero` |
| Timeline memories | `timeline.memories` (add or remove entries freely) |
| Gallery photos, captions, dates, categories | `gallery.photos`, `gallery.categories` |
| Rose garden message + hidden messages | `roseGarden` |
| "Little Things I Love About You" cards | `reasons.items` |
| The love letter | `letter.body` (blank line = new paragraph), `letter.signature` |
| Future promises | `future.promises` |
| Finale heading, message, final photo | `finale` |
| Music file + volume | `music` |

Save the file and the site updates instantly while `npm run dev` is running.

---

## 3. Add your real photos

Put photos in these folders:

```
public/images/
  memories/   → timeline photos     (us-01.jpg … us-06.jpg)
  gallery/    → memory wall photos  (us-01.jpg … us-12.jpg)
  couple/     → final photo         (rashid-sabawoon.jpg)
  hero/       → spare hero image
```

**Easiest way:** replace the placeholder files with your photos using the **same file names**.

**Or** use your own file names and update the `src` in `loveStory.ts`, e.g.

```ts
photo: { src: "/images/memories/our-first-trip.jpg", alt: "Us at the beach", width: 1200, height: 1500 }
```

- `width` / `height` only need the rough proportion (portrait ≈ 1200×1500, landscape ≈ 1500×1000, square 1200×1200). The real photo's shape is always preserved — faces are never stretched or cropped in the viewer.
- JPG/PNG/WebP all work. Next.js automatically resizes and serves optimized AVIF/WebP.
- Tip: keep photos under ~3 MB each (phone photos are fine).
- If an old photo still shows after replacing a file with the same name, stop the server and delete the `.next` folder (Next.js caches optimized images).
- The same photos also appear in the 3D world (floating frames in the timeline corridor and the curved memory wall).

### Add a new memory
Copy one block inside `timeline.memories`, give it a new `id`, date, title, caption, story and photo.

### Add a new gallery photo
Copy one line inside `gallery.photos`, give it a new `id`, and set its `category` to one of `gallery.categories` (or add a new category there).

---

## 4. Music

`public/audio/our-song.mp3` is an **original instrumental piano piece generated for this project** (royalty-free, `scripts/generate_audio.py`).
To use your own song: put the mp3 in `public/audio/` and set `music.src` in `loveStory.ts`. Only use music you have the right to use.

Browsers block autoplay, so music starts when she clicks **"Enter Our Story ❤️"**; a music button (bottom-right) lets her pause / change volume. The site works fully without sound.

Sound effects: `envelope-open.mp3` and `chime.mp3` (only play if music is on).

---

## 5. Customize the finale

In `loveStory.ts → finale`: `question`, `button`, `heading`, `message`, `photo`, `replay`.
Fireworks colors: `PALETTE` in `src/components/three/Fireworks.tsx`.

---

## 6. How it's built

```
src/
  app/                    layout, page, global styles, favicon
  content/loveStory.ts    ✏️ ALL personal content
  lib/                    shared state, audio engine, device-quality detection
  components/
    Experience.tsx        assembles everything, WebGL fallback
    sections/             Intro, Hero, Timeline, Gallery, RoseGarden, Reasons, LoveLetter, Future, Finale
    three/                the 3D world
      World.tsx           one persistent WebGL canvas behind the whole page
      zones.ts            camera "shots" per section (edit to re-frame scenes)
      CameraRig.tsx       scroll-driven cinematic camera
      geometry.ts         procedural rose, petals, heart, canvas textures
      RoseGarden3D.tsx    instanced rose garden + hero bouquet
      Atmosphere.tsx      floating petals + golden dust (custom shaders)
      Sculptures.tsx      glass heart, memory frames, candles, dream sky
      Fireworks.tsx       GPU fireworks (incl. heart-shaped bursts)
      Envelope3D.tsx      3D envelope / letter scene
    ui/                   music control, smooth scroll, progress bar
scripts/                  regenerate placeholder photos and music
```

**One continuous journey:** the whole page sits over a single 3D world. Each section has a camera shot (`zones.ts`); scrolling glides the camera from the rose garden → memory corridor → memory wall → bouquet → among the petals → candlelit table → golden sky → night-sky finale.

**Performance & accessibility**
- 3D is code-split and loaded only in the browser; the letter scene mounts only near the viewport and unmounts when far away.
- Automatic quality tiers (high / mid / low) by device; `PerformanceMonitor` lowers quality if FPS drops; post-processing (bloom, vignette) is off on low-end phones.
- Instanced meshes for roses/petals; particles and fireworks are computed on the GPU.
- All geometries, materials and textures are disposed on unmount.
- `prefers-reduced-motion`: no smooth scroll, no camera drift, fewer particles, instant text reveals.
- No WebGL? A painted backdrop and a flat envelope are used instead — every section still works.
- No external network requests at runtime (fonts are bundled, lighting/environment is generated locally).

---

## 7. Notes & limitations

- **Roses are procedural** (generated in code from curved, cupped petals with physically-based sheen). They look like real roses in motion and lighting, but they are not photo-scanned models. If you get a licensed high-quality rose `.glb`, put it in `public/models/` and it can replace `createRoseHeadGeometry` via drei's `useGLTF`.
- The envelope is a layered 3D build (paper, pockets, hinged flap, wax seal), not a sculpted model.
- On older phones, quality automatically drops to keep things smooth; very old devices get the non-3D fallback.
- Re-generate placeholders/music: `python3 scripts/generate_placeholders.py` / `python3 scripts/generate_audio.py` (needs Pillow, numpy, ffmpeg). This will **overwrite** files with those names — don't run it after adding your real photos with the same names.
