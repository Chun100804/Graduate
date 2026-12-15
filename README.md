# Graduation Invitation

A responsive, no-build graduation invitation website. The design, event copy, schedule, venue, portrait, and contact details are configured in one file: [`data.js`](./data.js).

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server. For example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Personalize the invitation

Edit `graduationConfig` in `data.js`. Update the graduate and degree, portrait URL and caption, ceremony type and date, invitation text, schedule, venue and map link, and contact links. Use an ISO 8601 date with its UTC offset for `event.startsAt`, for example `2027-06-20T14:00:00+07:00`; set `event.timeZone` to the IANA time zone used to display the event.

The page derives the displayed date, live countdown, and downloadable calendar event from that start time. The “Save the date” button downloads an `.ics` file, the map button opens the configured map URL, and the share button uses the Web Share API or copies the invitation URL.

Set `event.scheduleMode` to `"single"` to show the first schedule entry as a mini-card, or `"timeline"` to show every entry in `event.schedule`. Set `event.showTimeZone` to `true` or `false` to show or hide the time zone next to the event time. The optional `event.scheduleMascots.date` and `event.scheduleMascots.time` settings add a mascot reminder beside the date and schedule card; omit either setting to hide that reminder.

The four mascots are configured under `graduationConfig.mascots`. Replace their transparent PNG files or edit their cheer messages there; set `enabled` to `false` to start with the mascots hidden. Visitors can also toggle them with the on-page button. Set `graduationConfig.snowfall` to `false` to disable the blue snowfall effect.
