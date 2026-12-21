package expo.modules.medosmedia

import android.annotation.TargetApi
import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.security.MessageDigest
import kotlin.math.roundToInt

/** File work runs on Expo's background queue. Never include a private URI in a rejection. */
class MedosMediaModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("MedosMedia")

    AsyncFunction("fingerprint") { uri: String, promise: Promise ->
      try {
        val file = localFile(uri)
        if (file == null) {
          promise.resolve(null)
          return@AsyncFunction
        }
        val length = file.length()
        val digest = MessageDigest.getInstance("SHA-256")
        val buffer = ByteArray(65536)
        var total = 0L
        file.inputStream().use { stream ->
          while (true) {
            val count = stream.read(buffer)
            if (count == -1) break
            digest.update(buffer, 0, count)
            total += count
          }
        }
        require(total > 0 && total == length && total == file.length())
        val hex = digest.digest().joinToString("") { "%02x".format(it) }
        promise.resolve(mapOf("checksum" to hex, "sizeBytes" to total.toDouble()))
      } catch (_: Exception) {
        promise.reject("ERR_MEDIA_READ", "Unable to verify media file", null)
      }
    }

    AsyncFunction("resize") { uri: String, maxEdge: Int, quality: Int, promise: Promise ->
      try {
        val file = localFile(uri)
        if (file == null || Build.VERSION.SDK_INT < 28) {
          promise.resolve(null)
        } else {
          promise.resolve(resize(file, maxEdge, quality))
        }
      } catch (_: Exception) {
        promise.reject("ERR_MEDIA_RESIZE", "Unable to prepare working copy", null)
      } catch (_: OutOfMemoryError) {
        promise.reject("ERR_MEDIA_RESIZE", "Insufficient memory for working copy", null)
      }
    }
  }

  private fun localFile(value: String): File? {
    val uri = Uri.parse(value)
    if (uri.scheme != "file") return null
    val context = requireNotNull(appContext.reactContext)
    val file = File(requireNotNull(uri.path)).canonicalFile
    if (!file.startsWith(context.filesDir.canonicalFile) && !file.startsWith(context.cacheDir.canonicalFile)) return null
    return file
  }

  // Decode into the target size, respecting orientation. Only the working JPEG
  // goes to cache. Source bytes and the import journal remain owned by MedOS.
  @TargetApi(28)
  private fun resize(file: File, maxEdge: Int, quality: Int): Map<String, Any> {
    require(maxEdge in 1..2400 && quality in 1..100)
    val bitmap = ImageDecoder.decodeBitmap(ImageDecoder.createSource(file)) { decoder, info, _ ->
      decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
      val size = info.size
      val scale = minOf(1.0, maxEdge.toDouble() / maxOf(size.width, size.height))
      decoder.setTargetSize(maxOf(1, (size.width * scale).roundToInt()), maxOf(1, (size.height * scale).roundToInt()))
    }
    try {
      val out = File.createTempFile("working-", ".jpg", requireNotNull(appContext.reactContext).cacheDir)
      out.outputStream().use { require(bitmap.compress(Bitmap.CompressFormat.JPEG, quality, it)) }
      return mapOf("uri" to Uri.fromFile(out).toString(), "width" to bitmap.width, "height" to bitmap.height)
    } finally {
      bitmap.recycle()
    }
  }
}
