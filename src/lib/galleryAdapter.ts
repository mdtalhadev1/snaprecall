import type { GalleryImageInput } from '../types/screenshot';

/**
 * TRACK 2 — Modular Gallery Adapter (Zero Cloud Upload!)
 * v1: Universal Photo Picker (iOS/Android/Desktop), Desktop Folder Picker & Drag-and-Drop.
 * v2 Expansion Hooks:
 *   - Chrome showDirectoryPicker() for zero-copy desktop folder sync
 *   - Capacitor Android READ_MEDIA_IMAGES native gallery sync
 */

const IMAGE_MIME_REGEX = /^image\/(png|jpeg|jpg|webp|bmp|gif)$/i;
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|bmp)$/i;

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
