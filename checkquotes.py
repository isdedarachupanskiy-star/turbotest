s=open('app.js','r',encoding='utf-8').read()
# check for problematic UZ lines where single-quoted string contains apostrophe
import re
for i,line in enumerate(s.split('\n'),1):
    # rough: count single quotes not escaped
    # look for lines in uz block with O'z or yo'q style inside single quotes
    if "O'tish" in line or "yo'q" in line or "to'g'ri" in line or "So'rov" in line or "bo'lishi" in line or "bo'yicha" in line or "ko'rib" in line or "o'tishingiz" in line:
        # check if line uses single quotes around that value
        stripped=line.strip()
        if stripped.startswith("examFailedNote") or stripped.startswith("timeUpNote") or stripped.startswith("searchPlaceholder") or stripped.startswith("ticketsSub") or stripped.startswith("mistakesSub") or stripped.startswith("noErrors:") or stripped.startswith("noErrorsSession") or stripped.startswith("nothingFound") or stripped.startswith("correctLabel") or stripped.startswith("resCorrect") or stripped.startswith("correct:") or stripped.startswith("incorrect:") or stripped.startswith("correctAnswer") or stripped.startswith("noExplanation") or stripped.startswith("timeUpNote") or stripped.startswith("excellentNote") or stripped.startswith("goodNote") or stripped.startswith("badNote") or stripped.startswith("sourceLabel") or stripped.startswith("answerPrefix") or stripped.startswith("heroLead"):
            print(i, 'QUOTE-ISSUE?', line[:90])
