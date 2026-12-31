# Gaurav Somdatta Kulkarni — Portfolio

Fully responsive, light-theme static portfolio designed for GitHub Pages. No build tools required. The three public Google Sheets are read on load and every two minutes while the page is visible. Keep the header row in Sheet1 unchanged and add new rows beneath it.

## Google Sheets

- Work history: Role, Company, Location, Start, End, Summary, Responsibilities, Technologies
- Projects: Title, Category, Description, Technologies, URL
- Certifications: Title, Issuer, Date, Category, Credential URL

Use semicolons to separate responsibilities and commas to separate technologies. Optional project and credential links should be HTTPS links. For public portfolio sheets, change link permissions to **Anyone with the link — Viewer**, not Editor, so only you can edit. Contact responses must remain **Restricted**.

## Live contact form

The public portfolio embeds the Google Form at https://docs.google.com/forms/d/e/1FAIpQLSfnLH8vCmYAe7qcLpjrZCjgRJqGieqdR1TkGNYBlAOlgvsZ0g/viewform. Responses are written directly into the owner's **private** contact spreadsheet, in the **Form responses 1** tab. The form requires first name, last name, mobile number and message. Mobile is validated (7–15 digits, optional +), email is not collected, and the results summary is disabled.

The form was published and tested successfully using a sample enquiry. Visitors can open the direct form link if their browser blocks embedded content.

## Latest résumé and cover letter

Upload these exact filenames into the designated shared Google Drive folder:

- GauravSomdattaKulkarni_Resume.pdf
- GauravSomdattaKulkarni_CoverLetter.pdf

Review documents for private information and share the intended PDFs only as Viewer. The website currently links to the Drive folder. Automatic individual PDF discovery requires the optional Apps Script document endpoint. The backend source is in apps-script/Code.gs; if deploying it, review and authorize the Google permissions yourself, then add the /exec URL to config.js. The contact form does not depend on that script.

## Verify locally

Run `python3 -m http.server 8080` in this directory and open http://localhost:8080. The static fallback keeps all essential content readable even if Google data is temporarily inaccessible.
