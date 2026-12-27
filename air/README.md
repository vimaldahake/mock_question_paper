# Exam PDF -> Set (AirGurukul format)

## Haath se (computer par)
`air.html` Chrome me kholo -> PDF chuno -> jaanch lo -> "GitHub par save". AI sirf solution ke liye (marzi se).

## Automation (repo: mock_question_paper)
Repo me ye files:
- `air/air.html`, `air/run_air.mjs`, `air/package.json`, `air/pdf_list.json`
- `.github/workflows/pyq-air.yml`
- Secrets: AI_KEYS, GH_PAT (wahi purane)

Kaam: pdf_list.json ke `pdfUrl` se PDF -> text bina AI (diagram image) -> AI se sirf explanation -> images, set JSON, index.json.
pdf_list.json: har category = {categoryName, categoryImage, folder, imageFolder, pattern, pdfs:[{name, pdfUrl}]}.

## pattern (har exam ka alag)
`"pattern": { "questions": 100, "time": 90, "marks": 1, "negative": 0.33, "sections": "G.K:40, Math:30, Reasoning:30" }`
- questions = PDF me kul kitne question; itne poore na milein to set save nahi hota.
- time (minute), marks, negative = yahi set me jate hain. negative sirf number (1/3 ki jagah 0.33).
- sections = sirf tab kaam aata hai jab PDF me "Section 1: ... (Q1-40)" heading na ho. Heading ho to question usi section me jata hai.
- pattern na likho to PDF ke pehle page se liya jata hai.
- pdfUrl khali ho to wo paper chhod diya jata hai.
- IBPS jaise 5 option wale paper: set me optionE aur optionEImage bhi aate hain (baaki exam me nahi).
- IBPS ke puzzle/table box par PDF me aakhri question number nahi likha hota. Box ke baad ke question tab tak jude rehte hain jab tak alag question na aaye: apna data (Statements:, bada shabd jaise CREATION, lamba number, series/cluster) aate hi group khatam; "same / given / above ..." ya box ke naam/shabd wale question jude rehte hain.
- Log me "puzzle/table wale question" line me range dikhti hai. "SHAK" likha ho (group 3 se chhota ya 5 se bada) to PDF se mila lo. Box ke turant baad usi vishay ka alag sawal ho to app chook sakta hai.
categoryImage khali ho to index.json wali image rehti hai. folder me index.json na ho to naya banta hai.
`only` me paper id ya category (jaise SSC_CPO_2020).

- Pehla test: Actions -> "CHSL 2025 automation" -> max_pdfs = 1
- AI key khatam: ruk jata hai, bane hue solution `air/cache/` me; agle din 7 baje wahin se.
- AI ka jawab answer key se alag ho to us question me AI explanation nahi lagti (sirf sahi option); log aur report me Q number.
- Set dobara banana: index.json se set hatao (solution cache se hi lenge; naye chahiye to air/cache/<id>.sol.json delete).
- Naya paper: us category ke "pdfs" me {"name","pdfUrl"} (poore question + answer key wala). Har paper ka naam alag.
