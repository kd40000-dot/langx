# Fork Android preview

This fork has an opt-in Vietnamese **Beta** UI. Untranslated strings remain
English. It does not change the production API locale enum or request a new
server deployment.

The standalone preview is built with `LANGX_FORK_ANDROID=1` and targets
`https://api.langx.io` (the upstream production endpoint). The app is called
LangX Dev, with Android application ID `io.github.kd40000_dot.langx.dev`.
Official OTA updates, verified app links, Wear OS packaging and official
Firebase/Maps configuration are omitted. The original authentication URL
schemes are retained because the production server trusts them; if the official
app is installed, an OAuth callback may open the wrong app. Device tests are
required. Push, Maps, billing and store links are not validated for this fork.

## Build and signing

Enable GitHub Actions on this fork. The Fork Android preview workflow runs on
pushes to the Vietnamese feature branch; it runs the Vietnamese test suite
and mobile typecheck, then builds only if all four repository secrets exist.

Generate and back up a dedicated PKCS12 keystore locally; never commit it.
Set these repository Actions secrets:

- LANGX_KEYSTORE_BASE64: base64-encoded keystore bytes
- LANGX_KEYSTORE_PASSWORD: keystore password
- LANGX_KEY_ALIAS: alias
- LANGX_KEY_PASSWORD: private key password (same as store password for PKCS12)

The workflow assembles a standalone Android release and signs it with the
configured key, verifies the signature and uploads the APK and SHA-256 checksum.
It does not publish to Expo or Play. The upstream production build configuration
is unchanged when the fork flag is absent. This pipeline is not validated
until a real runner succeeds.
