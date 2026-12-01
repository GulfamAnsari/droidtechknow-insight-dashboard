# Project architecture rules

- Add standalone tools as protected nested routes inside `DashboardLayout` and expose them as dashboard tiles, so app discovery and navigation stay consistent.
- Keep Text Editor documents client-only in browser local storage and use the `@tiptap/react` editor, so the requested editing and persistence need no backend dependency.