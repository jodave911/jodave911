# The GIF studio

Every GIF on the profile is drawn by code. The characters come from [Keralavatar](https://github.com/jodave911/keralavatar) (`keralavatar.mjs` is a copy of its one source file, MIT).

```bash
node studio/build.mjs            # every scene
node studio/build.mjs hero race  # only these
```

You need Playwright with Chromium, and ffmpeg. To change a joke, edit the text in `scenes.mjs` and build that scene again. Each scene also writes a still PNG, shown to people who have asked their system for less motion.

The lettering is Baloo Chettan 2 (SIL Open Font License, see `fonts/OFL.txt`).
