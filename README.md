# GradeBook

A lightweight, responsive SGPA, CGPA and mid-marks calculator. It runs entirely in the browser and does not require a server, account, or installation.

## Files

- `index.html` — application structure
- `styles.css` — responsive styling
- `app.js` — calculator logic

## Run it

1. Download and extract the ZIP file.
2. Open `index.html` in Chrome, Firefox, Edge, or another modern browser.
3. The app works offline after the files are extracted. No build step is required.

You can also host the folder on any static web host.

## Calculations

### SGPA
`SGPA = sum(credits × grade points) / sum(credits)`

Enter the grade point for each subject on the scale used by your institution (the interface assumes a 0–10 scale).

### CGPA
Credit-weighted mode:
`CGPA = sum(semester SGPA × semester credits) / sum(semester credits)`

Simple-average mode:
`CGPA = sum(semester SGPAs) / number of semesters`

Use the method specified by your university for official CGPA reporting.

### Mid marks
The calculator uses the 80:20 best-mid weighting discussed for this application.

- Regular subject: `(0.8 × better mid + 0.2 × other mid) / 2 + assignment / 3`, out of 30.
- Integrated subject: `(0.8 × better mid + 0.2 × other mid) / 2`, out of 20.

Mid exam marks are entered out of 40. Regular-subject assignment marks are entered out of 30 and converted to 10.

## Notes

This is a general-purpose calculator based on the formulas configured for this project. Confirm the exact grading and internal-assessment rules with your university before relying on results for official submissions.
