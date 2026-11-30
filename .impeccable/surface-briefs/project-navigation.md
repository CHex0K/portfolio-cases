# Project navigation

- Request: a translucent right-side topic list, automatically expanded for the current case, with stronger current-location text.
- Content: eight topics and all 47 cases from the existing registry. Short sidebar labels retain full project titles as tooltips.
- Layout: a 228px overlay at widths of at least 1440px, a wider compact panel below that threshold. It may cover content, reserves no space and changes no case geometry.
- Hover: starts hidden. A fine hover pointer entering the rightmost 72px reveals it without moving focus. It stays open across the panel and its 18px edge gap, then hides 180ms after leaving. Pointer exit into an iframe and browser blur also dismiss it. The current section name remains visible above the list, including while collapsed. It also acts as the launcher.
- Touch and keyboard: The visible section-name launcher works for touch and keyboard. Touch uses outside-click dismissal and closes after anchor selection. Keyboard focus within the list keeps it open; Escape returns focus to the launcher.
- State: current topic expands automatically; its heading and active case gain opacity. A topic hub highlights its own heading. Other groups can be opened manually until the location changes.
- Tracking: cached page geometry follows native scrolling, case paging, direct links, resize and theme changes. Reading position uses the first quarter of the viewport, capped at 180px. The contact section remains current at the document bottom.
- Appearance: Manrope, a fine vertical rule, a subtle translucent scene-colored ground, restrained blur and no large opaque desktop card. Current text uses full opacity; neighboring text remains subdued. The palette follows each scene.
- Input: semantic anchors, disclosure buttons, visible keyboard focus, aria-current and aria-expanded. Wheel movement over the menu drives ordinary page scrolling or the same one-case paging as the rest of the site. Short panels retain touch, keyboard and scrollbar access to their internal overflow. Native modal dialogs suspend the navigation.
- Motion: a short opacity/8px entrance and 180ms exit grace, with transitions disabled for reduced motion. During the existing binary opening the rail waits for the settled composition; user input still preempts the opening.
- Evidence: `.impeccable/review/project-navigation/scroll-label-qa.json`, screenshots at 1920, 1440, 1366 and 390px, plus the existing topic and hero regressions. No source document, video or product screenshot text changed.
- Provenance: `assets/project-navigation.json`.
