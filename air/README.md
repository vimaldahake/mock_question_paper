# SSC CHSL 2025 (AirGurukul format)

## Haath se (computer par)
`air.html` Chrome me kholo -> PDF chuno -> jaanch lo -> "GitHub par save". AI sirf solution ke liye (marzi se).

## Automation (repo: mock_question_paper)
Repo me ye files:
- `air/air.html`, `air/run_air.mjs`, `air/package.json`, `air/pdf_list.json`
- `.github/workflows/pyq-air.yml`
- Secrets: AI_KEYS, GH_PAT (wahi purane)

Kaam: pdf_list.json ke `pdfUrl` se PDF -> text bina AI (diagram image) -> AI se sirf explanation -> images, set JSON, index.json.
pdf_list.json: har category = {categoryName, categoryImage, folder, imageFolder, pdfs:[{name, pdfUrl}]}.
categoryImage khali ho to index.json wali image rehti hai. folder me index.json na ho to naya banta hai.
`only` me paper id ya category (jaise SSC_CPO_2020).

- Pehla test: Actions -> "CHSL 2025 automation" -> max_pdfs = 1
- AI key khatam: ruk jata hai, bane hue solution `air/cache/` me; agle din 7 baje wahin se.
- AI ka jawab answer key se alag ho to us question me AI explanation nahi lagti (sirf sahi option); log aur report me Q number.
- Set dobara banana: index.json se set hatao (solution cache se hi lenge; naye chahiye to air/cache/<id>.sol.json delete).
- Naya paper: us category ke "pdfs" me {"name","pdfUrl"} (poore question + answer key wala). Har paper ka naam alag.
