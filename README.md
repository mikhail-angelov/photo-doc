# Document Photo

[photo.bconf.com](https://photo.bconf.com/) prepares passport, ID and badge photos in the browser. The Russian and English pages offer 35×45 mm, 2×2 inch and 1000×1000 pixel presets. The editor exports PNG without guide lines.

## Development

Use Node 22 and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` for type checking and static output, followed by `npm run preview` to serve the build locally.

The HTML template and the content in `site.ts` produce six pages and `sitemap.xml`. Keep translated paths reciprocal. The preset on each page comes from its `spec` field. The default language is Russian.

## Editing and privacy

MediaPipe loads after a photo is selected. The browser requests the runtime from jsDelivr and model weights from Google Storage. The source image, face landmarks, mask and output stay in the tab. Face Detector provides a fallback when Face Landmarker does not find a face. If detection or segmentation fails, manual cropping and the original background remain available.

Drag to reposition, scroll or pinch to zoom, and hold Shift while dragging to rotate. HEIC decoding depends on browser support. The print presets calculate pixel dimensions at 300 ppi. Set the physical size in the print dialog. The tool does not certify compliance with government rules.

## Deployment

The Pages workflow builds pull requests and publishes pushes to master or main. The custom hostname is configured in GitHub Pages. Cloudflare serves a DNS-only CNAME from photo to mikhail-angelov.github.io. Keep the two search verification files in public. Submit [the sitemap](https://photo.bconf.com/sitemap.xml) to [Google Search Console](https://search.google.com/search-console) and [Yandex Webmaster](https://webmaster.yandex.ru/).

Set the GitHub Actions repository variable `VITE_METRIKA_ID` to the numeric Yandex Metrica counter ID and run the Pages workflow after changing it. The counter only starts on photo.bconf.com with visitor consent. The settings link lets a visitor opt out. Webvisor, link tracking and click maps are disabled. The editor sends no filenames, image content, coordinates or raw errors.

## Measuring progress

Create JavaScript event goals with the exact IDs below. Each event includes the language and format. The landing path is a visit parameter.

| Goal | Meaning | Extra parameters |
| --- | --- | --- |
| photo_selected | File chosen | source (camera or file) |
| editor_ready | Preview rendered, including fallback | duration bucket, background applied |
| png_download | Browser download requested | background, auto_fit |
| photo_error | A step failed | stage (decode, alignment, background or export) |
| format_changed | Preset selected | |
| background_changed | Background control used | action, background for removal |
| crop_adjusted | First manual change per photo or auto-fit toggle | action, auto_fit for toggle |

Compare visits reaching photo_selected, editor_ready and png_download in order. Segment by device, landing page, language, referrer and campaign. Track download requests per visit with a selection, slow previews and errors per stage. A download request cannot prove the user saved the file. Consent and blocking affect totals.

For search performance, compare clicks, impressions, CTR and position by page and query over equivalent periods. Use real queries and drop-off rates to decide which instructions or presets need work.
