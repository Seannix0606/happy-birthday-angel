# Birthday site 🎂

A small static birthday page: greeting with confetti, a photo collage, a "what do you want for dinner?" picker, and a gift-box surprise note. Plain HTML/CSS/JS with no build step and no external requests (no CDNs, fonts or trackers).

## Change her name (and other personal bits)

Open **`config.js`** and edit:

| Setting | What it does |
|---|---|
| `herName` | Name in the big greeting, the dinner ticket and the footer |
| `fromName` | Your name, used to sign the note |
| `myPhone` | Optional. Your number with country code (`"+15551234567"`). Adds a **Text it to me** button that opens her Messages app with her dinner pick already typed in |
| `surpriseNote` | The love note revealed when she taps the present |
| `dinnerOptions` | The dinner cards: emoji, name and a short line for each. A "Your choice" card where she types her own pick is always added last |

## Photos

Photos live in **`images/`**. They're listed in **`photos.js`** in the order they appear.

To add, remove or replace photos:

1. Put the image files (`.jpg`, `.png`, `.webp` and so on) in `images/`. Any filenames work.
2. In PowerShell, from this folder, run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File update-photos.ps1
   ```

   That rewrites `photos.js` to list every image in `images/`, sorted by filename. You can also edit `photos.js` by hand to change the order.

Tip: phone photos are often 3 to 9 MB. Smaller files (around 1600 px on the long side) load much faster on her phone. The nine photos already in `images/` were shrunk this way, with location and other metadata removed.

## Run it locally

Double-click `index.html`. Everything except the **Copy** button works straight from the file. Some browsers block clipboard access on `file://` pages, so for a full test, serve the folder instead:

```powershell
python -m http.server 8000
```

Then open http://localhost:8000.

## How she sends you her dinner choice

Nothing is sent anywhere automatically. After she locks in her choice, she gets:

- **Send it to me**: the phone's own share sheet (on phones that support it). She picks the app and the person herself.
- **Text it to me**: shows only if you set `myPhone`. It opens her SMS app with the message ready to send.
- **Copy**: copies the message so she can paste it anywhere.

## Deploy for free

⚠️ Anyone with the link will be able to see the photos. A public GitHub repo also makes the photos visible to anyone who browses the repo.

**Netlify Drop (easiest, can be private-ish):** go to https://app.netlify.com/drop and drag this whole folder onto the page. You'll get a random URL to send her.

**GitHub Pages:**

```powershell
gh repo create birthday-site --public --source . --push
```

Then on GitHub go to **Settings → Pages → Deploy from branch → `main` / root**. The site appears at `https://<your-username>.github.io/birthday-site/` after about a minute. (Free GitHub Pages needs a public repo.)
