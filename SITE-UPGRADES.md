# Sharp Bricklaying site upgrades

Started 3 Dec 2026 on branch `claude/site-upgrades-0162ef`. Nothing here is live.
The brief is Caleb's, from the Social posts chat on 3 Dec 2026: "i think we need to
get a fable agent starting to play around with site upgrades to get it to a higher
standard and feel". The measure he gave is Luke's own Instagram: "it's pretty high
production, so this has to match that".

This file is repo-only and is listed in `.vercelignore`. The plan also lives in the
brain as `commitments` rows for `client-sharp`, and the brain wins if they differ.

## What was looked at

- The home page from this branch on a local read-only server, at 375, 768, 1280,
  1920 and 2560 wide, plus the loader frame by frame.
- First screens and first-load weight of the gallery, services, contact and one
  article page at 390 and 1280.
- Every file in `images/hero/`, and Luke's folders the site does not use yet:
  `Header Aerial Shots`, `First course to final finish`, `Socials, Springs`,
  `Before and after`.
- One frame from each of the 25 videos in the repo, with each file's size.
- Not looked at: Luke's Instagram itself. The description in the brief was used
  (close shots of the craft, deep red brick against hard blue sky in strong sun,
  the crew square to camera, a drone reel with a title over it, cream and green
  cards with his logo).

## What already holds

- The loader. A brick wall builds course by course and lifts to show the site. It
  is Luke's and it stays.
- The words. Every page is Luke's own copy and reads like him.
- The inner pages share one look: a solid green panel with a white Barlow Condensed
  headline, then sand. Gallery tabs, the photo viewer and the enquiry hand-off from
  a service card all work.
- Luke's photos. Saturated red brick, hard blue sky, strong sun. They are the best
  thing the business has and there are far more of them than the site shows.

## What falls below Luke's own level, most noticeable first

1. **The home page's first screen hides his photos.** A green and black wash covers
   the whole picture (35% black at the top, 95% green at the bottom), so the Carnaval
   wall he asked to open the site with reads as teal and grey. An 85-word paragraph
   sits on top of the photo, which is why the wash is that heavy. On a phone the
   paragraph pushes the second button off the first screen.
2. **The slideshow ignores the shape of the screen.** 12 of the 16 photos are tall
   and 4 are wide. On a desktop a tall aerial is stretched to the full width, so only
   a band through its middle shows (42% of its height at 1920 wide, and the 1152 px
   wide files are enlarged 2.2 times at 2560). On a phone the wide photos show about
   a quarter of their width, and the opening photo is a blur of block shapes.
3. **The first load is heavy.** Home page: 9.73 MB received before any scrolling at
   phone size, because all 16 slides load at once (measured locally, matches brain
   fault 282). Gallery: 45.4 MB received before any scrolling at phone size, 38.8 MB
   of it photos (73 of 322 are not lazy) and 6.0 MB the start of six videos (measured
   locally on 3 Dec, not yet measured on the live site).
4. **Below the first screen the home page is mostly words.** Three photos in about
   6,200 px of page at 1280 wide, and about 9,200 px on a phone. The two service cards
   are a line icon and a paragraph each. His work does not appear between the first
   screen and the three featured jobs.
5. **The gallery page opens without a photo.** At 1280 the first screen of the page
   about his work is a green panel of text. The photos start at the fold.
6. **The video in the folder is too small to carry a full-width slot.** All 25 clips
   are WhatsApp copies. The largest are 1024x576 (wide) and 464x832 (tall). They hold
   up in phone-sized slots and in the gallery's viewer. A full-width video on a
   desktop needs the original files from Luke.
7. **The logo in the menu is dark green on a dark photo** on the home page and is
   hard to see until the page scrolls.
8. **Type and spacing.** The home headline stops growing at 104 px, so at 1920 and
   2560 it is a small block in the corner. Every section opens with the same small
   spaced-out capital label. Body copy runs long in places.
9. **Motion.** After the loader nothing on the first screen moves except a crossfade.
   Every section fades in the same way. The parallax script moves a layer that is
   hidden behind the slides, so it does nothing. The loader's logo, tagline and
   percentage sit on blurred glass panels, which is a look every template has.
10. **Article focus ring (brain fault 196).** The light ring on the green panel and
    the charcoal footer is in `css/articles.css` on main and in the live file
    (checked with curl on 3 Dec). It was not checked with a keyboard on the live page.

11. **With JavaScript off, the loader never lifts.** The page stays on the wall at
    0%. Seen on this branch on 3 Dec; the loader code is the same as main's, so the
    live site should behave the same (not checked on live). Few visitors browse
    this way, so it ranks last.

Not tested: sending the enquiry form (this work never posts to it), the site on a
real phone, a screen reader.

## The plan, in order

1. **Home first screen** (built on this branch, see below). Waiting on Caleb's yes.
2. **Gallery weight.** Lazy-load every photo outside the open tab, stop the six
   videos downloading until pressed (the facade pattern Alice St already uses),
   phone-sized copies of the photos. Target under 3 MB before scrolling.
3. **Home page below the first screen.** Put his photos into the service cards and
   "What We Can Provide", in his own copy, with the first-screen look carried down.
4. **Gallery first screen.** Open the page with work in view.
5. **Menu logo** readable over photos on every page that has the see-through menu.
6. **Loader polish.** Drop the glass panels, keep the wall and the count. A version
   with the wall in his own brick red is a change to his look, so it goes to Caleb
   as stills first.
7. **Type, spacing and section motion** across the six main pages.
8. **Original video from Luke**, then a video slot on the home page.

Nothing after step 1 starts until Caleb has said yes to the first slice.

## Slice 1: the home page's first screen

What changed, and why:

- **The photo is shown as Luke shot it.** The wash is gone. Nothing sits over the
  picture except the menu.
- **The headline moved off the photo onto a solid green base** across the bottom of
  the screen, the same green panel and white headline the inner pages open with. The
  words can be read at any size and no photo has to be darkened for them. Both
  buttons are on the first screen at every width.
- **Luke's paragraph is word for word the same** and now sits directly under the
  first screen on the same green, in two columns on a wide screen.
- **The slideshow fits the screen.** On a wide screen the wide photos fill it and the
  tall photos stand three across (two across on squarer windows). On a tall phone a
  tall photo fills the picture area and two wide photos stack. The Carnaval wall
  still opens the site, always on its own, and the order is still Luke's, with
  photos of the same shape grouped in the order he gave them.
- **The headline is one line on a desktop, two on a tablet, three on a phone.**
- **Only the photos on screen load.** The next set is fetched while the current one
  shows. Each photo has smaller WebP copies in `images/hero/w/`.
- **The first screen arrives in order after the wall lifts:** the photo settles, then
  the headline, then the buttons. With reduced motion set, nothing moves and the
  slideshow holds on the first photo, as before.
- **A pause button** sits in the corner of the picture, because photos that change
  by themselves need one (WCAG 2.2.2).

The headline's words, the buttons, their links and the menu are unchanged. The word
"Navigate" in the footer and its markup are untouched.

Measured on 3 Dec 2026, on this branch served locally (nothing here is live):

- First load of the home page before any scrolling, phone size (390x844, 3x screen):
  1.33 MB, down from 9.73 MB. At 1280x800: 1.34 MB. At 1920x1080: 2.02 MB. After the
  slideshow has run for 100 seconds on the phone: 4.49 MB in total.
- One hero photo is fetched with the page in Chromium, Firefox and WebKit. The other
  15 wait their turn.
- Both buttons sit inside the first screen at 375x667, 375x812, 768x1024, 1280x800,
  1366x650, 1920x1080 and 2560x1440, with no sideways scroll.
- Contrast on the green base: headline 10.1 to 1, paragraph 8.7, place line 7.4,
  focus ring 9.3.
- Keyboard: skip link, menu, pause button, then the two buttons, each with a visible
  ring. Enter on the pause button stops the photos.
- `npm test` passes.
- A separate reviewer with no part in the build went through the commit. Five of its
  findings were real and are fixed and re-tested: one photo failing to load stopped
  the slideshow for good; the outgoing photo jumped in size at each change; the
  focus ring vanished on the Affiliates dropdown on every page; pausing did not
  hold a photo that was already moving; the first screen was 1.4 px too wide at 320.
  Left as they are: a regroup after resizing the window can show a panel a moment
  before its photo arrives, and a page opened in a background tab can change photo
  before the wall lifts (the old slideshow did the same).

Not checked: a real phone, a screen reader, the live site (this is not on it), and
how the first screen feels in motion at full speed on a slow connection.

Caleb's answer on 3 Dec 2026, word for word: "Yes, keep going".

## Slice 3: the home page below the first screen (build plan)

The first screen set the rule for this site: a photo is shown as Luke shot it, and
the words sit on a solid surface beside or under it. This slice carries that rule
down the home page. No copy changes. Every photo is Luke's, already published in
the gallery. Nothing is sticky and nothing follows the scroll.

### The photos (chosen by looking at them, 3 Dec 2026)

| Slot | File | Why this one | Alt text |
|---|---|---|---|
| Residential New Builds | `images/Tribute St, Shelley/WhatsApp Image 2026-05-07 at 10.36.11 PM (3).jpeg` (2048x1152) | The gallery calls Tribute St a custom home. The drone shot shows the whole floor plan in red brick. | Aerial view of brick walls going up on a custom home at Tribute St, Shelley |
| Renovations & Extensions | `images/Cyandi Extension/WhatsApp Image 2026-07-16 at 9.04.01 PM (2).jpeg` (2048x1152) | The gallery names this job an extension. The crew is on the scaffold under a hard blue sky, a Sharp shirt in the foreground. | The Sharp Bricklaying crew laying red brick on the Cyandi Court extension in Thornlie |
| What We Can Provide | `images/Broome St/WhatsApp Image 2026-05-11 at 9.43.06 PM.jpeg` (1536x2048) | His paragraph talks about curved work and architectural features. This is the round window, seen through the brick. | Circular window opening formed in brickwork at Broome St, Cottesloe |
| Our Name, Our Story (second photo) | `images/Cyandi Extension/WhatsApp Image 2026-07-15 at 11.17.27 PM (1).jpeg` (2048x1152) | His story talks about the team. Two of the crew in Sharp shirts, on site. | Two of the Sharp Bricklaying crew on site at the Cyandi Court extension in Thornlie |

Copies go in `images/home/` (a new folder, served, not a registered gallery folder):
a JPEG at 1600 on the long edge plus WebP at 640 and 1100, all re-saved without
metadata. The originals in the job folders are not touched.

### Our Services

- The two cards become a two-by-two checker on wide screens. Each row is one
  service: new builds is photo then words, extensions is words then photo. Both
  rows are the same height. (The first build paired them by column, which put the
  new-build photo beside the extensions words. Corrected the same day: a visitor
  pairs what is side by side.) As built, the checker starts at 1280 px. Between
  901 and 1279 the two services stand side by side with each photo above its own
  words, because a narrower checker cropped the photos below 4:3.
- The words block is the card as it is now (icon, heading, Luke's paragraph, Enquire
  Now), on the same white, with the same top rule. The link, its `href` and its
  `data-service` do not change.
- On a phone and a tablet (900 px and under) it is one column in reading order:
  photo, words, photo, words.
- A photo block is never a strip. At every width from 375 to 2560 its shape stays
  between 4:3 and 2:1. The words block never has more than a few lines of dead space.
- The section's content (header, cards, "See all our services", What We Can Provide)
  stops growing at 1500 px wide and keeps the page's left edge, the way
  `.provide` and `.featured` already do. Today the cards run to 1,199 px each at
  2560 with two lines of 14 px text in them.
- Card type steps up on wide screens so the words block holds its half: heading
  22 px to about 30 px, paragraph 14 px to 16 px, lines no longer than about 60
  characters.

### What We Can Provide

- The left column is empty under the heading today. The round-window photo goes
  there, under the heading, the full width of that column.
- Its height should sit close to the height of the words beside it at 1280
  (within about a fifth). Crop with `object-fit: cover` and pick the
  `object-position` by looking: the ring of brick has to stay whole.
- On a phone: heading, photo, words.

### Our Name, Our Story

- The grid of faint lines over the sign photo comes off (`.about-brick-watermark`).
  It is a wash over his photo, the thing the first screen stopped doing. The green
  "15+" badge and the corner block stay.
- The photo column starts level with the top of the text column, not centred
  beside it.
- The crew photo goes under the sign photo in the same column, so the column is
  close to the height of the text beside it. On a phone it comes after the text
  and before the quote, so the story is not pushed further down.
- The two columns stop growing at 1500 px in total and keep the left edge. Today
  the sign photo is about 1,050 by 1,400 px at 2560.
- `about-onsite-2026.jpeg` is 352 KB and loads lazily already. Give it and the
  new photos `srcset` copies.

### Not in this slice

The featured work block, the contact band, the footer, the menu and the loader.
Section motion and the small capital labels are step 7. The word "Navigate" in the
footer and its markup stay as they are.
