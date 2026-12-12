import { useEffect, useState } from 'react'

export interface DocsVersionEntry {
  version: string
  date: string
  path: string
}

export interface DocsVersionsManifest {
  latest: string
  versions: DocsVersionEntry[]
}

const CURRENT_VERSION = __APP_VERSION__

export function useDocsVersions() {
  const [manifest, setManifest] = useState<DocsVersionsManifest | null>(null)

  useEffect(() => {
    // Always ask the server: a copy from before a release would call the new version older.
    fetch('/react-tailwind/versions.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: DocsVersionsManifest | null) => setManifest(data))
      .catch(() => setManifest(null))
  }, [])

  // The server's own cache can still lag a release by some minutes, so compare rather than match.
  const isLatest =
    !manifest || CURRENT_VERSION.localeCompare(manifest.latest, 'en', { numeric: true }) >= 0

  return {
    currentVersion: CURRENT_VERSION,
    latestVersion: isLatest ? CURRENT_VERSION : manifest.latest,
    versions: manifest?.versions ?? [],
    isLatest,
  }
}
