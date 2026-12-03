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
