package expo.modules.speakbuddymodeldownloader

import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

class SpeakBuddyModelDownloaderModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SpeakBuddyModelDownloader")
    Events("onModelDownloadProgress")

    AsyncFunction("downloadResumable") {
        url: String,
        partialFileUri: String,
        expectedSizeBytes: Double,
        packId: String ->
      if (appContext.reactContext == null) throw Exceptions.ReactContextLost()
      downloadResumable(url, partialFileUri, expectedSizeBytes, packId)
    }
  }

  private fun downloadResumable(
    url: String,
    partialFileUri: String,
    expectedSizeBytesDouble: Double,
    packId: String
  ): Map<String, Any> {
    if (!PACK_ID_PATTERN.matches(packId)) {
      throw IllegalArgumentException("The model pack ID is invalid.")
    }
    if (
      expectedSizeBytesDouble <= 0.0 ||
      expectedSizeBytesDouble.isNaN() ||
      expectedSizeBytesDouble.isInfinite() ||
      expectedSizeBytesDouble > MAX_SAFE_JS_INTEGER.toDouble()
    ) {
      throw IllegalArgumentException("The expected model size must be a positive safe integer.")
    }

    val expectedSizeBytes = expectedSizeBytesDouble.toLong()
    if (expectedSizeBytes.toDouble() != expectedSizeBytesDouble) {
      throw IllegalArgumentException("The expected model size must be an integer.")
    }

    val parsedUrl = URL(url)
    if (
      parsedUrl.protocol.lowercase(Locale.US) != "https" ||
      parsedUrl.userInfo != null
    ) {
      throw IllegalArgumentException("Model downloads require an HTTPS URL without embedded credentials.")
    }

    val partialUri = Uri.parse(partialFileUri)
    if (partialUri.scheme != "file") {
      throw IllegalArgumentException("The partial model destination must use a file:// URI.")
    }

    val rawPath = partialUri.path ?: throw IllegalArgumentException("The partial file URI has no path.")
    val partialFile = File(rawPath).canonicalFile
    val modelRoot = File(appContext.persistentFilesDirectory, MODEL_DIRECTORY).canonicalFile
    val packDirectory = File(modelRoot, packId).canonicalFile
    val parent = partialFile.parentFile?.canonicalFile
      ?: throw IllegalArgumentException("The partial file must have a parent directory.")

    if (parent != packDirectory || !isChildPath(parent, modelRoot)) {
      throw SecurityException("The partial model file is outside its Runtime Lab pack directory.")
    }
    if (!partialFile.name.endsWith(".part")) {
      throw IllegalArgumentException("Resumable downloads must target a .part file.")
    }

    if (!parent.exists() && !parent.mkdirs()) {
      throw IllegalStateException("The model download directory could not be created.")
    }
    if (!parent.isDirectory) {
      throw IllegalArgumentException("The model download parent path is not a directory.")
    }

    var currentSize = if (partialFile.exists()) partialFile.length() else 0L
    if (currentSize > expectedSizeBytes) {
      if (!partialFile.delete()) {
        throw IllegalStateException("An oversized partial model file could not be reset.")
      }
      currentSize = 0L
    }

    if (currentSize == expectedSizeBytes) {
      return mapOf(
        "fileUri" to Uri.fromFile(partialFile).toString(),
        "sizeBytes" to currentSize.toDouble(),
        "resumedFromBytes" to currentSize.toDouble(),
        "alreadyComplete" to true
      )
    }

    var restartedFromZero = false
    while (true) {
      val connection = openHttpsResponse(url, currentSize)

      try {
        val status = connection.responseCode

        if (status == HTTP_RANGE_NOT_SATISFIABLE && currentSize > 0L && !restartedFromZero) {
          if (!partialFile.delete() && partialFile.exists()) {
            throw IllegalStateException("The invalid partial model file could not be reset.")
          }
          currentSize = 0L
          restartedFromZero = true
          continue
        }

        if (status == HttpURLConnection.HTTP_OK && currentSize > 0L) {
          // The server ignored Range. Restart safely from byte zero.
          FileOutputStream(partialFile, false).use { it.fd.sync() }
          currentSize = 0L
        } else if (status == HttpURLConnection.HTTP_PARTIAL) {
          validateContentRange(connection, currentSize, expectedSizeBytes)
        } else if (status != HttpURLConnection.HTTP_OK) {
          throw IllegalStateException("Model download returned HTTP " + status + ".")
        } else if (currentSize != 0L) {
          throw IllegalStateException("Unexpected download resume state.")
        }

        val append = status == HttpURLConnection.HTTP_PARTIAL
        val remainingExpected = expectedSizeBytes - currentSize
        val responseLength = connection.contentLengthLong
        if (responseLength >= 0L && responseLength != remainingExpected) {
          throw IllegalStateException(
            "The server response length does not match the remaining model size."
          )
        }

        val resumedFromBytes = currentSize
        val body = connection.inputStream
        var lastProgressAt = 0L
        var lastProgressBytes = currentSize
        var written = currentSize
        val buffer = ByteArray(BUFFER_SIZE)

        body.use { input ->
          FileOutputStream(partialFile, append).use { output ->
            while (true) {
              val count = input.read(buffer)
              if (count < 0) break
              if (count == 0) continue

              written += count.toLong()
              if (written > expectedSizeBytes) {
                throw IllegalStateException("The downloaded model exceeded its pinned byte size.")
              }

              output.write(buffer, 0, count)

              val now = System.currentTimeMillis()
              if (
                written - lastProgressBytes >= PROGRESS_BYTE_INTERVAL ||
                now - lastProgressAt >= PROGRESS_TIME_INTERVAL_MS
              ) {
                output.flush()
                output.fd.sync()
                sendProgress(packId, written, expectedSizeBytes, resumedFromBytes)
                lastProgressBytes = written
                lastProgressAt = now
              }
            }
            output.flush()
            output.fd.sync()
          }
        }

        val actualSize = partialFile.length()
        if (actualSize != expectedSizeBytes) {
          // Keep the incomplete .part file so the next attempt can resume.
          throw IllegalStateException(
            "The model response ended at " + actualSize +
              " bytes; expected " + expectedSizeBytes +
              ". The partial file has been kept for resume."
          )
        }

        sendProgress(packId, actualSize, expectedSizeBytes, resumedFromBytes)

        return mapOf(
          "fileUri" to Uri.fromFile(partialFile).toString(),
          "sizeBytes" to actualSize.toDouble(),
          "resumedFromBytes" to resumedFromBytes.toDouble(),
          "alreadyComplete" to false
        )
      } finally {
        connection.disconnect()
      }
    }
  }

  private fun sendProgress(
    packId: String,
    bytesDownloaded: Long,
    expectedSizeBytes: Long,
    resumedFromBytes: Long
  ) {
    sendEvent(
      "onModelDownloadProgress",
      mapOf(
        "packId" to packId,
        "bytesDownloaded" to bytesDownloaded.toDouble(),
        "expectedSizeBytes" to expectedSizeBytes.toDouble(),
        "resumedFromBytes" to resumedFromBytes.toDouble()
      )
    )
  }

  private fun openHttpsResponse(
    sourceUrl: String,
    offsetBytes: Long
  ): HttpURLConnection {
    var currentUrl = URL(sourceUrl)

    for (redirectCount in 0..MAX_REDIRECTS) {
      if (
        currentUrl.protocol.lowercase(Locale.US) != "https" ||
        currentUrl.userInfo != null
      ) {
        throw SecurityException("Model download redirects must remain on HTTPS without embedded credentials.")
      }

      val connection = currentUrl.openConnection() as HttpURLConnection
      connection.instanceFollowRedirects = false
      connection.connectTimeout = CONNECT_TIMEOUT_MS
      connection.readTimeout = READ_TIMEOUT_MS
      connection.requestMethod = "GET"
      connection.setRequestProperty("Accept-Encoding", "identity")
      if (offsetBytes > 0L) {
        connection.setRequestProperty("Range", "bytes=" + offsetBytes + "-")
      }

      val status = connection.responseCode
      if (status in REDIRECT_STATUS_MIN..REDIRECT_STATUS_MAX) {
        val location = connection.getHeaderField("Location")
        connection.disconnect()
        if (location.isNullOrBlank()) {
          throw IllegalStateException("The model server returned a redirect without a Location header.")
        }
        currentUrl = URL(currentUrl, location)
        continue
      }

      return connection
    }

    throw IllegalStateException("The model server exceeded the redirect limit.")
  }

  private fun validateContentRange(
    connection: HttpURLConnection,
    expectedStart: Long,
    expectedTotal: Long
  ) {
    val contentRange = connection.getHeaderField("Content-Range")
      ?: throw IllegalStateException("The server omitted Content-Range for a resumed model download.")

    val match = CONTENT_RANGE_PATTERN.matchEntire(contentRange.trim())
      ?: throw IllegalStateException("The server returned an invalid Content-Range header.")

    val start = match.groupValues[1].toLongOrNull()
      ?: throw IllegalStateException("The Content-Range start value is invalid.")
    val end = match.groupValues[2].toLongOrNull()
      ?: throw IllegalStateException("The Content-Range end value is invalid.")
    val total = match.groupValues[3].toLongOrNull()
      ?: throw IllegalStateException("The Content-Range total value is invalid.")

    if (
      start != expectedStart ||
      total != expectedTotal ||
      end < start ||
      end != expectedTotal - 1L
    ) {
      throw IllegalStateException("The server Content-Range does not match the pinned model artifact.")
    }
  }

  private fun isChildPath(file: File, root: File): Boolean {
    val rootPath = root.path.trimEnd(File.separatorChar)
    return file.path.startsWith(rootPath + File.separator)
  }

  companion object {
    private const val MODEL_DIRECTORY = "model-packs"
    private const val BUFFER_SIZE = 64 * 1024
    private const val PROGRESS_BYTE_INTERVAL = 1024L * 1024L
    private const val PROGRESS_TIME_INTERVAL_MS = 500L
    private const val CONNECT_TIMEOUT_MS = 20_000
    private const val READ_TIMEOUT_MS = 45_000
    private const val MAX_REDIRECTS = 5
    private const val REDIRECT_STATUS_MIN = 300
    private const val REDIRECT_STATUS_MAX = 399
    private const val HTTP_RANGE_NOT_SATISFIABLE = 416
    private const val MAX_SAFE_JS_INTEGER = 9_007_199_254_740_991L
    private val PACK_ID_PATTERN = Regex("^[a-z0-9][a-z0-9-]{0,79}$")
    private val CONTENT_RANGE_PATTERN = Regex("^bytes (\\d+)-(\\d+)/(\\d+)$")
  }
}
