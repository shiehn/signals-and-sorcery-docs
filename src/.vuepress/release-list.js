// The release notes of this site, newest first, from public/downloads.json, which every release renews.
const SYSTEMS = { mac: 'macOS', windows: 'Windows', linux: 'Linux' };
const NOTES = /^https:\/\/signalsandsorcery\.com(\/release-notes\/[\w.-]+\.html)$/;

export function releaseNotes(manifest) {
    return (manifest?.versions ?? []).flatMap(({ version, date, downloads, releaseNotesUrl }) => {
        const link = NOTES.exec(releaseNotesUrl)?.[1];
        const systems = Object.keys(SYSTEMS).filter((os) => downloads?.[os]).map((os) => SYSTEMS[os]);
        return link ? [{ version, date: String(date).slice(0, 10), systems, link }] : [];
    });
}

/** The newest notes of each system, for the menu. */
export function currentNotes(manifest) {
    const all = releaseNotes(manifest);
    return Object.values(SYSTEMS).flatMap((system) => {
        const newest = all.find(({ systems }) => systems.includes(system));
        return newest ? [{ text: `${newest.version} release notes (${system})`, link: newest.link }] : [];
    });
}
