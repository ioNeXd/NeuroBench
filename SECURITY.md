# Security & Privacy Policy

## Privacy-by-Design Architecture

**NeuroBench** is engineered as a **100% static client-side web application**:

- **Zero Backend / Zero Telemetry**: No cognitive scores, user profiles, keystrokes, or analytics are ever transmitted to external servers.
- **Local-Only Persistence**: User preferences (display name, language, theme, typography mode, audio setting) and performance history live exclusively in the user's browser via first-party Cookie (`nb_account_v1`) and `localStorage` (`nb_vault_v1`).
- **User Control**: Users can export their full JSON backup or permanently erase all stored records at any time from the **Account** view.
- **No Secrets or API Keys**: The static production bundle contains no private credentials, tokens, or third-party tracking scripts.

---

## Client-Side Data Hygiene

- Imported JSON backups are structurally validated and sanitized before merging into the local vault.
- All user-provided strings (such as account display name) are rendered through React's safe JSX escaping and HTML5 Canvas text primitives without `dangerouslySetInnerHTML`.
- Cookie serialization is bounded in payload size and uses secure attributes (`SameSite=None; Secure; Partitioned` on HTTPS, `SameSite=Lax` on local HTTP).

---

## Reporting a Vulnerability

If you discover a security issue (for example, an XSS vector, unsafe JSON deserialization, or supply-chain vulnerability in build dependencies):

1. **Do not** disclose the vulnerability in a public issue before a fix is available.
2. Open a private security advisory via GitHub's **Security -> Advisories -> Report a vulnerability** tab (or contact the repository maintainers directly).
3. Include clear reproduction steps, affected file paths, and impact assessment.

We aim to acknowledge reports within **48 hours** and release a patched static build promptly.
