# Changelog

## 32.2.0

- **A simple clock.** It shows the time and the next thing, and nothing else. Click when something is done, or type a number and press Enter for a timer.
- New visitors choose between Simple and Full. If you already use Pacefold, nothing changes: switch in Settings → Essentials or from the command bar.
- The simple clock is a separate small page, so it doesn't load the photos, weather or music. It shares your settings, day log and finished reminders with the full clock.

## 32.1.1

- Everyday moments now show their names on a new clock instead of "Scheduled moment". Choosing prayer times or custom moments keeps names hidden until you ask for them.
- The dial stays readable over bright photos.
- Simpler wording in the quick log and first-time setup.

## 32.1.0

- **Pick your city by name.** Settings → Rhythm now has a city search. You no longer type coordinates.
- **Nothing is assumed about you.** New installs start with everyday moments and no location, and send nothing to a weather service until you choose a place. Saved settings are unchanged.
- "Use this device's location" now rounds to about a kilometre.
- Long moment names no longer run into the weather panel or off a phone screen.
- The daily photo no longer depends on a regional edition.

## 32.0.0 — Horizon (horizon-r1)

The redesign around the Horizon Dial, the living sky and cues you log. Storage keys, backups and data are unchanged from 31.0.0; the offline cache is renamed so installed copies update cleanly.

### Cleanup

- The pre-Horizon Clock card (analog hands, Day Unfold, rhythm card, clock cue ring) is removed from the page and the code, not just hidden. The dial owns the live readout, and the week and guide attach to Clock directly.
- After a press-and-hold reveals moment names, the dial now redraws when they hide again (previously the names could linger until the next minute).

### Atmosphere

- **Live weather in the sky.** A canvas paints the current weather over the daily photo on Clock and on the start page:
  - rain in three depths, slanted by the real wind, with splashes
  - thunderstorms with lightning
  - drifting snow
  - rolling fog and cloud shadows
  - twinkling stars and the odd shooting star on clear nights
  - slow motes of light near the sun on clear days
  Rain and snow part around the cursor. It pauses when the page is hidden and holds a still frame with reduced motion.
- **Preview any weather.** The command bar can show rain, a thunderstorm, snow, fog or the night sky for 20 seconds.
- **A cinematic start page.** A greeting, and the day in one line: weather now, rain coming, and the next moment (neutral wording, and left out when the rhythm is hidden). The photographs drift slowly, and minutes roll over instead of blinking, on the start page and on Clock.
- **Folds move as one space.** The old fold leaves the opposite way on its own layer while the new one arrives from where it lives, with depth and blur. The state changes at once; nothing waits on a snapshot.

### Official radar and the cue stack

- **Radar from Environment Canada.** In Canada the radar scope now uses the same official feed as SkyMap Ontario: ECCC GeoMet's measured 1 km radar for the last hour, then the official short-range extrapolation for the next two hours. Frames are single Web Mercator images laid exactly over the map. RainViewer remains the fallback outside Canada or when GeoMet is down. In Ontario, a **SkyMap** button opens SkyMap Ontario for the 48-hour futurecast and visit check.
- **The cue stack.** Waiting cues now stack on Clock: the most important card on top, the rest peeking behind, and **Show all** fans them out over the column without moving the dial. Every card has its own **Log** and **Later**. Logging says when that cadence comes round again ("Water logged · next sip around 5:48 PM"). Later puts only that kind of cue away for 15 minutes, and is remembered across reloads and by the service worker. Cards resolved anywhere else (quick keys, the dial, a notification) or expired leave on their own, and the system notification closes once its cue is resolved in the app. The separate pop-up for new cues is retired in favour of the stack.
- **Top bar fits on wide screens.** The command-bar button and Homepage are icon-only, so the right-hand controls never slide under the fold switcher (checked at 1280, 1536 and 1920 px).
- **Quick Esc.** Pressing Esc the instant after opening the weather sheet or command bar now reliably keeps it closed.

### Weather lens and one switcher

- **Hover any day for its weather.** A glass card shows the day's hourly temperature curve (night shaded, high and low marked), chance of rain as bars, precipitation total, wind with direction, UV and daylight. Hovering an hour on the dial's temperature ring shows that hour.
- **Radar.** The new Radar button (or clicking any day) opens a full weather sheet with a live radar scope from RainViewer: the past two hours of precipitation around you over an unlabelled dark map, with range rings, a sweeping beam, play/pause and a scrubber.
- **The next two hours.** A 15-minute Open-Meteo nowcast says when precipitation starts or eases, drawn as a small bar strip. When rain is coming, Clock's week panel says so.
- **The full sheet** adds humidity, wind, UV, air quality (Open-Meteo, US AQI), sunrise and sunset, and an interactive hourly chart for the next 24 hours or any of the seven days.
- **One fold switcher replaces the arrow pills.** Notes · Day · Clock · Now · Settings sit in a glass segmented control centred in the top bar, with drawn icons, a sliding thumb and the arrow key for each on hover. Phones get the same switcher as the tab bar. Hover-dwell navigation at the screen edges is gone.
- **A better way in.** The start page's "Open clock ⌃" is now a button with a live mini-dial (the sun sits where it is on the 24-hour face) and an animated edge. Scrolling down or swiping up on the start page also opens Clock.
- **The dial explains itself.** Hover the sun for sunset, golden hour and daylight; at night, the moon shows its phase and how much is lit, with the next sunrise. Moments show their time and countdown (still neutral unless names are on), and the workday arc shows progress and time left.
- **Focus view.** Press Z, double-click the dial or use its corner button: the panels fall away and the dial grows to fill the sky. The top bar fades while you're still. Z or Esc returns.
- **Command bar.** ⌘K / Ctrl+K anywhere (or / on Clock) to go to any fold, log water, a distance look, movement, a meal, time away or prep, start focus or field work, toggle quiet mode, open the radar, switch appearance, or keep whatever you typed as a note.
- **The Clock tab tells the time.** Away from Clock, the switcher's Clock tab shows the current time, so the separate top-bar clock is gone.
- The content security policy allows only the added hosts: RainViewer's API and tiles, the CARTO map tiles and Open-Meteo air quality.

### Horizon

- **The Horizon Dial.** Clock is now a 24-hour instrument with solar noon at the top, so sunrise and sunset sit on a level horizon. Rings, from the outside in: hourly temperature (with rain marks), the workday, a daylight band where the sun (or moon at night) travels and your moments sit, quarter-hour ticks, and a sweeping seconds track around the digital time. Press and hold the dial to reveal moment names briefly in neutral privacy mode.
- **A living sky, on your daily photo.** The daily image now stays behind every screen, colour-graded by the real sun (sunrise/sunset from the forecast, or solar maths from your coordinates): night, blue hour, golden hour and noon blend continuously. A horizon glow follows the sun, stars and faint aurora appear after dusk, sun rays at golden hour, and the dial's horizon line continues across the screen.
- **The sky mirrors the weather.** Rain streaks, snow drifts, fog rolls and storms flicker when that is the current weather.
- **Design magic.** An iridescent aura breathes around the dial and quickens when something needs you; glass catches light under the cursor with an iridescent edge; the Daybook dock wears an animated rainbow edge while you write; rings draw in and panels rise out of a blur when Clock opens.
- **Glass everywhere.** Notes, Day log, Now and Settings sit on the same sky in frosted glass (white in light, smoked in dark).
- **Cues resolve by logging, and stop stacking.** Tapping a cue logs the activity and restarts its timer from now (water, distance look, movement; finished timers close; scheduled moments are marked kept in the day log). Only one cue shows at a time with "+N more". System notifications share one slot and offer Log / Later; Log works even when Clock is closed.
- Retired the old analog card, Day Unfold strip and rhythm card styles (95 rules), now replaced by the dial.

### Signature

- **Week ahead.** A seven-day forecast on Clock (the lower edge of the sky band) and on the scenic start page (a glass strip under search), from Open-Meteo: no key or account, best-match blending of national weather models, and already inside the app's security policy. Drawn, gently animated icons; temperature range bars coloured on a real temperature scale; precipitation chances; today's current temperature. Location names never appear on these surfaces. When weather is off, Clock offers a one-tap way to turn it on.
- **New type.** Outfit (display: time, dates, headings) with Geist (interface text), both OFL and self-hosted. Replaces the earlier serif trial and Inter in the app.
- **A crafted dial.** Numerals at 12/3/6/9, a brass-edged bezel, tapered hour and minute hands and a sweeping second hand with a small mechanical settle. The sweep never runs backwards at the minute.
- **Living light.** The page glow, the forest band and the Day Unfold sky follow the hour: dawn peach, daylight forest, dusk amber, and night moonlight with stars and a moon in place of the sun.
- **Folds you can feel.** Notes arrives from above, Day log from the left, Now from the right, Settings from below, and Clock returns from the opposite side.
- **Now countdown ring.** The empty half of the Now hero is a ring that fills from the previous moment to the next, with the time remaining at its centre.
- **Icon keys and a rhythm timeline.** The six quick keys have drawn icons (water, noodles, step away, meal, look far, move), and the rhythm list is a connected timeline.
- **Paper grain.** A faint grain across the page and the forest surfaces.

### One stylesheet, fixed folds

Design
- Replaced the 22 concatenated override stylesheets (≈270 KB, 3,189 `!important`) with one authored, token-based `src/app/pacefold.css` (≈90 KB, 10 `!important`).
- One palette, one type scale with an 11–12px floor (no more 6–9px labels), one card/button/chip system across Clock, Notes, Day log, Now, Settings, Music and dialogs.
- The scenic cover now uses the product typeface, stacks seconds/AM–PM beside the time, and keeps its controls legible over any photograph.
- Day Unfold no longer stretches the sun into an oval, and the progress arc now reaches the sun.
- Settings work days are real toggle chips; the Daily tab subtitle is visible; the rhythm privacy choices read as options, not shouted labels.

UX fixes
- Music opened *behind* the scenic cover, so the homepage Music button looked broken. It now opens above everything.
- Inside a fold, all four edge tabs used to show "Notes / Day / Now / Settings" but every one of them actually returned to Clock. Now only the way back shows, labelled "Clock", with the arrow pointing the right way.
- Hover-to-navigate could jump to another fold (and from Notes straight to Settings) when an edge appeared under a resting cursor, e.g. right after "Open clock". The dwell now only arms on real pointer movement and always travels through Clock.
- Phones and tablets get a bottom tab bar that includes Clock (it previously had no way home except the logo).
- Removed duplicate cue surfaces (window tray, title strip, in-card list, pop-up bloom) that repeated the "Needs you" guide; the stray blue dot under the header clock is gone.
- Clearer copy: "1 cue waiting" instead of "Quiet cues ready" while something is waiting, "Next in 14 min" instead of "Next · 0:14", Now names the waiting cue and disables Clear/Snooze when nothing waits, and browser-neutral permission/backup copy instead of "Edge".
- The header clock hides on Clock (the big clock is right there) and the Music dock stays in the header on every fold.

Desktop folio
- On wide screens Clock is now one object instead of five floating cards: a single sheet whose forest band holds the clock, Day Unfold and the rhythm rail, with the status line, a segmented strip of quick keys and the Daybook below, divided by hairlines.
- The app bar, Music dock and edge tabs align to the same column as the content; edge tabs sit in the margin instead of on top of cards.
- Day log's metrics form the lower half of the dark story band; Settings' summary is one strip.

Evening and polish
- New Appearance setting (Settings → Daily): System, Light or Dark. System follows the device; the choice is stored with preferences and included in backups. The dark folio keeps the forest instrument and a light dial so the hands stay legible.
- The "↓ Settings" pill now waits until Clock has been scrolled to its end instead of floating over the quick actions.
- The rhythm card explains the hidden press-and-hold that reveals moment names for a few seconds.
- Tighter clock colon, no redundant counts on the category chips you pick from when writing a note, no duplicate header time on phones, and the Now orbit no longer collides with the title on mobile.

Tests
- Retired 25 per-release test/verify scripts (V25–V30). Each was run against the current build and the pre-redesign build; all failed on stale version strings, deleted layer files or old hiding techniques, not real regressions.
- Carried their still-valuable checks into the V31 contracts: neutral-privacy leaks on Clock and Now, one stylesheet and runtime, water and inline-note persistence, arrow-key folds, first-run setup never blocking, the cover gone in the same frame on mobile, and the official player's ad-policy boundary.
