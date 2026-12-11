TizenTubeKids

A TizenBrew module that limits how long a child can watch YouTube per day on a Samsung Tizen TV. When the daily limit is used up, the video is paused and a lock screen blocks the remote until a parent enters an unlock code.

It was written for a very simple situation: a small child, a kids profile in the YouTube app, and a parent who wants "30 minutes of cartoons a day, then stop" without buying extra hardware.

This project is not affiliated with or endorsed by YouTube, Google, Samsung or the TizenBrew authors.

How it works

The module injects a small script into the YouTube TV app. Once per second the script:

Checks whether a video is actually playing in the large player.
If so, adds the elapsed time to today's counter.
When the counter reaches the daily limit, pauses the video and shows a full-screen "Время вышло" ("Time is up") lock screen.

Details:

Only real playback is counted. Paused video is not counted. Preview clips on the YouTube home screen are not counted either, because only a video whose player is at least 70% of the screen width counts.
The counter survives restarts. Today's usage is stored in the browser's local storage, so leaving the app or restarting the TV does not reset it. If the limit is already used up, the lock screen appears right after the app starts.
The counter resets at midnight. The "day" is the calendar day according to the TV's clock.
Time notices. A short message with the remaining time appears whenever a video starts playing (after at least 5 seconds without playback), and again 5 minutes and 1 minute before the time runs out.
While locked, the script swallows remote control key presses, pauses any playing video every second, and keeps the lock screen on top of the page.

Defaults: 30 minutes per day, and +15 minutes each time the unlock code is entered. Both values can be changed on the TV in the parent settings.

Unlock code

Many Samsung remotes have no number keys, so the code is a sequence of arrow keys. The default code is:

Up, Down, Up, Down, Left, Right

How to use it:

On the lock screen, press the arrow keys in order. One dot appears per key press.
After the last key, if the sequence is correct, the lock screen closes and 15 extra minutes are added to today's allowance. Press play to continue watching.
If the sequence is wrong, the dots are cleared and you can try again.
The Back key erases the last key you entered.
The code can be entered as many times as you like, each time adding the bonus minutes.

Change the default code before relying on it: use the Unlock code item in the parent settings (or the CODE constant, see Configuration).

Parent settings

Parent settings let you change the daily limit, the bonus minutes and the language without republishing the package.

Open them in one of two ways:

From the YouTube settings (experimental). Open the settings of the YouTube app. The first item is "Screen time limit (TizenTubeKids)" (translated into the active language). Selecting it opens the code prompt. The entry is made by copying an existing settings item and replacing its title, its detail text and all its commands with our own. This depends on YouTube's internal data format and on the way the module hooks YouTube's command handler, so it may not appear on every TV or after a YouTube update. With DEBUG = true the debug overlay shows entry added / entry not added and resolver ok / resolver wait.
With an arrow sequence (always available). On any screen of the YouTube app, press Up, Up, Down, Down, Left, Right, with no more than 3 seconds between the keys.

Either way, a "Enter the parent code" screen appears. Enter the unlock code (the same code as on the lock screen). The Back key erases the last key, and pressing Back on an empty field cancels. After the correct code the settings screen opens, and the video is paused while it is open.

Settings screen:

Item	Keys	Range
Daily limit	Left / Right	5 to 240 minutes, step 5
Bonus per code	Left / Right	5 to 120 minutes, step 5
Language	Left / Right	Auto, Русский, English, Polski, Українська
Unlock code	OK	opens the "change the code" flow, see below
Reset today's time	OK	sets today's used time and bonus back to zero
Close	OK	closes the screen (Back does the same)
Changing the unlock code

The same code unlocks the lock screen and opens the parent settings. To change it:

Open the parent settings and select Unlock code, then press OK.
Enter the new code with the arrow keys (4 to 8 keys, only Up, Down, Left and Right), then press OK.
Enter the same code again and press OK. If it matches, the code is saved and the row shows "done". If it does not match, you start again.
Back erases the last key; on an empty field it cancels and returns to the settings.

The new code works immediately. It is stored in the browser's local storage on the TV (as arrow letters, not encrypted). The code from userScript.js (CODE) is only the default for a fresh install.

If you forget the code: the default code from userScript.js is used again after the page's local storage is cleared (for example by clearing the YouTube app's data or reinstalling it). Write the new code down.

Up / Down moves between items. Changes are saved immediately in the browser's local storage and apply at once: lowering the limit below today's used time locks the screen right away.

The values in userScript.js (30 and 15 minutes) are only the starting defaults for a fresh install.

Languages

All texts on the lock screen, the code prompt, the warnings and the settings screen are translated into English, Russian, Polish and Ukrainian.

Auto (the default) uses the language of the page, which follows the TV's language. If that language is not supported, English is used.
You can pick a fixed language in the parent settings. This is useful when the TV is set to one language but the family speaks another.
To add a language, add a block to I18N in userScript.js, add its code to LANGS and its native name to LANG_NAMES.
Requirements
A Samsung TV with Tizen OS.
TizenBrew installed and working on the TV (this requires enabling developer mode on the TV).
The YouTube app (a kids profile is recommended, see below).

Tested on a Samsung UE43DU7172UXXH (2024). Other Tizen models may or may not work.

Installation
Open TizenBrew on the TV.
Press the green button on the remote to open the Module Manager.
Add the npm module:
@protguru/tizentubekids

Type the name, confirm the on-screen keyboard (Done), then confirm the input field again or move the focus to the add button. 4. Launch TizenTubeKids from the TizenBrew module list.

If the new version does not appear after you update the package, remove the module from the Module Manager and add it again. The package is probably served through a CDN that can cache old versions for a while.

Recommended setup

The module only limits viewing inside TizenTubeKids. To make the limit meaningful:

Create a kids profile in the YouTube app and use that profile when launching the module.
Use a regular TizenBrew module (for example TizenTube) or the normal YouTube app for your own viewing.
Lock the normal YouTube app and other apps with the Samsung TV's own app lock / PIN, so the child cannot simply start another app. Where this setting is and what it is called depends on the TV model and firmware.
Configuration

Limits and language are changed on the TV (see Parent settings). The constants at the top of userScript.js hold the defaults and the codes:

js
var DEFAULT_LIMIT_MIN = 30;        // starting daily limit in minutes
var DEFAULT_BONUS_MIN = 15;        // starting bonus in minutes
var CODE = 'UDUDLR';               // default unlock code (can be changed in the settings): U = up, D = down, L = left, R = right
var CODE_MIN = 4, CODE_MAX = 8;    // allowed length of a new code
var SETTINGS_GESTURE = 'UUDDLR';   // arrow sequence that opens the parent settings
var GESTURE_GAP_MS = 3000;         // max pause between two keys of that sequence
var DEBUG = false;                 // true: show debug overlays

To change the default code or the gesture for everyone who installs your copy:

Fork or copy this package and edit the constants.
Rename the package in package.json to a name in your own npm scope.
Publish it: npm publish --access public.
Add your package in the TizenBrew Module Manager.

Because the package is public on npm, anyone can read the code in the source. This is fine for keeping a small child out, but it is not a security feature.

Debug mode

With DEBUG = true the module shows:

a small overlay in the top-left corner with the remaining time, whether the counter is running ("counting" / "idle"), the current mode (locked, auth, settings), the active limit and bonus, the language, the state of the YouTube settings entry (entry added / entry not added, resolver ok / resolver wait), up to three short signatures of settings-like data seen in YouTube's responses, and the current page URL;
a green text tree in the bottom-right corner that shows the structure of the YouTube settings item that was copied (useful for adapting the module after a YouTube change);
a green "script loaded" banner with the version at the bottom-left for 15 seconds after launch.

If the script itself fails, a red banner with the error message is shown at the bottom-left regardless of the DEBUG setting.

Limitations
Not a security boundary. A child who finds another app, the TV's home menu, or another TizenBrew module can still watch things. The module only controls what happens inside itself.
Depends on the YouTube TV page. A YouTube update can change the page structure and the module may stop detecting the player. If the counter stops running ("idle" during playback with DEBUG = true), the script needs an update.
Clearing app data resets the counter, the settings and the changed unlock code, because they are stored in the page's local storage.
The TV clock matters. A wrong clock means a wrong midnight reset.
Key blocking is best effort. The lock screen covers the page and the video is paused every second, even if the page itself still receives some key presses.
YouTube pages may block innerHTML. The script builds its interface with plain DOM calls for this reason. Keep this in mind if you modify it.
Settings entry in YouTube's menu is experimental. It is added by watching the parsed JSON of YouTube's responses and wrapping YouTube's command handler. YouTube does not document these structures, so an update can break it. The arrow sequence keeps working in that case.
Parent settings access. Opening the code prompt by accident (arrow sequence or settings entry) changes nothing without the code. Anyone who knows the code can change the limits.
Troubleshooting
Symptom	What to check
Nothing appears at all	Make sure you launched TizenTubeKids (not another module). Remove and re-add the module, wait for the CDN cache, and set DEBUG = true to see the green "script loaded" banner.
Red banner with an error	The error text comes from this script. Open an issue with the text.
Counter does not move during playback	Set DEBUG = true. If it shows "idle" while a video plays, the player is not recognised.
Unlock code is ignored	Make sure the lock screen is shown and press the arrow keys, not the colour or number keys.
Parent settings do not open	Use the arrow sequence (Up, Up, Down, Down, Left, Right, each key within 3 seconds of the previous one). If the entry is missing from YouTube's settings, set DEBUG = true, open the YouTube settings and check the overlay (see Debug mode).
Texts are in the wrong language	Open the parent settings and choose the language manually instead of Auto.
Development

The module is a TizenBrew "site modification" module: package.json declares packageType: "mods", the target websiteURL and the injected script in main. See the TizenBrew module documentation for the exact fields.

Typical workflow:

Edit userScript.js.
Bump the version (npm version patch).
npm publish --access public.
Remove and re-add the module on the TV.

The time-keeping logic can be tested outside the TV by stubbing document, localStorage, Date.now and setInterval in Node.

License

MIT