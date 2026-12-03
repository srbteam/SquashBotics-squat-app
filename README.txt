Squat app (installable web app), v6

DEPLOY
Put every file and folder here online over HTTPS at the same place as before (GitHub Pages repo SquashBotics-squat-app):
upload/replace all files, keep the folders clips/, skel/ and icons/. All links are relative, so it works under the
/SquashBotics-squat-app/ sub-path. On iPhone: open the address in Safari, Share, Add to Home Screen.
Phones that already installed the app get the new version by themselves: sw.js has a new cache name on every build,
the new worker takes over at once, and an open app shows "New version, reloading" and reloads.
After the first open, every screen works offline (posters, 3D skeletons and clips are cached in the background).

SCREENS (same file names as before)
01-play  02-swings  03-feedback  04-squat  05-lab  06-profile (new, from the person button at the top right of every screen)

WHAT IS REAL
- Squat's call, "Squat knew", "called right", "times it was fooled": v5 shot-call predictions, held out
  (each session called by a model that never saw it), made 50 ms before the stored contact time; 25 ms shown where it
  changes its mind. On 4 clips the real hit came earlier than that time: the app gives the true lead (or says the call came
  after the hit and does not count as an early read).
- Racket speed reads "at least N m/s" where the racket was blurred and the value is the lower bound from the ball.
- The Lab draws the racket faint where no camera confirmed it (data/racket_seen.json).
- Lab model numbers (v5 against v4, by call time, confusion, by family, per session, caveats): data/session.json.
- Clips, posters, swing measurements and 3D skeletons: data/shots.json, clips/, skel/ (see build.json for what was present).
- Feedback cards: data/session.json "feedback" (counts are real counts of the sessions).

PLACEHOLDERS (labelled in the app)
- Squat screen is a preview, labelled on screen: battery, Jetson temperature, Wi-Fi and "Connected" are example values;
  Start drill, the drive pad and the side buttons show "Not connected in this preview".
- Play screen is labelled "Replay": it replays recorded clips.
- The data covers several players (6 sessions), so Feedback says "Squat was fooled", not "you".
- Profile and Sign in (07-signin): there is no server. Sign-in asks for a name and email and marks the phone as signed in;
  no password, nothing is sent anywhere, and the page says so. The "account" is stored on the phone only (localStorage).

REBUILD
python3 /tmp/claude-0/app/work/app/build.py      (reads /tmp/claude-0/app/data, writes this folder)
