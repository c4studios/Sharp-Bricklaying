# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Luke Sharp's own words (WhatsApp, 6 Dec 2026): Sharp Bricklaying "works closely with leading boutique builders and architects across Perth". The people choosing a bricklayer are those builders and architects, and the owners of the bespoke homes they build. They arrive wanting to see the standard of finished brickwork, the kind of projects Sharp takes on, and how to start a conversation about a build.

## Product Purpose

The website for Sharp Bricklaying, a Perth bricklaying business run by Luke Sharp. It shows Sharp's work and brings enquiries. Success is a builder, architect or owner seeing the work, believing the standard, and getting in touch to discuss a project.

## Positioning

From Luke's copy: Sharp prioritises projects "where brickwork is more than a structural component", and covers the whole brickwork service from reviewing architectural drawings through material selection, procurement and supply, set-out and execution. Luke's brief (6 Dec 2026): the site should read as a premium architectural practice or boutique residential builder, not a conventional trade business.

## Operating Context

- Live at https://sharpbricklaying.com.au, static HTML on Vercel, deployed from `main`.
- Luke supplies photos and write-ups by WhatsApp; Caleb Scott (C4 Studios) passes them on.
- The live site stays up until the new design is approved (Luke, 6 Dec 2026: "i'd leave it up and running until the new design is locked in").

## Capabilities and Constraints

- Enquiry form posts to `api/send-email.js` (Resend, to luke@sharpbricklaying.com.au).
- The call to action reads "Discuss Your Project" (Luke, 6 Dec 2026), replacing "Get a Quote".
- Routes are directories with `index.html`; pages below the root use root-relative asset paths. See CLAUDE.md.
- `npm test` runs a strict content validator. See CLAUDE.md before changing gallery media.

## Brand Commitments

- Luke's brief, 6 Dec 2026, verbatim: "The overall experience should feel refined, considered, timeless and premium, whilst retaining the existing Sharp brand identity."
- Existing identity: the SHARP logo with the green house mark (`images/Transparent logo/`, `images/Bottom nav menu logo/`), the brand green, and the line "Built to a higher standard. Built SHARP."
- Luke's term for the open bond is "hit and miss", everywhere.
- References Luke sent (6 to 7 Dec 2026): Dribbble shots "Waui Architecture Studio Portfolio", "Studio Margin Architecture Studio Portfolio" (sent twice as images), "architecture studio website vaulted", plus mock-ups named AERIO and BRIXZON.

## Evidence on Hand

- Luke's About copy (WhatsApp 6 Dec 2026, 3:36 am), full text, beginning "Not just another Perth bricklaying team."
- Luke's own write-ups for most gallery jobs in `gallery/index.html` (bricks, suppliers, bonds, course counts), e.g. Elephant, Springs: 'Cottage Reds' by Elephant Brick Co, supplied by Lenco Bricks & Pavers; Glass Brick, Subiaco: 62 courses of crystal venetian glass bricks in stack bond.
- Photos for 24 jobs in `images/<Job>, <Suburb>/` and Luke's 4 Dec 2026 shoot in `images/hero/`.
- Master Builders WA member badge, `images/memberships/`.
- No testimonials, builder or architect names, or project budgets have been supplied for publication. Do not invent any.

## Product Principles

- The work is the proof: projects lead, services follow.
- Every fact about a project comes from Luke's own words or photos.
- Nothing goes live under Sharp's name until Luke has asked for it.
- Keep the Sharp identity recognisable through any change of look.
