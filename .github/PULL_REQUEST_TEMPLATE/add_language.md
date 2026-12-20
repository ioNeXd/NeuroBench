## New Language / Translation Update

- **Locale code** (e.g. `es-ES`, `fr-FR`, `de-DE`):
- **Native language name** (e.g. `Español`, `Français`):

### Checklist

- [ ] Copied base schema from `src/core/i18n/en-US.ts` and preserved all `{placeholders}`
- [ ] Provided at least 60 unique words in `verbalWords`
- [ ] Provided at least 12 natural sentences in `typingSentences`
- [ ] Registered the new locale in `src/core/i18n/index.ts`
- [ ] Ran `npm run lint` and `npm test` locally with 100% passing i18n parity tests
