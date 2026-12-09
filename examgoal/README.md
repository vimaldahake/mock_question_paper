# SSC CHSL 2023-2024 (ExamGOAL PDF) -> Hindi + English set

Purana "CHSL Automation" folder jaisa tha waisa hi hai. Ye naya alag hai (repo me `examgoal/` folder), dono saath chal sakte hain.

## Haath se (computer par)
`examgoal/air.html` Chrome me kholo -> PDF chuno -> translate apne aap hoga -> jaanch lo -> "GitHub par save". Internet chahiye.

## Automation (repo: mock_question_paper)
1. Repo me daalo: `examgoal/` poora folder. `workflow_file/chsl-examgoal-2324.yml` ko repo me `.github/workflows/chsl-examgoal-2324.yml` par daalo (ye jagah main khud nahi likh sakta tha)
2. PDF repo me `CHSL/2023/` aur `CHSL/2024/` me daalo (file ke naam mat badlo); `pdf_list.json` unhi ke link se download karta hai. Poori 76 ki list: `pdf_list_all76.json`
3. Secrets wahi purane: GH_PAT, AI_KEYS (AI: solution, khali answer, aur Google fail ho to translate)
4. `pdf_list.json` me dono category ki `categoryImage` ka link bharo (khali rahi to 2025 wali photo lagegi)
5. Pehla test: Actions -> "CHSL ExamGOAL 2324" -> only = 2024-07-10-S1, dry_run = 1. Artifact "examgoal-output" me JSON dekho.

## Kya kaise banta hai
- English section: sirf English. Baaki: question = English, neeche Hindi. Option = "English / हिंदी".
- Watermark, logo, QR code, footer nahi aate. Diagram ke andar wala "ExamGOAL.COM" bhi saaf hota hai.
- Table: sirf table ki image (use English me dobara nahi likhte); question ka text dono bhasha me.
- Jo formula text me sahi nahi ban sakta (bhinn ke andar bhinn jaisa), wo question image rehta hai — sirf Hindi. Card par "AI text" se text banwa sakte ho.

## Answer key
- Jahan PDF ki key me jawab ki jagah "Scan" likha hai, wahan AI khud hal karke jawab bharta hai (jab tak 2 baar ek hi jawab na aaye).
  AI galat bhi ho sakta hai: log aur report me "AI ne bhare answer" dekh kar jaanch lo. Iske liye AI key zaroori hai.
- Apna jawab lagana ho to `answers.json` me likho: `{"2024-07-11-S2": {"9": "C", "74": "B"}}` — ye AI se upar chalta hai
  (set save hone se pehle likhna hai).
- Key me do jawab ("1, 4") ho to pehla liya jata hai; report me likha aata hai — jaanch lo.

## Translate fail ho to
- Google ke 3 raaste baari-baari try hote hain, phir AI (agar key hai), phir ruk kar dobara.
- Phir bhi na ho to set save nahi hota; jitna translate hua wo yaad rehta hai, agle run me baaki hi hota hai.

## Dobara banana
index.json se set hatao. Naya translation chahiye to repo ki `examgoal/cache/<id>.tr.json` delete karo (solution: `.sol.json`, AI ka answer: `.ans.json`).
