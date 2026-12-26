# Portfolio

A personal website for electronics and code projects, certificates and achievements. It has no database: every entry is a small file in this repository.

| Folder | What it is | When to change it |
|---|---|---|
| `content/` | Projects, certificates, profile and photos | Through the forms at https://app.pagescms.org |
| `ui/` | Everything visitors see: layout, colours, fonts, motion | When you want a new look |
| `engine/` | Checks the content, prepares photos, builds the site | Normally never |

`ui/` gets its content from one call, `Portfolio.load()`. See [docs/UI-GUIDE.md](docs/UI-GUIDE.md).

## Add a project or certificate
1. Open https://app.pagescms.org and choose this repository.
2. Open **Projects** or **Certificates**, add an entry, fill in the form and save.
3. The website updates by itself after the checks pass. Progress is in the **Actions** tab.

If an entry has a problem, the website stays on its last good version and the Actions tab names the file to fix. Photos can be JPG, PNG or WebP (not HEIC).

This repository is public, and so is its history. Hide ID numbers and private details before uploading. The website removes GPS data from photos, but the original upload here keeps it.

## Run it on a computer
Needs Node.js 22 or newer: `npm install`, then `npm run preview`.

## First-time setup
In **Settings → Pages**, set **Source** to **GitHub Actions**.
