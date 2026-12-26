# Changing the UI

Work only inside `ui/`. You can edit it or replace the whole folder; content, forms and publishing keep working.

- `ui/style.css`: colours are the variables at the top, then one block per section
- `ui/app.js`: page layouts and motion
- `ui/index.html`: the outer page
- `ui/fonts/`: the font files

## The connector

Load `connect.js` before your own script. The build adds that file for you.

```html
<script src="connect.js"></script>
<script>
  Portfolio.load().then(({ profile, projects, certificates }) => { /* draw the page */ });
</script>
```

Every field below is always present. Empty text is `''` and an empty list is `[]`.

**profile**: `name`, `fullName`, `role`, `tagline`, `intro`, `about`, `now`, `heroImage`, `aboutImage`, `email`, `github`, `linkedin`, `cv`, `sampleNote`, `skills` (list of `{ group, items }`), `timeline` (list of `{ year, title, detail }`)

**projects** (already sorted): `id`, `title`, `category`, `year`, `summary`, `featured`, `order`, `cover`, `gallery`, `problem`, `built`, `role`, `challenge`, `result`, `parts`, `code`, `video`

**certificates** (newest first): `id`, `title`, `issuer`, `date`, `type`, `file`, `link`

Image and file values are ready-to-use addresses. Treat all text as text: escape it, or set it with `textContent`.

## Rules
1. Keep `ui/index.html`, with a `<title>` and a description tag. The build fills them in.
2. Use relative addresses (`style.css`, not `/style.css`).
3. Do not name anything in `ui/` `connect.js`, `data` or `media`.

A new field needs three small edits: `.pages.yml` (the form), `engine/schema.mjs` (the contract), then `ui/`.
