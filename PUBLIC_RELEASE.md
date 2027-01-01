# Casa Garden — public-only Netlify release
## Scope
This package adds a standalone static website in `casa-garden-public/`. It does not replace the full-stack CASA-GARDEN-V2 source, database, credentials or dashboard. All plots are marked availability unconfirmed; prices and areas are on request. The source layout and concept artwork still require owner verification before public marketing.

The public-only form does not save information or confirm visits. A valid request prepares a WhatsApp URL and the visitor chooses Open WhatsApp, reviews the text and sends it. No message is automatically sent. No backend, authentication, storage or API endpoint is included in the publish folder.

## Preview locally
From the repository root:
```sh
python3 -m http.server 8001 --bind 127.0.0.1 --directory casa-garden-public
```
Open http://127.0.0.1:8001/#home. Use #plan, #plot/92, #tour, #visit and #privacy.

## Source integration / deployment
1. Check existing Git remotes, status, production branch and Netlify settings. Preserve any existing work.
2. Create a separate release branch (e.g. `preview/casa-garden-public`) from the intended current revision.
3. Extract this ZIP into the repo root. All files are additions apart from the proposed root netlify.toml; if one exists, reconcile it rather than overwrite existing settings. Do not upload `.env`, `data` or any customer records. The existing backend and full-stack frontend remain in the repository.
4. Confirm the Netlify project is the existing CM Developers site. Set publish directory `casa-garden-public` and ensure the base directory is repo root. No build command required: bundled assets are included.
5. Commit only the reviewed release files, push preview branch, and open a pull request against the configured production branch to obtain a Netlify Deploy Preview. Do not merge before owner approval and plot/marketing content verification. A PR preview is not the production URL.
6. Test public home, mobile navigation, the 129 plots, date/time validation, WhatsApp message preparation and 3D viewer. Do not send any real test WhatsApp messages. After approval only, merge and verify the existing production URL. If needed restore the previous successful Netlify deploy.

## Optional rebuild of the public master plan bundle
From `CASA-GARDEN-V2`: `npm ci && node option3/public-release-build.mjs`. The full-stack build remains unchanged. The checked-in static `app.js` and `whatsapp.js` are the public-only runtime source.
