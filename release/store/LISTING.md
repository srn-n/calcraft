# Google Play listing: Bouncy Calculator

## Main store listing (default language: English, United States)

**App name** (30 max, 30 used)
Bouncy Calculator: Math & Play

**Short description** (80 max, 79 used)
Aesthetic calculator: 29 themes, live answers, math games, tip & unit converter

**Full description** (4,000 max, 1,900 used)

```
Bouncy Calculator is a fun, aesthetic calculator with 29 themes, live answers and math games right on the keypad. Every key bounces, and the answer appears while typing.

Smart calculator with live answers
• See the answer before pressing equals
• Tap any digit in a sum to fix just that one
• One bracket key that knows when to open and when to close
• Desk-style percent, so 200 + 10% gives 220
• Write 2π or 3(4) and it just works
• Swipe the display to delete, pull down to clear, pull up to see today's sums

29 calculator themes
23 retro-inspired themes are modelled on real objects, including a classic 1980s pocket calculator, a Swiss railway clock, a green-screen terminal, an Apollo flight computer and a typewriter. Six Exclusive themes put original characters right on the keys, each with its own moves and sounds: Nova the little astronaut, Kage the ronin, Weaver the masked hero, Starla the pop star, Mochi the sleepy kitten and Lumi the lavender unicorn.

Scientific calculator with history
Scientific functions, degrees and radians, memory keys, and a paper-tape history to search and reuse past answers.

Everyday tools built in
• Tip calculator: tip slider, split the bill by number of people, round up
• Unit converter: length, mass, temperature, area, volume, speed, data and time
• Percentage calculator: X% of Y, percentage change and discounts
• Bill tracker: electricity, water, rent and more, with due dates, overdue badges and monthly totals

Math games on the keypad
• Sprint: 60 seconds of mental math with combos
• Make 24: use four numbers, each once, to make 24
• Broken Keys: some keys are cracked, so find another way to the target
• Estimate: no time to calculate, so guess as close as possible

Private by design
Works fully offline, with no internet access, no ads, no accounts and no tracking. Everything stays on the phone.

Made in Sydney by Simply Made Studio.
```

## Translation: English (Australia) and English (United Kingdom)

Same name. Uses "maths".

**Short description** (80 used)
Aesthetic calculator: 29 themes, live answers, maths games, tip & unit converter

**Full description** (1,903 used)

```
Bouncy Calculator is a fun, aesthetic calculator with 29 themes, live answers and maths games right on the keypad. Every key bounces, and the answer appears while typing.

Smart calculator with live answers
• See the answer before pressing equals
• Tap any digit in a sum to fix just that one
• One bracket key that knows when to open and when to close
• Desk-style percent, so 200 + 10% gives 220
• Write 2π or 3(4) and it just works
• Swipe the display to delete, pull down to clear, pull up to see today's sums

29 calculator themes
23 retro-inspired themes are modelled on real objects, including a classic 1980s pocket calculator, a Swiss railway clock, a green-screen terminal, an Apollo flight computer and a typewriter. Six Exclusive themes put original characters right on the keys, each with its own moves and sounds: Nova the little astronaut, Kage the ronin, Weaver the masked hero, Starla the pop star, Mochi the sleepy kitten and Lumi the lavender unicorn.

Scientific calculator with history
Scientific functions, degrees and radians, memory keys, and a paper-tape history to search and reuse past answers.

Everyday tools built in
• Tip calculator: tip slider, split the bill by number of people, round up
• Unit converter: length, mass, temperature, area, volume, speed, data and time
• Percentage calculator: X% of Y, percentage change and discounts
• Bill tracker: electricity, water, rent and more, with due dates, overdue badges and monthly totals

Maths games on the keypad
• Sprint: 60 seconds of mental maths with combos
• Make 24: use four numbers, each once, to make 24
• Broken Keys: some keys are cracked, so find another way to the target
• Estimate: no time to calculate, so guess as close as possible

Private by design
Works fully offline, with no internet access, no ads, no accounts and no tracking. Everything stays on the phone.

Made in Sydney by Simply Made Studio.
```

## Why this wording (Dec 2026)
- The plain word "calculator" is owned by preloaded apps with millions of installs. The name and
  short description aim at the less crowded searches instead: the name covers "math" and "play" (games), and the short
  description covers "aesthetic calculator" and "themes".
- The name was "Bouncy Calculator: Cute Themes" from 17 to 24 December 2026. See
  `docs/changes/2026-12-24-app-name.md`.
- The first sentence of the full description carries the search words. Each tool name ("tip
  calculator", "unit converter", "percentage calculator", "bill tracker", "scientific calculator")
  appears once. Repeating them counts as keyword stuffing under Play's metadata policy.
- No other brand names (the Braun theme is described as "a classic 1980s pocket calculator"), and
  no wording that points at someone else's character.
- Give each change two to four weeks before judging it: rankings move slowly for a new app.

## Store settings

| Field | Value |
|---|---|
| App category | Tools |
| Tags | Calculator, Tools, Education |
| Contact email | (your support address) |
| Website | https://www.simplymadestudio.net/ |
| Privacy policy | https://www.simplymadestudio.net/privacy#bouncy-calculator |

## Graphics (in this folder)

| Asset | File | Play requirement |
|---|---|---|
| App icon | `icon-512.png` | 512×512 PNG |
| Feature graphic | `feature-graphic-1024x500.png` | 1024×500 |
| Phone screenshots | `screenshots/01…08.png` | 1080×2160, 2–8 required |

## App content answers

| Section | Answer |
|---|---|
| **Privacy policy** | URL above |
| **Ads** | No, the app does not contain ads |
| **App access** | All functionality is available without special access |
| **Content rating** | Questionnaire, category *Utility/Productivity*. No violence, sexuality, language, gambling, user interaction or location sharing, so you should get *Everyone / PEGI 3* |
| **Target audience** | 13+ recommended. Choosing under-13 brings in the Families policy and extra review. The app is still fine for kids to use. |
| **News app** | No |
| **Data safety** | **No data collected. No data shared.** The app has no INTERNET permission (Play Console → App bundle explorer → Permissions shows only VIBRATE, which involves no user data). |
| **Government app** | No |
| **Financial features** | None |
| **Health** | None |

## Release steps

1. Play Console → Create app → name *Bouncy Calculator*, App, Free.
2. Complete the **App content** answers above and the **Main store listing**.
3. Testing → **Internal testing** → Create release → upload `BouncyCalculator-5.1.2.aab`.
   - When asked about **Play App Signing**, accept *"Let Google manage and protect your app signing key"*. Your `.signing/upload.jks` becomes the upload key.
4. Add yourself as a tester, install from the opt-in link, and check it on your phone.
5. New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before production access. Plan for this.
6. Promote to Production.
