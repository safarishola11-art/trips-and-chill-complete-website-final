# Trips and Chill – static deployment

Plain static site: no build step, no framework, no runtime dependency.
Vercel: import this folder as a project (Framework Preset: "Other", no build command, output directory = root),
or run `vercel --prod` inside this folder.

Pages: index.html (Home), uk.html, schengen.html, services.html  (vercel.json enables /uk, /schengen, /services).
Shared: tokens.css, static.css, static.js, site-config.js, assets/, fonts/.
WhatsApp number and message prefixes are unchanged (site-config.js / static.js).
