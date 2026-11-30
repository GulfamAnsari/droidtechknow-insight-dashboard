# Text Editor sub-app

Add a protected Text Editor page reachable from the existing app list. Use the already-installed TipTap rich-text editor with a compact formatting toolbar, and automatically persist the document in browser local storage so it remains after refreshes.

## Technical details
- Add a dedicated page and a protected `/text-editor` route.
- Add a Text Editor tile to the dashboard app grid.
- Use TipTap StarterKit, which is already installed; no new library or backend is needed.
- Load saved content on open and update local storage as the document changes.
