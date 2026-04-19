/** Public folder asset paths; try double-extension first (user-exported names like *.jpg.jpg). */
export function sceneBgCandidates(sceneId: string): string[] {
  return [`/bg/${sceneId}.jpg.jpg`, `/bg/${sceneId}.jpg`, `/bg/${sceneId}.jpeg`, `/bg/${sceneId}.png`];
}

export function clueImageCandidates(clueId: string): string[] {
  return [`/clues/${clueId}.jpg.jpg`, `/clues/${clueId}.jpg`, `/clues/${clueId}.jpeg`, `/clues/${clueId}.png`];
}
