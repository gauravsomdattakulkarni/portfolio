# Gaurav Somdatta Kulkarni — Portfolio

Fully responsive, light-theme static portfolio designed for GitHub Pages. No build tools required. The three public Google Sheets are read on load and every two minutes while the page is visible. Keep the header row in Sheet1 unchanged and add new rows beneath it.

## Google Sheets

- Work history: Role, Company, Location, Start, End, Summary, Responsibilities, Technologies
- Projects: Title, Category, Description, Technologies, URL
- Certifications: Title, Issuer, Date, Category, Credential URL

Use semicolons to separate responsibilities and commas to separate technologies. Optional project and credential links should be HTTPS links. For public portfolio sheets, change link permissions to **Anyone with the link — Viewer**, not Editor, so only you can edit. Contact responses must remain **Restricted**.

## Activate live contact form and automatic PDF links

1. Sign into Google with the owner account. Open the contact responses spreadsheet you created for this site. Change its sharing to Restricted before collecting personal information. Do not publish this sheet to the web.
2. Open Extensions > Apps Script. Replace Code.gs with the contents of apps-script/Code.gs. Create an HTML file named Contact and copy apps-script/Contact.html into it.
3. Save the files, select setup_ in the editor and click Run. Authorize Google Sheets and Drive access for this project. It records the private contact-sheet ID only in Script Properties. If setup_ is not available in the function selector, temporarily rename it setupOwner, run it, then rename it back to setup_ before deployment.
4. Deploy > New deployment > Web app. Execute as Me, Who has access: Anyone. Deploy and copy the URL ending in /exec. Never publish credentials or access tokens.
5. In config.js, set appsScriptUrl to that URL. Commit the change to main in GitHub. The embedded form confirms Google Sheets success; test a submission with fictitious details and verify the row appears.
6. Upload the latest PDFs in the Google Drive folder with these exact case-sensitive filenames:
   - GauravSomdattaKulkarni_Resume.pdf
   - GauravSomdattaKulkarni_CoverLetter.pdf
   Make these two PDFs accessible to Anyone with the link as Viewer (review the documents for private information before sharing). Replace the files using Manage versions or upload a newer PDF with the same filename. The website locates the latest updated matching PDF when loaded. Until configured, buttons open the shared folder.
7. For future Apps Script code edits, deploy a new version of the existing deployment.

The site deliberately does not claim successful contact delivery until the server confirms. The public form includes client/server validation, a honeypot, duplicate prevention and basic per-mobile throttling. Consider stronger spam controls if traffic grows.

## Verify locally

Run `python3 -m http.server 8080` in this directory and open http://localhost:8080. The static fallback keeps all essential content readable even if Google data is temporarily inaccessible.
