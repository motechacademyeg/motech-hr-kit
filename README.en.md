# Mo Tech HR Kit

A free Arabic HR document generator. Pick a document, fill the fields, check the preview, then print or download a Word file. Salaries are written out in Arabic words automatically, and every document comes out on the company letterhead with correct right-to-left layout.

No sign-up, and nothing leaves your device. The whole app is static files, so it works offline.

**[Live demo](https://motechacademyeg.github.io/motech-hr-kit/)** — or download the repo and open `index.html`.

---

## The problem

Every small company needs an offer letter, an experience certificate, a written warning, an equipment handover receipt and a job description. They get rebuilt in Word from an old file each time: a clause goes missing, the salary is written in digits only, or the layout comes out mirrored. And the work starts from zero every single time.

This tool turns that into five minutes: company details are saved once, each document has its own fields, and validation tells you what is missing before you print.

## The five documents

| Document | Contents |
| --- | --- |
| **Offer letter** | Title, department, start date, salary in digits and in words, probation, working hours, notes |
| **Experience certificate** | Period, duties, formal wording suitable for another employer |
| **Written warning** | Incident date, description, action taken, right of reply |
| **Equipment handover** | Table of handed-over items and a commitment to return them |
| **Job description** | Purpose, duties, requirements, reporting line |

## Features

- **Amounts in Arabic words**: `12,000` becomes «اثنا عشر ألف جنيهًا مصريًا», with piastres when needed.
- **Validation before printing**: required fields, real calendar dates, end date after start date, empty lists.
- **Print or PDF** straight from the browser, A4 with 2 cm margins.
- **Word download** (`.doc`) that opens and edits in Word.
- **Company details saved** in your browser, so you type them once.
- **Everything local**: no server, no tracking, no cookies.

## Usage

1. Open `index.html` or the live link.
2. Enter the company details once.
3. Pick a document type and fill the fields marked `*`.
4. Check the preview, then print or download Word.

The **«املأ مثال»** (fill sample) button loads example data so you can see the shape quickly.

## Tests

```bash
node --test
```

14 tests on Node's built-in `node:test`, no dependencies. They cover HTML escaping, date parsing, the Arabic number-to-words conversion (duals, compound thousands, millions, fractions), field and date validation, date ordering, list handling, rendering all five documents, and the Word export.

## Project layout

```
index.html      UI (HTML + CSS, no libraries)
app.js          UI wiring
render.js       Number words, dates, validation, document rendering
templates.js    The five documents (data + text)
render.test.js  Tests
```

## Notes

- The output is ready to use, but it is not a substitute for a lawyer's review of your employment contracts and internal policy.
- Numbers print as Latin digits (1, 2, 3) for the widest compatibility with printing and Word.
- The Word file is delivered as `.doc` (HTML with Word formatting). It opens in Word and Google Docs; for a true `.docx`, print to PDF or re-save from Word.

## License

MIT — use it, change it, ship it, commercially or not, with attribution.

## Contributing

Issues and suggestions are welcome. Run `node --test` before sending a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap

- More documents: clearance form, NDA, performance review.
- Multiple company profiles.
- Import employee data from CSV.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools built for Arabic-speaking developers and content people.

**العربية:** [README.md](README.md)
