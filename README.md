# Vulnerability Education Patch Priority (VEPP)
**Link to deployed site (and in ELMS comments):** https://vepp-deploy.vercel.app/

## Description
VEPP uses CISA's Known Exploited Vulnerability API catalog to help IT staff at schools to decide which vulnerabilities are applicable to their systems, and which to fix first. The IT staff would indicate their vendor and product to add to the watchlist. Then, the Priority List would show which vulnerabilities to fix first. Once they fix them, they mark them as fixed, and their progress is updated. VEPP has three pages, one is Home which has an overview on how to use VEPP, a Priority List page which is where the main features lay, and an About page for additional information.

## Target Browsers
The target browsers are primarily those on a computer, with operating systems such as Windows and macOS. The tested browsers have worked with VEPP, which were Google Chrome and Microsoft Edge. iOS and Android broswers were not tested nor targeted. 

# Developer Manual

## Technical Overview
VEPP is deployed on Vercel, with its backend in `index.js`, which is connected to Supabase and the CISA KEV API, and its front-end in HTML, CSS, and JavaScript stored in `public/`. VEPP is an app using Node.js and Express.

## How to Set Up VEPP App
1. Be sure that you have [Node.js] and Git
2. Clone this repo:
   ```
   git clone https://github.com/karlcap8/vepp.git
   cd vepp
   ```
3. Install these dependencies:
   ```
   npm install
   ```
   Dependencies: @supabase/supabase-js, body-parser, dotenv, express, nodemon.
4. Create a project at supabase.com
5. Create two tables
   ```
   a. public.watchlist
       i. watch_item
   b. public.fixed_items
       i. cve_id
6. Create a `.env` in the root:
   ```
   SUPABASE_URL=____
   SUPABASE_KEY=____
   ```
## Running and Deploying
a. Run locally
   ```
   npm start
   ```
   Then open http://localhost:3000

b. Deploy on Vercel
  1. Push repo to public GitHub repo
  2. Import repo and add environment variables
  3. Deploy

## Manual Testing
1. Open `/kev` and `/watchlist` to ensure a proper JSON return
2. In the Priority List, add a vendor and see the data update; ensure that it is there after refresh and that the values are correct
3. Click **Mark as Fixed** in the Priority List and see the "Fixed so far" card update correctly, and see the table update
4. View the Vendor Chart
5. Test Navigation by turning on Listening and navigating to a page verbally

## API Endpoints
| Method | Route | What it does |
| --- | --- | --- |
| GET | `/` | Serves Home page |
| GET | `/kev` | Fetches CISA KEV feed, trims, scores, sorts by priority and date added, and returns `{ count, dateReleased, vendorCounts, vulnerabilities }` |
| GET | `/watchlist` | Reads watchlist items from Supabase |
| POST | `/watchlist` | Adds items to Supabase. Body: `{ "watchItem": "Microsoft" }` |
| GET | `/fixed` | Reads all fixed CVE ids from Supabase |
| POST | `/fixed` | Marks an item fixed in Supabase. Body: `{ "cveId": "CVE-XXXX-XXXXX" }` |

## Future Development and Fixes
- One bug is that there is currently no way to remove a vendor from the watchlist within the web app itself; it can only be removed in Supabase directly in the table.
- Another bug is that the web app is shared with anyone and everyone
- Another bug is that there is no real security in this app yet
- So, a development in the future would be having separate accounts
- Another development would be adding more quality-of-life improvements, such as removing the vendor within the VEPP app, and having filters and pagination rather than a limited top 5 visible list.
- More voice commands could be added
- Automated tests can be added
