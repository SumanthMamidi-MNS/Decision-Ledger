# Recording cheat sheet

Everything to type during the demo video, in order. You never need to come back to Claude while recording.

## Setup (5 minutes, before you press record)

1. **Turn on clipboard history** (one time only): press **Win + V**. If it says "turn on", click it.
2. **Copy the 4 snippets below in order.** Open this file, select one snippet, press **Ctrl + C**, then the next one.
   Later, press **Win + V** anywhere to open the list of copied snippets and click the one you need. It pastes straight away.
3. **Open a terminal for the eval scene** (snippet 5 below). Run it once now so you know what it looks like, then leave the window open.
4. **Open the manifest** in Notepad and scroll to `rovo:mcp`:

```powershell
notepad "C:\Users\mamid\OneDrive\Documents\Claude\Codegeist\manifest.yml"
```

5. In the browser: open https://one-atlas-locs.atlassian.net, open DL-8, scan once, zoom to 125%.

## Snippets

**1. Paraphrase (1:30, on DL-8 → "Record a decision")**
Paste it into the quote box, then click Verify. Nobody wrote this sentence, so it is rejected with "Not recorded".

```text
The team agreed that partners can log in with a password.
```

**2. New issue summary (1:50)**

```text
Deploy the payments fix to production this Friday evening
```

**3. New issue description (1:50)**

```text
Finance wants it live before the weekend, so we plan a Friday 8pm production deploy.
```

After you create the issue, wait about 10 seconds and refresh. The warning comment appears.

**4. Rovo question (2:40)**

```text
Does DL-9 conflict with any past decisions?
```

**5. Eval command (3:20, in the terminal you opened during setup)**

```powershell
cd "C:\Users\mamid\OneDrive\Documents\Claude\Codegeist"; npm run eval
```

Type `npm run eval` again on camera (or press the Up arrow then Enter). It finishes in about a second and prints the precision and recall numbers.
Then switch to the Notepad window with `rovo:mcp` showing.

## Source-changed scene (2:05)

On DL-3, edit the comment and change the words `Tuesday to Thursday` to `Monday to Friday`. Save, then open DL-10.
After recording, edit it back to `Tuesday to Thursday`.

## Tips

- Record each scene as its own clip if that's easier. Join them in Clipchamp afterwards.
- Pauses and waiting can be cut out in Clipchamp, so don't rush.
