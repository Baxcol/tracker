# Habits & Study — tracker

One tracker for studying and habits. A block can be repeated as many times as you like, and percentages, hours and reports are calculated for you.

Interface languages: **English** (default on first launch), **Українська**, **Русский**. Switch in Settings → Language.

## How it works

- Every activity has a **block length** (English — 40 min, teeth — 3 min) and a **goal** (1 per day, 3 per week, etc.).
- The **“+ 40 min”** button adds a block: +100% and +40 minutes. You can repeat it without limit. Anything above the goal counts in statistics as a bonus.
- Your **streak** continues if all required daily goals are done for the day. It sits at the top left of the Today screen. The record and daily minutes are in Statistics.
- An activity can have **topics** (for English: comics, series, grammar). Add a new topic with “+ Topic”, or create one on the spot when adding a block.
- **Calendar:** a week strip on top; tap the date to open the full calendar. A green circle means the daily minimum was met, a red outline means it was not.
- **Text statistics:** day, week, month, all time. Time, “total %”, “goal %”, balance between activities, breakdown by days and weeks.
- **Fill in past days:** if you already have a habit, pick a start date and the app marks the past days in one go (with a preview and an Undo button).
- **Day off:** the “🌙 Day off” button at the top right of the Today screen. Your streak is frozen that day: it neither breaks nor grows. You can make the whole day a day off or turn off only some items (for example, during illness). A day off is shown as a dashed circle in the calendar.
- **Icons:** activities and topics can have an emoji (a set for study, languages, numbers, health) or your own pasted from the keyboard.
- **Themes:** auto, light, dark, cyberpunk, space.
- **Animations:** the progress bar fills smoothly. A completed habit or study card glows softly green for a couple of seconds (also when you add more blocks to an already completed one). When the last required item of the day is done and the streak grows, the streak block glows yellow.
- The **timer** counts down a block. If you stop early you can count it as a block or record only the minutes.

## Run on a computer

Open `index.html` with a double click. No installation needed.

## Publish or update on GitHub (in the browser, no command line)

1. Open your repository on github.com.
2. Click **Add file → Upload files**.
3. Drag the files from the unpacked archive into the window: `index.html`, `style.css`, `app.js`, `logic.js`, `i18n.js`, `sw.js`, `manifest.webmanifest` (the `icons` folder has not changed, you can leave it). Files with the same names replace the old ones.
4. Click **Commit changes** at the bottom. The update appears on the site in 1–2 minutes.
5. On your phone open the app, close it and open it again. The new version is picked up on the second launch. Your data is **kept**.

## Good to know

- Data lives **only in your phone’s memory** (inside the browser). If you clear site data or delete the app, the history is lost. Make a **backup** in Settings every week or two: the file can be loaded back.
- Data on your computer and your phone is **not synced**. You can move it with a backup file.
- Activity names and topics you typed yourself are not translated when you change the language. Only the interface is.
- If you used the app before languages were added, it stays in Russian until you change it.

## Structure

| File | What it does |
| --- | --- |
| `logic.js` | All the math: percentages, streaks, reports, calendar statuses, month/day names. No interface. |
| `app.js` | Screens and buttons, saving, timer, backups. |
| `i18n.js` | English and Ukrainian translations (Russian text lives in the code itself). |
| `style.css` | Look and all themes. |
| `sw.js`, `manifest.webmanifest` | Installing as an app and offline mode. |
