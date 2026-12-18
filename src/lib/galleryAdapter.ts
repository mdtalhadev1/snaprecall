import { Capacitor, registerPlugin } from '@capacitor/core';
import type { GalleryImageInput } from '../types/screenshot';

interface NativeScannedItem {
  filename: string;
  mimeType: string;
  capturedAt: number;
  base64: string;
}

interface ScreenshotsScannerPluginApi {
  scanScreenshots(options?: {
    mode?: 'screenshots' | 'all';
    limit?: number;
  }): Promise<{ items: NativeScannedItem[]; count: number }>;
}

const ScreenshotsScanner = registerPlugin<ScreenshotsScannerPluginApi>('ScreenshotsScanner');

export function isNativeAndroidApp(): boolean {
  try {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  } catch {
    return false;
  }
}

function base64ToFile(base64: string, filename: string, mimeType: string, lastModified: number): File {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mimeType || 'image/png', lastModified });
}

/**
 * Native Android APK Gallery Scanner:
 * Requests Android READ_MEDIA_IMAGES permission and automatically reads the phone's
 * Screenshots folder (or entire gallery) directly on-device.
 */
export async function scanAndroidScreenshots(
  mode: 'screenshots' | 'all' = 'screenshots',
  limit = 40
): Promise<GalleryImageInput[]> {
  if (!isNativeAndroidApp()) return [];
  const res = await ScreenshotsScanner.scanScreenshots({ mode, limit });
  const items = res?.items ?? [];
  return items.map((item) => {
    const file = base64ToFile(item.base64, item.filename, item.mimeType, item.capturedAt);
    return {
      file,
      sourceName: item.filename,
      capturedAt: item.capturedAt || Date.now(),
    };
  });
}

/**
 * TRACK 2 — Modular Gallery Adapter (Zero Cloud Upload!)
 * v1: Universal Photo Picker (iOS/Android/Desktop), Desktop Folder Picker & Drag-and-Drop.
 * v2 Expansion Hooks:
 *   - Chrome showDirectoryPicker() for zero-copy desktop folder sync
 *   - Capacitor Android READ_MEDIA_IMAGES native gallery sync
 */

const IMAGE_MIME_REGEX = /^image\/(png|jpeg|jpg|webp|bmp|gif)$/i;
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|bmp|gif)$/i;

function isSupportedImage(file: File): boolean {
  return IMAGE_MIME_REGEX.test(file.type) || IMAGE_EXT_REGEX.test(file.name);
}

function filesToInputs(files: FileList | File[]): GalleryImageInput[] {
  const list = Array.from(files).filter(isSupportedImage);
  return list.map((file) => ({
    file,
    sourceName: file.webkitRelativePath || file.name,
    capturedAt: file.lastModified || Date.now(),
  }));
}

function openHiddenFileInput(options: { multiple?: boolean; directory?: boolean }): Promise<GalleryImageInput[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp,image/*';
    input.multiple = options.multiple ?? true;

    if (options.directory) {
      input.setAttribute('webkitdirectory', '');
      input.setAttribute('directory', '');
    }

    let settled = false;
    const finish = (items: GalleryImageInput[]) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(items);
    };

    input.onchange = () => {
      finish(input.files ? filesToInputs(input.files) : []);
    };

    input.oncancel = () => finish([]);
    input.style.display = 'none';
    document.body.appendChild(input);
    input.click();
  });
}

/**
 * Universal native photo gallery picker — works on Android, iPhone, Windows & Mac.
 */
export async function pickPhotosFromDevice(): Promise<GalleryImageInput[]> {
  return openHiddenFileInput({ multiple: true, directory: false });
}

/**
 * Desktop folder picker — imports all screenshots inside a chosen folder locally.
 */
export async function pickFolderFromDesktop(): Promise<GalleryImageInput[]> {
  return openHiddenFileInput({ multiple: true, directory: true });
}

/**
 * Extracts valid image files from browser Drag-and-Drop events.
 */
export function extractImagesFromDrop(dataTransfer: DataTransfer): GalleryImageInput[] {
  if (!dataTransfer.files || dataTransfer.files.length === 0) return [];
  return filesToInputs(dataTransfer.files);
}
