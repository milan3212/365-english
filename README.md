# 365 दिन English

नेपाली र हिन्दीबाट English बोल्न सिक्ने, र English बाट हिन्दी बोल्न सिक्ने नि:शुल्क website।

- नेपाली: https://milan3212.github.io/365-english/
- हिन्दी: https://milan3212.github.io/365-english/hi/
- Learn Hindi in English: https://milan3212.github.io/365-english/learn-hindi/

सबै एउटै app हो। सुरुमा भाषा छान्ने पाना आउँछ (`app/start.js`), र छानेको course `c/ne-en`, `c/en-hi` वा `c/hi-en` बाट त्यही page मा खुल्छ। माथिको बटनबाट जहिले पनि फेर्न मिल्छ। `/hi/` र `/learn-hindi/` त्यही app का सिधा ढोका हुन्, Google बाट आउनेका लागि।

## पाठ थप्ने वा सच्याउने

सबै पाठ `content/` भित्रका text file मा छन्। file सच्याएर save (commit) गरेपछि website 2 मिनेटजतिमा आफैं फेरिन्छ। कुनै line बिग्रियो भने पुरानो website जस्ताको तस्तै रहन्छ, र Actions tab मा के मिलेन लेखिएर आउँछ।

GitHub मै सच्याउन: माथि `content` folder खोल्ने → file छान्ने → पेन्सिल (Edit) → सच्याउने → **Commit changes**। **Actions** मा हरियो आए भयो, रातो आए भित्र कुन line मिलेन लेखिएको हुन्छ।

| नेपाली | हिन्दी | के छ |
|---|---|---|
| `content/daily.txt` | `content/hi/daily.txt` | दिनचर्या: उठेदेखि सुत्दासम्मका वाक्य र कुराकानी |
| `content/verbs.txt` + `swaps.txt` | `content/hi/verbs.txt` | 240 क्रिया, 40 पाठ |
| `content/a1.txt` … `c1.txt`, `more.txt` | `content/hi/a1.txt` … | grammar, Day 1 देखि |
| `content/machine.txt` | `content/hi/machine.txt` | वाक्य मेसिन |
| `content/stories.txt` | (एउटै) | English कथा |
| | `content/hi/ui.txt` | बटन र पानाका शब्दको हिन्दी |

"Learn Hindi" ले माथिकै हिन्दी र English वाक्य उल्टाएर प्रयोग गर्छ। त्यसका लागि थप चाहिने कुरा `content/en/` मा छन्: `daily.txt` र `verbs.txt` (हरेक पाठको English नाम, ढाँचा, बुझाउने 1-3 वाक्य, 2 अवस्था), `ui.txt` (बटन), `roman.txt` (हिन्दी शब्द English अक्षरमा लेख्दा नियमले नमिल्ने शब्द)।

नयाँ पाठ सधैं file को **अन्त्यमा** थप्ने। बीचमा राखे सिक्नेको प्रगति बिग्रिन्छ। नेपालीमा थपेको दिनचर्या वा क्रियाको हरेक पाठ `content/hi/` र `content/en/` मा पनि उही क्रममा चाहिन्छ; grammar को पाठ `content/hi/` मा मात्र।

### दिनचर्याको एउटा पाठ (`content/daily.txt`)

```
# बिहान उठ्दा
p: What time do you + क्रिया?
e: ढाँचा कहिले र कसरी चलाउने, नेपालीमा 1-2 वाक्य।
get up=उठ्नु | I get up at six. | म छ बजे उठ्छु। | What time do you *get up*? | तपाईं कति बजे उठ्नुहुन्छ? | I get up at five. | म पाँच बजे उठ्छु। | I get up late. | म ढिलो उठ्छु।
   (यस्ता 6 line; पहिलो वाक्यमा = अगाडिको शब्द हुबहु आउनुपर्छ, ढाँचाको वाक्यमा त्यो भाग *तारा* भित्र)
q: अवस्था नेपालीमा|सही वाक्य|गलत वाक्य|गलत वाक्य      (2 वटा; तीनै वाक्य यही पाठका)
d: English | नेपाली      (6 line: पहिलो अरूले भन्ने, दोस्रो सिक्नेले भन्ने, पालैपालो)
```

हिन्दीमा (`content/hi/daily.txt`) त्यही क्रममा अर्थ मात्र:

```
# सुबह उठते समय
e: …
उठना | मैं छह बजे उठता हूँ। | आप कितने बजे उठते हैं? | मैं पाँच बजे उठता हूँ। | मैं देर से उठता हूँ।
q: अवस्था हिन्दीमा
d: हिन्दी अर्थ
```

English पनि फेर्नुपरे `I come from India. == मैं भारत से हूँ।` लेख्ने।

English टिपोट (`content/en/daily.txt`), हिन्दी सिक्नेका लागि:

```
# Waking up
p: Aap kitne baje … hain?
e: ढाँचा English मा बुझाउने, हिन्दी शब्द English अक्षरमा।
q: अवस्था English मा
q: अवस्था English मा
x: talk to him | 3 | हिन्दी वाक्य | English      (चाहिए मात्र: 1-4 मध्ये एउटा वाक्य हिन्दीमा दोहोरियो भने फेर्न)
```

### Grammar को एउटा पाठ

`# नाम`, `n:` English नाम, `r:` नियम, `x: गलत | सही`, `v: word=अर्थ; …` (5), `s: English | नेपाली` (4-5), `g: ___ भएको प्रश्न|सही|गलत|गलत|कारण` (4)।

## कम्प्युटरमा जाँच्ने

`node build.mjs` → नेपाली `docs/`, हिन्दी `docs/hi/`, Learn Hindi `docs/learn-hindi/`, Claude app का file `claude-app/`।

`static/googleda16aead8ef2136d.html` नहटाउने: Google Search मा यो website तपाईंको हो भन्ने प्रमाण त्यही हो।

अब थप्ने पाठको सूची `PLAN.md` मा छ।
