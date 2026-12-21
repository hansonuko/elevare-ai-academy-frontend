/**
 * Cloudinary delivery URL builders for lesson video. Previously just plain delivery
 * (`/video/upload/<id>.mp4`, no transformations) — see docs/03-build-phases.md Phase 2 notes.
 *
 * `sp_auto` is Cloudinary's auto-selected adaptive bitrate streaming profile: it serves an
 * HLS manifest with multiple renditions and lets the player switch quality to match the
 * viewer's bandwidth, rather than one fixed-bitrate file. `so_auto` picks Cloudinary's
 * "best moment" frame for an auto-generated poster thumbnail instead of always using frame 0.
 */

export function getCloudinaryHlsUrl(cloudName: string, assetId: string): string {
  return `https://res.cloudinary.com/${cloudName}/video/upload/sp_auto/${assetId}.m3u8`;
}

export function getCloudinaryProgressiveUrl(cloudName: string, assetId: string): string {
  return `https://res.cloudinary.com/${cloudName}/video/upload/q_auto,f_auto/${assetId}.mp4`;
}

export function getCloudinaryPosterUrl(cloudName: string, assetId: string): string {
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_auto,q_auto,f_auto/${assetId}.jpg`;
}
