// electron-app/main/license/keys.js
// ─────────────────────────────────────────────────────────────────────────────
// Identical ECDSA P-256 PUBLIC key as src/utils/keys.js. Safe to ship in the
// desktop bundle — it can only VERIFY activation keys, never generate or forge them.
// The private signing key NEVER leaves the offline Admin Activator.
// ─────────────────────────────────────────────────────────────────────────────

const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEKbvCQNGnvXYozs73oxraNsGADnqu
Earq0HDuxOxEzw3nfqpi+DgpIvW0AuJ0WPiVkDRdaDh7DlEw/MY5gtoNPA==
-----END PUBLIC KEY-----`;

module.exports = { PUBLIC_KEY_PEM };
