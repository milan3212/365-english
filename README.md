# 365 दिन English

नेपालीबाट English बोल्न सिक्ने नि:शुल्क website: https://milan3212.github.io/365-english/

## पाठ सच्याउने वा थप्ने

1. माथि `content` folder खोल्नुहोस्।
2. फाइल छानेर पेन्सिल (Edit) थिच्नुहोस्।
3. सच्याएर **Commit changes** थिच्नुहोस्।

त्यसपछि website आफैं नयाँ हुन्छ। काम भयो कि भएन **Actions** मा हेर्न सकिन्छ। हरियो भए भयो। रातो भए भित्र कुन line बिग्रियो लेखिएको हुन्छ, र पुरानो website जस्ताको तस्तै चल्छ।

| फाइल | के छ |
|---|---|
| `content/verbs.txt` | 120 क्रिया, 20 पाठ |
| `content/swaps.txt` | हरेक क्रियाका थप २ वाक्य |
| `content/a1.txt`, `b1.txt`, `b2.txt`, `c1.txt` | Day 1–84 |
| `content/more.txt` | Day 85 देखि अगाडिका नयाँ पाठ यहाँ थप्ने |
| `content/stories.txt` | कथा |
| `site.json` | website को ठेगाना र Google को code |

## नयाँ पाठ यसरी लेख्ने

`content/more.txt` को अन्त्यमा यस्तै गरी थप्नुहोस्। `s:` कम्तीमा 4 र `g:` कम्तीमा 4 चाहिन्छ।

```
# At the airport
n: At the airport
r: यहाँ नियम वा मुख्य कुरा नेपालीमा।
x: गलत वाक्य | सही वाक्य
v: luggage=सामान; boarding pass=चढ्ने पास; gate=ढोका; delay=ढिलाइ; aisle=बाटोपट्टिको सिट
s: Where is gate five? | पाँच नम्बर ढोका कहाँ छ?
s: My flight is late. | मेरो flight ढिला छ।
s: I have one bag. | मसँग एउटा झोला छ।
s: Can I have an aisle seat? | मलाई बाटोपट्टिको सिट दिनुहुन्छ?
g: Where ___ the gate?|is|are|am|gate एउटा हो, त्यसैले is।
g: My bags ___ heavy.|are|is|am|bags धेरै हो, त्यसैले are।
g: I ___ one bag.|have|has|am|I सँग have।
g: Can I ___ a window seat?|have|has|having|can पछि सादा क्रिया।
```

`g:` मा क्रम यस्तो हुन्छ: प्रश्न | सही | गलत | गलत | कारण

आफ्नै computer मा हेर्न: `node build.mjs`, अनि `docs/index.html`।
