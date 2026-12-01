# Full-featured Text Editor

Expand the Text Editor into a responsive writing workspace built with the npm `@tiptap/react` package and its compatible extension set.

## Features
- Manage multiple local documents: create, rename, duplicate, delete, search, and switch between them.
- Autosave documents in browser local storage and restore them after reload, with a clear save status.
- Add rich editing controls for headings, inline styles, alignment, lists and checklists, links, quotes, code, tables, and images.
- Export a document as HTML or plain text and show live word and character counts.

## Technical details
- Upgrade Tiptap React, StarterKit, and selected extensions together to a matching current major version.
- Keep all data client-side; handle unavailable or full local storage with a visible save warning.
- Preserve the protected `/text-editor` route and dashboard app tile, and update the project architecture note for multi-document local storage.
