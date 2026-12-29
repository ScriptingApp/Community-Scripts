# Daily Checklist

An interactive widget for [Scripting](https://scripting.fun) (iPhone) that shows today's tasks and lets you check them off from the Home Screen.

## Features

- Daily tasks plus extra tasks depending on the day of the week
- Tap a task in the widget to mark it as done
- Undo the last check
- Progress bar and pending task counter
- Progress resets when the day changes

## Installation

1. Create a script in Scripting and copy the files from this folder.
2. Edit `tareas.ts` with your own tasks.
3. Add a Scripting widget to your Home Screen and select this script.

## Files

| File | Contents |
|---|---|
| `tareas.ts` | Task lists (the only file you need to edit) |
| `cierre.ts` | Logic and saved progress |
| `widget.tsx` | Widget layout |
| `app_intents.tsx` | Button actions |
| `index.tsx` | Resets today's progress when you run the script |
| `script.json` | Script metadata |

## Notes

- The widget shows up to 11 pending tasks at a time; the rest appear as you check off the earlier ones.
- Code comments in the logic files are in Spanish. You can change the text in `widget.tsx`.
- Task names must be unique.

## Author

[NAO](https://github.com/widiwow)

## License

GPL-3.0-only
