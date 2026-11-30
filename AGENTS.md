# Project architecture rules

- Add standalone tools as protected nested routes inside `DashboardLayout` and expose them as dashboard tiles, so app discovery and navigation stay consistent.
- Keep the Text Editor client-only: use the existing TipTap package and browser local storage, matching the requested local persistence without introducing a backend dependency.