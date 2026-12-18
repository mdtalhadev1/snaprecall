import type { GalleryImageInput } from '../types/screenshot';

/**
 * TRACK 2 — Modular Gallery Adapter
 * v1: Universal Photo Picker, Folder Picker & Drag-and-Drop (0% cloud upload).
 * v2 Expansion Hooks: Chrome showDirectoryPicker() & Capacitor Android READ_MEDIA_IMAGES.
 */
export async function pickPhotosFromDevice(): Promise<GalleryImageInput[]> {
  // TODO (Track 2): Implement universal <input type="file" multiple accept="image/*"> picker
  return [];
}

export async function pickFolderFromDesktop(): Promise<GalleryImageInput[]> {
  // TODO (Track 2): Implement <input type="file" webkitdirectory accept="image/*"> folder picker
  return [];
}
