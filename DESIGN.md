# Sharp Bricklaying redesign: design record

Started 10 Dec 2026 from Luke Sharp's brief of 6 Dec 2026 (in PRODUCT.md). The demo lives in `redesign/` on branch `claude/sharp-bricklaying-redesign-433d74`. The live site is untouched until Luke approves the new look.

## Round 2, 10 Dec 2026: why the look changed

Caleb's verdict on round 1: "the hero is okay. experiment with other ideas first tho. this isnt nearly premium enough to match the level of the inspo he showed us".

Round 1 had moved every section heading into the text face in sentence case, on the first reviewer's advice. That pulled the page away from Luke's references. AERIO and BRIXZON set their headings as very large condensed capitals, and their photos run big and close to full width. Round 2 goes back toward them:

- Section headings are Saira Extra Condensed 900 capitals again, set very large ("RECENT PROJECTS", "NOT JUST ANOTHER PERTH BRICKLAYING TEAM.", "DISCUSS YOUR PROJECT").
- Photos are bigger: a full-width band of the crew going over the drawings, a large project photo beside the picker, and a large photo beside the services list.
- Round arrow buttons and thin rules, as in Studio Margin and AERIO.
- A light, even grade on every photo (`saturate(.88) contrast(.97)`) so Luke's phone and drone photos sit together as a set.

## The first screen: three options, picked with `?hero=`

`/redesign/?hero=plan` (the default), `?hero=screen` and `?hero=courses`. Only the chosen one loads its photos. The two not chosen get cut before rollout.

1. **The plan.** One of Sharp's drone photos, taken straight down over a job (from `images/Header Aerial Shots/`, the job isn't named in the caption), was traced by hand into a floor plan (`plan.svg`, 21 wall lines, checked against the photo with an overlay). On load the plan draws itself in Sharp green, line by line. The lines then become the real brick walls cut from the photo, and the rest of the site fades up around them, washed back to the page colour. It shows what Sharp does: the walls go up the way they were drawn. Phones show the main house only, so the walls stay big enough to read.
2. **Hit and miss.** Luke's Kershaw St wall (solid to eye height, then hit and miss) fills the screen. On load a pale wall in the page colour covers it. The gaps open first in a hit and miss pattern sized to a WA brick (a 230 mm brick, a gap of half a brick, 86 mm courses), then the remaining bricks clear course by course. "BUILT SHARP." sits on the page under the photo, sized to fill most of the content width. The title was first set on the photo in cream. It measured about 3:1 on average with 30% of the pixels behind it under 3:1, because the pale mortar joints make the photo too varied, so it moved off the photo.
3. **Courses (round 1).** "Built" and "Sharp." either side of Luke's photo of a lone wall at dusk, laid a course at a time. Kept because Caleb said it was okay.

Every option shows its finished state with reduced motion, and the page shows the finished state after 8 seconds if the script never runs.

## Light, colour and type

The work happens outdoors in Perth daylight and builders check it on phones on site, so the page is light.

| Role | Value | Where it comes from |
|---|---|---|
| Ground | `#EFEBE3` warm site-sand white | Warmed from round 1's lime-white so the washed drone photo in the plan option sits on the page with no visible edge. The plan's site layer is washed to the same colour |
| Ink | `#1B4332` Sharp green | The brand green already on the live site and in the logo |
| Project field | `#784E47` Cottage Red | Sampled from `Elephant, Springs/WhatsApp Image 2026-11-17 at 8.19.31 PM (2).jpeg`. Each project page takes its field from its own brick |
| Brick red | photos only | Never a flat colour on the page apart from the project field |

Measured contrast on `#EFEBE3`: body text 13.7:1, muted text 5.9:1, green 9.3:1, the quiet grey 3.8:1 (used only on the large services list lines). Cream on green 9.3:1. Footer labels 7.0:1. Text on the Cottage Red field 6.1:1, labels 5.3:1.

Display: Saira Extra Condensed 800 and 900, chosen in round 1 against the logo's square-shouldered SHARP lettering. Text: Schibsted Grotesk, which replaced Hanken Grotesk in round 2. Set side by side with Hanken, Host Grotesk and Albert Sans under the condensed headings, Schibsted read the most like an editorial publication, which is Luke's word. No C4 client site uses it (checked 10 Dec 2026 across `Projects/Clients`). Both faces load from Google Fonts in the demo; self-host them at rollout as the live site does.

## Sections, home page

| Section | The customer's question | Peer that answers it best | What of Sharp's world carries it |
|---|---|---|---|
| First screen | Who is this and is the standard high? | Brunsdon Studio, Perth: one picture, the name, almost nothing else | One of the three options above |
| Recent projects | What have they built, and in what? | Petersen Tegl links each brick to every project laid in it; Studio Margin shows one project large beside a list | A picker wheel of seven projects with a large changing number (01 / 07). The centred project shows large beside it with its brick, maker, supplier and a swatch from its own wall. A link to the full gallery under the wheel |
| Statement | Are they different from other bricklayers? | Capozzi Building speaks to architects and builders first | Luke's heading "Not just another Perth bricklaying team." set large, his photo of a bricklayer along a red wall, his first three paragraphs |
| How we work | How do they work with an architect or builder? | AERIO's large photo with one statement under it | Luke's photo of two of the crew going over the drawings, full width. Under it his "We're recommended…" paragraph set large, his lines about supply and conduct on site, and a link to the services page |
| Close | How do I start? | Cast Studio and Grangewood: phone and email in plain view | Luke's line about consideration before the first brick, then "DISCUSS YOUR PROJECT" as one large link with a round arrow, phone and email |

Peer evidence is in `research/PEERS.md`.

## The outside review of round 2, 10 Dec 2026

A fresh reviewer with no build history judged the stills against Luke's references. It found the page reads as a bricklayer and looks professionally made, but not yet premium. Changed on its findings:

- The rotating "Discuss your project" badge on the hit and miss photo was removed. It is the most recognisable borrowed device from AERIO.
- "BUILT SHARP." on the hit and miss screen and "RECENT PROJECTS" were made much larger, close to the full width, so one heading dominates each screen.
- The numbered two by two steps and the services list were cut from the home page. The steps repeated Luke's About paragraph almost word for word, the services list was BRIXZON's pattern, and Luke asked for fewer competing elements and less selling. His lines from both now sit under the crew photo, and the services page carries the full list.
- The project picker no longer fades the outer names nearly to nothing (lowest opacity 0.42, was 0.16).

Kept, with the reason:

- "Not just another Perth bricklaying team." and the closing line about consideration are Luke's own words from his 6 Dec copy.
- Section headings stay in the condensed capitals. The reviewer suggested the text face, which is what round 1 did and Caleb found not premium enough.
- The plan stays as a first screen option because Caleb asked for new hero ideas. The reviewer judged hit and miss the stronger of the two and the plan's last frame its weakest, especially on a phone.

Its biggest finding is the photography. Its fixes, for later: straighten the verticals in each photo, crop out site mess, drop the grey wall with green tiles from the project page, and run the project page's aerial at full width.

## Project page (Elephant, Springs)

Unchanged in structure from round 1, restyled to match: the project name large, the brick's plate (the laid Cottage Reds face beside its label in the brick's own colour), Luke's two paragraphs, the photos in pairs, the next project, the close.

## The one feature from Sharp's own situation

Sharp can source the bricks as well as lay them (Luke: "we can facilitate material selection, procurement and supply"). So the projects are browsed as a range: each entry names the brick, its maker and its supplier where Luke has said them, beside a swatch from the real wall. The plan option on the first screen adds a second: Sharp's own aerial photo turned into a plan.

## Not decided yet

- Which first screen. Caleb picks, then the other two come out.
- Project pages beyond Elephant, Springs. The other wheel entries link to the current gallery until they have pages.
- The brick, maker and supplier for Broome St, Kershaw St, Carnaval, Branksome Gardens and Calypso, and the builder and architect for each job. Only Luke knows these.
- Finished-home photography. Most of Luke's photos are mid-build phone shots. Luke's references use finished, professionally shot homes, and that is the gap code can't close. A C4 Lens shoot of two or three finished homes would close most of it.
- Luke wrote "white mortex" for the Glass Brick joints. The demo keeps his word until he says whether he means a product or mortar.
