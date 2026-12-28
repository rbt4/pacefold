# Pacefold

A calm clock for your workday. It shows the whole day on one dial, with your weather, notes, timers and gentle reminders folded around it.

**[Open Pacefold](https://rbt4.github.io/pacefold/app/)** · [Website](https://rbt4.github.io/pacefold/) · [What's new](CHANGELOG.md)

![The Pacefold clock: a 24-hour dial over a lake at dusk, with the week's weather on the left and quick buttons on the right](src/assets/clock.jpg)

## What it does

- **The day on a dial.** Noon is at the top, and the sun moves around it as it does outside. Your working hours and moments are marked on the ring.
- **Weather you can see.** Rain, snow and stars appear over the daily photo. Hover a day for details, or open the radar.
- **Gentle reminders.** Water, a look into the distance, a stretch, a meal. Log one and it tells you when the next is due.
- **Notes and a day log.** Jot something down without leaving the clock, and look back at how the day went.
- **Music and focus sounds,** from YouTube links or your own files.
- **Works offline.** Install it from your browser on a computer or phone.

<table>
<tr>
<td width="68%"><img src="src/assets/start.jpg" alt="The start page: a greeting, the time, search and the week ahead"></td>
<td width="32%"><img src="src/assets/phone.jpg" alt="The clock on a phone"></td>
</tr>
</table>

## Simple or full

Only want the time and what's next? The **simple clock** shows just that. Click when something is done, or type `30` and press Enter for a timer.

![The simple clock: a large time with "Midday pause in 1h 30m" underneath](src/assets/simple.jpg)

You choose the first time you open Pacefold, and can switch at any time: **Settings → Essentials** in the full clock, or **Full clock** in the simple one. **[Try the simple clock](https://rbt4.github.io/pacefold/app/simple.html?simple)**

## Getting started

1. [Open it](https://rbt4.github.io/pacefold/app/), choose **Full**, and press **Open Clock**.
2. In **Settings → Rhythm**, search for your city to turn on the weather.
3. Set your working hours, and pick your daily moments: everyday, mindful, prayer times or your own.

**Shortcuts:** arrow keys move between screens, `Ctrl+K` or `⌘K` opens the command bar, `Z` shows only the dial, `Esc` goes back to the clock.

## Privacy

There is no account, tracking or advertising. Notes, settings and logs stay in your browser. Nothing is sent to a weather service until you choose a place. Details are on the [privacy page](https://rbt4.github.io/pacefold/privacy.html).

Clearing your browser's data deletes your notes, so download a backup first from **Settings → Data**.

## For developers

```bash
npm install
npm run build     # builds _site/
npm run verify    # quick checks, no browser
npm run preview   # serves _site on port 4173
```

[CONTRIBUTING.md](CONTRIBUTING.md) covers the code, tests and releases.

## License

[MIT](LICENSE). Third-party components keep their own licenses.

If you like it, [star it on GitHub](https://github.com/rbt4/pacefold). It helps other people find it.
