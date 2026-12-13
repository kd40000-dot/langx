"""Fail closed if a standalone preview still packages Expo Observe."""
import sys
import zipfile

with zipfile.ZipFile(sys.argv[1]) as archive:
    dex_files = [
        name for name in archive.namelist()
        if name.startswith("classes") and name.endswith(".dex")
    ]
    assert dex_files, "APK has no Android DEX files"
    for name in dex_files:
        data = archive.read(name)
        for marker in (b"Lexpo/modules/observe/", b"expo.modules.observe.ObserveModule",
                       b"Project ID is required to send observability metrics"):
            if marker in data:
                raise SystemExit(f"Expo Observe remains in {name}: {marker!r}")
    for name in archive.namelist():
        if name.startswith("lib/") and "observe" in name.lower():
            raise SystemExit(f"Unexpected observability native library: {name}")
    assert "assets/index.android.bundle" in archive.namelist(), "Embedded JS bundle missing"
print("APK contains an embedded JS bundle and no Expo Observe native classes")
