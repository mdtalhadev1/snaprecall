package com.snaprecall.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Native Android MediaStore Scanner for SnapRecall.
 * Requests READ_MEDIA_IMAGES (Android 13+) or READ_EXTERNAL_STORAGE (Android <= 12)
 * and reads the user's Screenshots folder (or entire Gallery) directly on-device.
 */
@CapacitorPlugin(
    name = "ScreenshotsScanner",
    permissions = {
        @Permission(alias = "photos", strings = { Manifest.permission.READ_MEDIA_IMAGES }),
        @Permission(alias = "legacyStorage", strings = { Manifest.permission.READ_EXTERNAL_STORAGE })
    }
)
public class ScreenshotsScannerPlugin extends Plugin {

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    private String getRequiredAlias() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU ? "photos" : "legacyStorage";
    }

    @PluginMethod
    public void scanScreenshots(PluginCall call) {
        String alias = getRequiredAlias();
        if (getPermissionState(alias) != PermissionState.GRANTED) {
            requestPermissionForAlias(alias, call, "onMediaPermissionResult");
            return;
        }
        runMediaQuery(call);
    }

    @PermissionCallback
    private void onMediaPermissionResult(PluginCall call) {
        String alias = getRequiredAlias();
        if (getPermissionState(alias) == PermissionState.GRANTED) {
            runMediaQuery(call);
        } else {
            call.reject("Gallery permission denied. Please allow Photos access in Settings.");
        }
    }

    private void runMediaQuery(PluginCall call) {
        final String mode = call.getString("mode", "screenshots");
        final int limit = Math.max(1, Math.min(80, call.getInt("limit", 40)));

        executor.execute(() -> {
            JSArray items = new JSArray();
            ContentResolver resolver = getContext().getContentResolver();

            String[] projection = new String[] {
                MediaStore.Images.Media._ID,
                MediaStore.Images.Media.DISPLAY_NAME,
                MediaStore.Images.Media.MIME_TYPE,
                MediaStore.Images.Media.DATE_MODIFIED,
                MediaStore.Images.Media.BUCKET_DISPLAY_NAME,
                MediaStore.Images.Media.SIZE
            };

            String sortOrder = MediaStore.Images.Media.DATE_MODIFIED + " DESC";
            Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

            try (Cursor cursor = resolver.query(collection, projection, null, null, sortOrder)) {
                if (cursor != null) {
                    int idCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                    int nameCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DISPLAY_NAME);
                    int mimeCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.MIME_TYPE);
                    int dateCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_MODIFIED);
                    int bucketCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.BUCKET_DISPLAY_NAME);
                    int sizeCol = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.SIZE);

                    boolean screenshotsOnly = "screenshots".equalsIgnoreCase(mode);
                    int count = 0;

                    while (cursor.moveToNext() && count < limit) {
                        String filename = cursor.getString(nameCol);
                        String bucket = cursor.getString(bucketCol);
                        long fileSize = cursor.getLong(sizeCol);

                        if (filename == null || fileSize <= 0 || fileSize > 12L * 1024L * 1024L) {
                            continue;
                        }

                        if (screenshotsOnly) {
                            String bucketLow = bucket != null ? bucket.toLowerCase(Locale.US) : "";
                            String nameLow = filename.toLowerCase(Locale.US);
                            boolean isShot = bucketLow.contains("screenshot") || nameLow.contains("screenshot");
                            if (!isShot) continue;
                        }

                        long id = cursor.getLong(idCol);
                        String mime = cursor.getString(mimeCol);
                        if (mime == null || mime.isEmpty()) mime = "image/png";
                        long dateSec = cursor.getLong(dateCol);
                        Uri contentUri = ContentUris.withAppendedId(collection, id);

                        byte[] bytes = readUriBytes(resolver, contentUri);
                        if (bytes == null || bytes.length == 0) continue;

                        JSObject obj = new JSObject();
                        obj.put("filename", filename);
                        obj.put("mimeType", mime);
                        obj.put("capturedAt", dateSec > 0 ? dateSec * 1000L : System.currentTimeMillis());
                        obj.put("base64", Base64.encodeToString(bytes, Base64.NO_WRAP));
                        items.put(obj);
                        count++;
                    }
                }

                JSObject result = new JSObject();
                result.put("items", items);
                result.put("count", items.length());
                call.resolve(result);
            } catch (Exception e) {
                call.reject("Failed to scan gallery: " + e.getMessage(), e);
            }
        });
    }

    private byte[] readUriBytes(ContentResolver resolver, Uri uri) {
        try (InputStream is = resolver.openInputStream(uri);
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            if (is == null) return null;
            byte[] buf = new byte[16384];
            int n;
            while ((n = is.read(buf)) != -1) {
                baos.write(buf, 0, n);
            }
            return baos.toByteArray();
        } catch (Exception ignored) {
            return null;
        }
    }
}
