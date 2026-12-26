// Game made by Schrottii - editing or stealing is prohibited!

// Game version and patch notes

const gameVersion  = "4.7.3";
const versionTitle = "Servant of the Clouds";

const currentPatchNotes = `
-> Design:
- Changed philosophy from mobile-first to PC-first. While this goes against the grain, it fits the game better, and programmers all around the world are throwing everything out of the window anyway.
- Things were rewritten to be PC-first and improved to prove either ideology is fine.
- Limited height of patch notes to 80%, turned them scrollable
- Gave patch notes area and notifications area a slightly darker background
- Changed top notifications background from black to the same slightly darker (20% black)
- Quotes now scroll a bit further to the right
- Gem offers: improved positioning of Artifact and Gem cost

-> Mobile design:
- Quotes: changed to a long bar rather than pretending to be round
- Game title: wider and smaller font size, to avoid overlaps
- Account button: moved closer to the top
- Improved width of register/login and Start settings areas
- Sandwich/Silicone info: reduced width to fit the screen
- Prestige button: now uses proper font 
- Ameliorer convert buttons: now use proper font
- Ameliorer convert buttons: change from single row to 1/row
- Gems: offer buttons are wider, only 1/row
- Gems: storage buttons are less tall
- Player Profile: buttons are wider (PFPs, Banners, etc.)
- Stats: buttons are wider, smaller text size to fit in one row (All time, etc.)
- Achievements: filter button no longer overlaps with page buttons
- Achievements: page buttons are wider
- Settings: category buttons are thinner
- Settings: changed setting buttons from 2/row to 1/row, and decreased text size (more readable and does not take up more space)
- Settings: increased size of custom colors setting area
- Notifications: configs turn into 2 rows (for consistent positioning)
- Shbook: wiki button and summon event button are smaller
- Missions: steps progress bars no longer slip into the next line, now they have an entire row of their own

-> Social section design:
- Info: Aligned text to the left
- Info: Formatted the library usage part
- Info: WGGJ mention now links to the GitHub repo
- Credits: New part, split off from Info
- Credits: Formatted credits list
- Server info: Aligned text to center and added missing space
- Social: Links now open in a new tab instead of current tab
- Social: Added 5th box with "Social media links" (linktree)
- Social: Increased size and spacing
- Social: Added small descriptions to all four
- Social: Renamed "My Games Discord Server" to "Official Balnoom Discord Server"
- Social: Renamed "Balnoom Website" to "Balnoom.com"

-> Black Market design:
- Added section backgrounds
- Reduced size of ticket buying buttons
- Buy buttons now specify whether it is an Artifact or Cosmetic
- Fixed offset on mobile

-> Bananas:
- When clicking a tree with a destroy chance of 50% or higher, a confirmation dialog now appears
- Destroy chance above 100% is now displayed as 100%

-> Joke Ads:
- Improved loading of the video files
- And if that is not enough, they will now retry every 10 seconds

-> PWA:
- Orientation is now more free (portrait - landscape)
- Going fullscreen in a minigame now (tries to) automatically switch to landscape orientation

-> Other:
- Added stats.js and quotes.js (taken from main file)
- Code and CSS cleanup
- Fixed issue with Crit clicks stat

v4.7.2
-> PWA:
- Added PWA support!
- It's like installing an app from the browser (if supported), with offline access, automatic updating & lack of browser UI
- Supported by most browsers (not Firefox PC)

-> Crash Reports:
- 5. Server feature: reporting crashes directly to the dev!
- Reporting loading crashes already existed in a primitive way, but it was temporarily disabled by a third party
- Now it's back and runs via the server (secure webhook)
- If the game crashes/freezes after loading, it will now (usually) be recognized and open up the ability for a report as well
- It now also sends more details on where the error occurs
- Details on the user are still the same (ingame name, HMS, playtime, version, likeliness of being a cheater)
- Max. 1 report in 24h from the same user, to avoid spam (or reporting the same thing multiple times in a row)
- It's not possible for reports by guests to be sent to the webhook
- Reports by both guests and users are also written into a crash_reports.txt file

-> Server:
- Added modal: Server Disconnect (lists common causes, shows reconnect time)
- Reconnect cooldown is now reset after a successful connect
- Register now says that a password must have at least 6 characters (if rejected because too short/empty)

-> Balnoom Accounts:
- Added eye button to toggle password visibility
- Improved input detection for onscreen keyboards
- Improved Reset Password modal UI (around the two password fields)

-> Achievements:
- Added Filter ability! (All, Only unlocked, Only locked, Recents, New)
- Filter is saved & is considered by pages
- Recents: shows the last 20 obtained (no pages)
- New: shows the 20 most recent Achievements added (no pages)
- Order of Achievements stays the same

- Added golden backgrounds to the info and page buttons
- Info is now split left-right, on mobile 2 rows
- Changed Achievement design (image at top, black border if locked, smaller text, even smaller if long)
- Design is no longer bound to Artifacts

-> Cosmetics:
- Changed design (thicker border, smaller text, smaller overall, bigger Banners)
- Design is no longer bound to Artifacts

-> Sidebar:
- Normal click button is no longer visible when enabled
- Empty space around said click button gets killed
- On small displays, the Artifacts are now wide and limited to 1 per row

-> Other:
- Replaced Favicon (shgabb PFP from v2.1 -> actual game logo)
- Moved and organized dozens of images with new subdirs
- Fixed Scrapyard not using its own image (Artifact Scrap instead)

v4.7.1
-> Cloud Save:
- Settings are now uploaded along with the save
- When downloading, you can choose to also load the settings (or only the save), using the new button "Load this save + settings"
- Added Cloud Save icon
- Fixed SQL issue where a cloud save doesn't get updated properly (the file does), leading to wrong info display

-> Server:
- If trying to redeem a Reward Code while not logged in, it will now tell you that's not possible
- Server info: if disconnected, it now shows time until next retry / currently retrying
- Various server backend improvements

-> Minigames:
- Added fullscreen support for all Minigames, toggled via button in top right
- This is especially useful on mobile
- "Play Minigame" text is now invisible until a CD is selected, to avoid confusion
- Fixed selected minigame text being outdated after leaving a minigame

-> Artifacts:
- New Tier X Epic Artifact: Gifted Tree (faster click CD after opening a Gift)
- Tech Collection now affects mining progress

-> Christmas Event:
- To prepare for its return in December... (or earlier for Etenv users!)
- Added Offer to buy the new Artifact (Gifted Tree) for 20 Gifts
- Updated event description to mention the Artifact
- New button design/texture
- Gift(s) contents text now uses images for currencies and is split into multiple rows

-> Custom Upgrade Colors:
- Buttons for text color now say Text instead of T (to avoid confusion with transparency)
- Aligned texts to the right
- Fixed browser-specific(?) issue that could prevent setting colors

-> Other:
- Added d0ktorek mention to Credits
- Added warning when trying to import a cut off save code (short and round length)
- Replaced "My Website / Games" with "Balnoom Website" and updated link

-> Bug fixes:
- Fixed issue with New Age achievement (working on accounts without any email)
- Fixed issue with Paranoid Nixonoid Achievement (guess I am the paranoid one)
- Fixed Import Settings saying "Custom colors imported"
- Fixed Genpoint Notification being able to show NaN%

v4.7
-> Server:
- Shgabb Clicker is the first Balnoom game/app to receive a server connection!
- This means: new features like cloud save, chatting, multiplayer are now possible to add
- Implemented the new Balnoom Account system (read below)
- The game remains playable offline, but certain things will require an internet connection
- If your client version is outdated, the server will make aware of the difference and refuse to connect
- The first set of server features in v4.7 are:
- 1. Player counter
- 2. Accounts
- 3. Cloud Save
- 4. Server-side Reward Codes

-> Balnoom Accounts:
- Instead of every game/app with server features requiring you to make a new account, the plan is to have one account for all.
- Access via button in the top right, it also shows server connection (red = disconnected, green = available)
- Register with an username and password (min. 6 characters).
- Email is optional, and you can attach it later. It is required for verification (and thus some extra features)
- The login is cached locally, we all hate the modern trend of websites not remembering your login :)
- To verify an account, a verification code is sent to the provided email. For now, it is only needed for password reset
- Account Management area includes: Logout button, button to open Cloud Save, button to start password reset
- If you forgot the password for your verified account, you can request a reset. A verification code will be sent via email.

-> Cloud Save:
- FINALLY! CLOUD SAVE IN A GAME! AFTER SO MANY YEARS!
- When logged in, you can backup the save at any time, and load it on another (or the same) device whenever desired
- When loading a save, it first shows the name, HMS, size and upload date (to avoid loading a wrong/outdated save)
- Then you can choose to load it or copy its savecode to the clipboard
- Added a Setting as a shortcut to the cloud save modal

-> Player count:
- How many players were active in the past 30 days is shown in the Info section
- Server connection status and login status are also shown there

-> Reward Codes:
- They are now stored in the database and handled via server
- From an user's POV, it should be the same as before

-> Modals:
- New feature: Modals - a new layer of showing information
- X button to close is located at the top right
- Added modal for returning players (showing profile card and giving the options to start, start muted, or change save)
- Added modal for new players (import save, reset save, or create save (*does not override existing save if there is one))
- Added modal for save creation (giving start options: sound, tutorial, player name)
- Added modal for account management (logging in, verifying, etc.)
- Added modal for Cloud Save
- Added modals for resetting password and entering new password
- Added modal for Import from file Setting

-> Tutorial:
- If not finished/skipped, the tutorial will appear again when re-opening the game (progress is saved)
- Added a new step to make the player visit the Settings
- Changed texts of most steps
- Added Goal texts (lime if completed, orange if incomplete)
- Changed background color from black to very dark blue
- Aligned text to the left
- Changed "Skip" to "Skip tutorial"
- Moved things into an own tutorial.js file

-> Quotes:
- Added 5 new Quotes (110 -> 115)
- Added Setting to disable Quotes
- The quote box is now combined with the game name above (same width)
- Long quotes get the scrolling effect (from mobile), as the width is limited now

-> Achievements:
- Added 2 new Achievements (240 -> 242)
- One for having a verified account, one for using all 5 methods of saving

-> Player Profile:
- Added 1 new PFP
- Added 1 new Banner (special)
- Both are awarded for creating and verifying an account
- Fixed issue with some cosmetics images

-> Settings:
- New Design Setting: Toggle Quotes
- New Savefile Setting: Cloud Save
- Import from file Setting now uses a modal, removed select file button from Settings area

-> Music:
- New song: Servant of the Clouds
- Music no longer starts after the first click
- Instead, it starts when using the welcome modal's Start button (Start muted or clicking the modal away do not start music)
- Improved music loading on start

-> Server (technical details): 
- Server uptime is not guaranteed (but it should be >99%)
- The server commands, database commands & more are documented (code/online/SERVER_DOC.md)
- If, for whatever reason, the official server permanently closes, community-run servers become fully permitted, and can be setup with the documentation and some experience. Stop killing games!
- schema.sql and .env.example are available

-> Other:
- Another attempt at fixing random crashes during loading
- Converted patch_notes.txt to PATCH_NOTES.md
- Fixed issue with Currencies help button
`.split("\n");

// turn text into array (per line) and remove the first blank line
currentPatchNotes.splice(0, 1);



// used for credits and modals
const legalLinks =
    `<a href="LICENSE.md" target="_blank">License</a> - 
<a href="TOS.md" target="_blank">Terms of Service</a>- 
<a href="PRIVACY.md" target="_blank">Privacy Policy</a>
`;

const legalOwner = `©2023-2026 Balnoom / Schrottii`;

function generatePatchNotes() {
    // game title at very top of the page, does not include version title
    ui.gameTitle.innerHTML = cImg("shgabb") + "   Shgabb Clicker v" + gameVersion + (BETA.isIndev ? "-dev" : "") + "   " + cImg("shgabb");

    // render the patch notes, start with current version name
    let patchNotesText = "<b>Version v" + gameVersion + (versionTitle != "" ? " " + versionTitle : "") + ":</b>";
    for (let line of currentPatchNotes) {
        if (line.substr(0, 1) == "v") patchNotesText += "<br /><br /><br /><b>Version v" + line.substr(1) + ":</b>";
        else patchNotesText += "<br />" + line;
    }

    ui.patchNotes.innerHTML = patchNotesText;
}

function resizePatchNotes() {
    // at the bottom there is a slider to resize patch notes
    ui.patchNotes.style.fontSize = ui.patchNotesSizeSlider.value + "px";
}

// BETA - easier debugging
// ?replace with env?
var BETA = {};
Object.defineProperty(BETA, 'isIndev', {
    value: window.location.toString().includes("localhost") && false,
    writable: false,
    enumerable: true,
    configurable: false
});