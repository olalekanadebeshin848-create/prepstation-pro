// src/utils/keys.js

// Public key embedded inside the app bundle (ECDSA NIST P-256 / prime256v1).
// Safe to distribute openly inside Android APK, iOS IPA, Web, and Electron Desktop:
// a public key can ONLY verify genuine licenses—it can NEVER forge them!
// The matching private signing key lives ONLY in the offline admin activator outside this repo.
export const PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEKbvCQNGnvXYozs73oxraNsGADnqu
Earq0HDuxOxEzw3nfqpi+DgpIvW0AuJ0WPiVkDRdaDh7DlEw/MY5gtoNPA==
-----END PUBLIC KEY-----`;
