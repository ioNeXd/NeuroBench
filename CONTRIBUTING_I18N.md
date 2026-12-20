# Contributing Translations to NeuroBench / Contribuindo com Idiomas

NeuroBench is 100% static and built with a strongly typed, modular localization system. Community contributions for new languages (e.g., Spanish `es-ES`, French `fr-FR`, German `de-DE`, Japanese `ja-JP`) are very welcome!

## How to Add a New Language (5 Steps)

1. **Duplicate the base English locale**
   - Copy `src/core/i18n/en-US.ts` to `src/core/i18n/<locale-code>.ts` (for example, `src/core/i18n/es-ES.ts`).
2. **Translate UI keys**
   - Keep every `{placeholder}` intact (e.g. `{count}`, `{score}`, `{name}`).
   - Keep button labels concise so single-line controls never wrap on mobile screens.
3. **Localize linguistic game content**
   - `verbalWords`: Provide at least 60 distinct, common everyday words in your language (no duplicates).
   - `typingSentences`: Provide at least 12 natural, well-punctuated sentences in your language for the Typing Speed benchmark.
   - `stroopColors`: Translate the 4 color names (`cyan`, `amber`, `emerald`, `rose`) cleanly.
4. **Register the locale**
   - Import your dictionary in `src/core/i18n/index.ts` and add it to the `SUPPORTED_LOCALES` registry with its code, native label, and HTML `lang` attribute.
5. **Run automatic parity validation**
   ```bash
   npm run lint
   npm test
   ```
   The automated Vitest suite checks 100% key parity, placeholder parity, minimum word/sentence bank size, and zero duplicate words. When you open a Pull Request, GitHub Actions runs these exact checks automatically!

---

## Como Adicionar um Novo Idioma (PT-BR)

1. Copie `src/core/i18n/en-US.ts` para `src/core/i18n/<codigo>.ts` (ex.: `es-ES.ts`).
2. Traduza todas as chaves preservando variáveis como `{count}` e `{score}`.
3. Traduza os bancos linguísticos dos jogos (`verbalWords` com pelo menos 60 palavras únicas, `typingSentences` com pelo menos 12 frases naturais e `stroopColors`).
4. Registre o idioma em `src/core/i18n/index.ts` na lista `SUPPORTED_LOCALES`.
5. Execute `npm run lint` e `npm test` antes de abrir o Pull Request — a pipeline do GitHub Actions validará automaticamente 100% das chaves.
