# Contributing Translations to NeuroBench

NeuroBench is 100% static and built with a strongly typed, modular localization system. Community contributions for new languages (e.g., Spanish `es-ES`, French `fr-FR`, German `de-DE`, Japanese `ja-JP`) are very welcome!

## How to Add a New Language (5 Steps)

1. **Duplicate the base English locale**
   - Copy `src/core/i18n/en-US.ts` to `src/core/i18n/<locale-code>.ts` (for example, `src/core/i18n/es-ES.ts`).
2. **Translate UI, accessibility, theme, and test keys**
   - Translate all navigation, hub, circuit, evolution, account, theme, and 24-benchmark copy keys.
   - Keep every `{placeholder}` intact (e.g., `{count}`, `{score}`, `{name}`, `{current}`, `{total}`).
   - Keep button and tab labels concise so single-line controls never wrap on mobile viewports.
   - Preserve clear, descriptive `aria-label` strings for screen-reader accessibility.
3. **Localize linguistic game content**
   - `verbalWords`: Provide at least 60 distinct, common everyday words in your language (no duplicates).
   - `typingSentences`: Provide at least 12 natural, well-punctuated sentences in your language for the Typing Speed benchmark.
   - `stroopColors`: Translate the 4 color names (`cyan`, `amber`, `emerald`, `rose`) cleanly.
4. **Register the locale**
   - Import your dictionary in `src/core/i18n/index.ts` and add it to the `SUPPORTED_LOCALES` registry with its locale code, native label, and HTML `lang` attribute.
5. **Run automatic parity validation**
   ```bash
   npm run lint
   npm test
   ```
   The automated Vitest suite verifies 100% key parity, placeholder parity, minimum word/sentence bank size, and zero duplicate words across all locales. When you open a Pull Request using the `add_language.md` template, GitHub Actions runs these exact checks automatically.
