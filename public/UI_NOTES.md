InstaAudit UI changes (summary)

What I changed
- Added `public/theme.css` with variables for colors, spacing, and component styles.
- Reworked `public/index.html` markup to be more semantic, accessible, and responsive.
  - Added a status banner, aria-live regions, and better button states.
  - Added CSV export and copy-to-clipboard controls.
- Improved loading state (spinner) and non-blocking error banner.

How to customize
- Colors and spacing: edit `:root` variables in `public/theme.css`.
- Fonts: currently uses system UI stack; to add a web font, include the font link in the `<head>`.
- If you prefer external JS, move the inline script to a dedicated JS file and update the markup.

Testing
1. Run your app server (e.g., `node ./src/index.js`) and open the app in a browser.
2. Click "Start New Scan" and ensure the spinner and status messages appear.
3. If your backend returns `stats` and lists (`notFollowingBack` and `iDontFollowBack`), verify lists, CSV export, and copy-to-clipboard.

Notes
- Accessibility: status messages use `aria-live` and the banner uses `role="status"`.
- The UI is responsive; grid collapses to one column on small screens.
