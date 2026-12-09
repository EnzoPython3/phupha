# Phupha

Phupha (isiZulu for "dream") turns a year of dreams into one AI recap, rooted in Southern African dream traditions. It is built for the Netlify Unwrapped hackathon, theme "Year in review".

**Try it: [phupha-dreams.netlify.app](https://phupha-dreams.netlify.app)** (no login needed, tap "Try it with sample dreams")

![A year recap in Phupha, showing recurring themes, symbol of the year, emotional arc and dream of the year](docs/recap.png)

## What it does

- **Year recap:** reads your dreams from the latest year and finds your recurring themes, symbol of the year, emotional arc and dream of the year.
- **Dream reading:** explains one dream's symbols, feelings and cultural context.
- **Import:** brings in your dreams from [Amaphupho](https://www.amaphupho.co.za), the dream journal Phupha was made to go with.
- **Journal:** lets you type in dreams yourself.

## Bring in your Amaphupho dreams

![The Phupha start screen with three steps: get your dreams, choose the file, see your recap](docs/start.png)

1. Sign in to Amaphupho, open your settings and tap "Download my data".
2. In Phupha, tap "Choose my file" and pick that file.
3. Your recap starts by itself.

## How it uses Netlify

| Netlify feature | What it does here |
| --- | --- |
| AI Gateway | Gives both functions access to Claude, with no AI key to set up or store |
| Functions | `interpret` reads one dream; `year-recap` reads up to 60 and checks the AI's answer before sending it back |
| Hosting | Serves the app and routes `/api/*` to the functions |

## Privacy

- There are no accounts and no database.
- Imported and sample dreams are kept in `sessionStorage` and disappear when you close the tab.
- Dreams you type are kept in `localStorage` until you delete them.
- The Amaphupho file is opened in your browser and never uploaded. Phupha keeps each dream's words, title and date, and ignores everything else in the file.
- Dreams go to the AI only to make a recap or a reading.

A reading is a reflection, not a prediction or medical advice.

## Run it yourself

You need Node.js, the [Netlify CLI](https://docs.netlify.com/cli/get-started/) and a Netlify site of your own with AI Gateway available.

```sh
git clone https://github.com/EnzoPython3/phupha.git
cd phupha
npm install
netlify link
netlify dev
```

If the AI calls fail, deploy the site to production once: that switches AI Gateway on.

| Command | What it does |
| --- | --- |
| `npm run build` | Checks types and builds the app |
| `npm run lint` | Runs Oxlint |

## Where things are

```
netlify/functions/   The two AI functions
src/pages/           Journal and start screen, dream reading, year recap
src/components/      Import steps, dream cards, recap and reading layouts
src/lib/             Dream storage, Amaphupho import, API calls
```

Built with React, TypeScript, Vite and Tailwind CSS.
