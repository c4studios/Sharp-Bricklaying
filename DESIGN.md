# Sharp Bricklaying redesign: design record

Started 10 Dec 2026 from Luke Sharp's brief of 6 Dec 2026 (in PRODUCT.md). The demo lives in `redesign/` on branch `claude/sharp-bricklaying-redesign-433d74`. The live site is untouched until Luke approves the new look.

## The one thing

Each project is presented the way a brick maker presents a brick in its range book: the laid face of the actual brick (a close crop from Luke's own photo of the wall, such as the Cottage Reds on the Elephant job) beside its name, maker and supplier, then the building it made. The page leads with material: you choose a project by its brick, and every project page opens on the brick's plate before it shows the house.

Luke's references (Studio Margin, Waui, Vaulted, AERIO, BRIXZON) pin the frame around that: an architectural studio's portfolio, with large photography, a light ground, quiet headings and a lot of space.

## Light, colour and type

The work happens outdoors in Perth daylight and builders check it on phones on site, so the page is light.

| Role | Value | Where it comes from |
|---|---|---|
| Ground | `#EDECE8` lime-white | Lightened from the Jerusalem White brick on the Elephant job (sampled `#C1C0C1`, photo `Elephant, Springs/WhatsApp Image 2026-12-05 at 1.16.17 AM.jpeg`) |
| Ink | `#1B4332` Sharp green | The brand green already on the live site and in the logo |
| Project field | `#784E47` Cottage Red | Sampled from `Elephant, Springs/WhatsApp Image 2026-11-17 at 8.19.31 PM (2).jpeg`. Each project page takes its field from its own brick |
| Brick red | photos only | Never a flat colour on the page apart from the project field; it comes from the walls in the photos |

Measured contrast: body text 13.7:1, muted text 6.2:1 on the ground and 5.6:1 on the deeper ground, text on the Cottage Red field 6.1:1 (labels 5.2:1).

Display: Saira Extra Condensed 800 and 900, chosen against the logo's square-shouldered SHARP lettering beside Big Shoulders Display, Anton, Mohave and Antonio. It is kept for names only: the first screen's two words, project names, and brick names. Every section heading is in the text face, sentence case, weight 500, the way an architect's site speaks. Text: Hanken Grotesk. Neither face has been used on another C4 site (checked 10 Dec 2026). Loaded from Google Fonts in the demo; self-host at rollout as the live site does.

## Sections, home page

| Section | The customer's question | Peer that answers it best | What of Sharp's world carries it |
|---|---|---|---|
| First screen | Who is this and is the standard high? | Brunsdon Studio, Perth: one photo, the name, almost nothing else | "Built SHARP." (Luke's own sign-off) either side of his photo of a lone wall at dusk. The photo is laid course by course as the page opens. One button on desktop, two on phones where the header button sits in the menu |
| The range | What have they built, and in what? | Petersen Tegl links each brick to every project laid in it; Szerelmey lists its work by material | A wheel of projects, each with its brick named and a swatch cropped from its own wall. The centred project shows large beside it. Second on the page because Luke wants the projects to be the focal point |
| Statement | Are they different from other bricklayers? | Capozzi Building speaks to architects and builders first | Luke's opening line "Not just another Perth bricklaying team." and his first three paragraphs, with his photo of a bricklayer along a red wall |
| How the work runs | How do they work with an architect or builder? | Brunsdon gives each project a separate set of build photos | Luke's own four stages (drawings, materials, set-out, on site) stepped up like the racked-back end of a wall, each on his own photo |
| What Sharp does | Can they handle my job? | Kept short, per Luke ("less emphasis on selling our services") | A plain list in Luke's words, linking to the full services page, with his "We're recommended…" paragraph beside it |
| Close | How do I start? | Cast Studio and Grangewood: phone and email in plain view | "Discuss your project" (Luke's wording, 6 Dec 2026), phone and email |

Peer evidence is in `research/PEERS.md`.

## Project page (Elephant, Springs)

The project name in the display face, the suburb beside it in the text face. Under it the range book plate: the laid Cottage Reds face on the left, the brick's label on the right in the brick's own colour (name, maker, supplier, where it was laid). Luke's two paragraphs. Then the photos, reds first: the dusk wall and the dusk walls as a pair, the aerial with Luke's paragraph about the three homes, the red-and-white wide shot, then the Jerusalem Whites pair. Pairs share one height so no gap is left beside a photo. Then the next project and the close.

## The one feature from Sharp's own situation

Sharp can source the bricks as well as lay them (Luke: "we can facilitate material selection, procurement and supply"). So the projects are browsed as a range: each entry names the brick, its maker and its supplier where Luke has said them, beside a swatch from the real wall. The peer research found no bricklayer's site that indexes its work by the brick, and no brick maker's site that names who laid the wall.

## Raises the direction took

- From a flat-ground record sleeve: one flat field per project, sampled from that project's own brick, carries the project's facts.
- From a film editor's select rail: hierarchy by how much width a line takes, with the display face kept for names.

## The outside review, 10 Dec 2026

A fresh reviewer with no build history judged the stills against Luke's brief. Changed on its findings: section headings moved from condensed capitals to the text face; the project wheel moved up to second; the hero photo enlarged and the hero cut to one button on desktop; the logo enlarged; the duplicate photo, the repeated sentence and the empty corner of the process row fixed; the phone step indents removed; the selection line on the wheel made a band clear of the letters; the project page reordered as above, with the frame showing a water bottle dropped.

Kept, with the reason:

- The first screen stays type-led with a framed photo. A full-width photo with small type is the average hero, and the course-by-course reveal needs the frame. The photo is now about a third of the width.
- "Not just another Perth bricklaying team." is Luke's own heading from his 6 Dec copy.
- Hanken Grotesk stays. It isn't on the banned list and C4 hasn't used it before.
- The next name peeking at the edge of the phone wheel stays. It shows the list scrolls sideways.
- The footer keeps Gallery, Affiliates, Careers and Site Notes. Those pages stay live, and the top navigation is where the simplifying happens.

## Not decided yet

- Project pages beyond Elephant, Springs. The other wheel entries link to the current gallery until they have pages.
- The brick, maker and supplier for Broome St, Kershaw St, Carnaval, Branksome Gardens and Calypso, and the builder and architect for each job. Only Luke knows these.
- Finished-home photography. Most of Luke's photos are mid-build. Project pages will look their best with photos of the finished homes.
- Luke wrote "white mortex" for the Glass Brick joints. The demo keeps his word until he says whether he means a product or mortar.
