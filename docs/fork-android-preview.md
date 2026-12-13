# Fork Android preview

This fork has an opt-in Vietnamese **Beta** UI. Untranslated strings remain
English. It does not change the production API locale enum or request a new
server deployment.

The standalone preview is built with `LANGX_FORK_ANDROID=1` and targets
`https://api.langx.io` (the upstream production endpoint). The app is called
LangX Dev, with Android application ID `io.github.kd40000_dot.langx.dev`.
Official OTA updates, verified app links, Wear OS packaging and official
Firebase/Maps configuration are omitted. Expo Observe is excluded from both the standalone Metro bundle and native
Android autolinking: without an EAS project ID its native OnCreate handler
throws before the interface registers. The JavaScript substitution alone
was insufficient (Alpha 2 reproduced the same error). CI modifies only its
preview checkout's package manifest after dependency installation, verifies
the resolved module list and checks the compiled APK's DEX files before
signing. The upstream dependency and production build are unchanged. The original authentication URL
schemes are retained because the production server trusts them; if the official
app is installed, an OAuth callback may open the wrong app. Device tests are
required. Push, Maps, billing and store links are not validated for this fork.

## Build and signing

Enable GitHub Actions on this fork. The Fork Android preview workflow runs on
pushes to the Vietnamese feature branch; it runs the Vietnamese test suite
and mobile typecheck, then generates and assembles a standalone Android release.
The preview targets ARM64 phones only, uses a persisted Gradle cache and two
Gradle workers, and disables code minification and resource shrinking. The
assembly step is limited to 45 minutes; the entire job to 60 minutes. The
production config retains its normal optimization settings.
The preview configures a 6 GiB Gradle heap, 2 GiB Gradle Metaspace limit,
2 GiB Kotlin heap, and 1 GiB Kotlin Metaspace limit. Both JVMs exit on memory
exhaustion. The workflow fails early on undersized runners and does not retry
memory failures as dependency errors. Release lint analysis is deferred for
this temporary APK only; it must be run independently before a production
release. Type checking and Vietnamese regression tests remain mandatory.

For this initial test only, the runner generates a temporary PKCS12 key, signs
the APK, verifies its signature and uploads the APK and SHA-256 checksum. No
repository secrets are required. The key is deleted after signing. Each run
has a different signature: uninstall the temporary preview before installing
another run or a permanently signed build. The official app is unaffected.

The workflow does not publish to Expo or Play. The upstream production build
configuration is unchanged when the fork flag is absent. This pipeline is not
validated until a real runner succeeds.
