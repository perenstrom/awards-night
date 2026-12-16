# Fonts

Loaded with `next/font/local` in `app/layout.tsx`. All are licensed under the SIL Open Font License; each font's license is in its `*-OFL.txt` file.

| File | Source in [google/fonts](https://github.com/google/fonts/tree/214da10a99e5a6d390cb7465c4bd217f4d3f41ce/ofl) | Changes |
| --- | --- | --- |
| `Inter.woff2` | `inter/Inter[opsz,wght].ttf` | Optical size fixed at 14, weights limited to 300–700 |
| `NomineeSerif-Italic.woff2` | `charissil/CharisSIL-Italic.ttf` | Renamed |
| `BebasNeue-Regular.woff2` | `bebasneue/BebasNeue-Regular.ttf` | None |
| `CormorantGaramond-Italic.woff2` | `cormorantgaramond/CormorantGaramond-Italic[wght].ttf` | Weight fixed at 400 |

All files are also subsetted to the characters in Google Fonts' `latin` and `latin-ext` subsets and converted to WOFF2, using [fonttools](https://github.com/fonttools/fonttools).

Nominee Serif is Charis SIL. Its license reserves the names "Charis" and "SIL", so a modified copy can't use them.
