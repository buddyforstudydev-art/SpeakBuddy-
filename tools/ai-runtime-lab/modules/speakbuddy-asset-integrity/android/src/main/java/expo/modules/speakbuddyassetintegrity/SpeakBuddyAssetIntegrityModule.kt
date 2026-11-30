package expo.modules.speakbuddyassetintegrity

import android.content.Context
import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.FileInputStream
import java.security.MessageDigest
import java.util.Locale

class SpeakBuddyAssetIntegrityModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SpeakBuddyAssetIntegrity")

    AsyncFunction("measureAppPrivateFile") { fileUri: String ->
      if (appContext.reactContext == null) throw Exceptions.ReactContextLost()
      measureAppPrivateFile(fileUri)
    }

    AsyncFunction("runSelfTest") {
      if (appContext.reactContext == null) throw Exceptions.ReactContextLost()
      runSelfTest()
    }
  }

  private fun measureAppPrivateFile(fileUri: String): Map<String, Any> {
    val uri = Uri.parse(fileUri)
    if (uri.scheme != "file") {
      throw IllegalArgumentException("Only app-private file:// URIs are accepted.")
    }

    val rawPath = uri.path ?: throw IllegalArgumentException("The file URI has no path.")
    val file = File(rawPath).canonicalFile
    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    val allowedRoots = listOf(
      appContext.persistentFilesDirectory.canonicalFile,
      appContext.cacheDirectory.canonicalFile,
      context.filesDir.canonicalFile,
      context.noBackupFilesDir.canonicalFile
    ).distinct()

    if (allowedRoots.none { root -> isChildPath(file, root) }) {
      throw SecurityException("The requested file is outside the app-private storage directories.")
    }
    if (!file.exists() || !file.isFile || !file.canRead()) {
      throw IllegalArgumentException("The app-private model file does not exist or cannot be read.")
    }

    val initialSize = file.length()
    val initialModifiedAt = file.lastModified()
    if (initialSize <= 0L) {
      throw IllegalArgumentException("The model file is empty.")
    }

    val digest = MessageDigest.getInstance("SHA-256")
    var measuredSize = 0L
    val buffer = ByteArray(64 * 1024)

    FileInputStream(file).use { input ->
      while (true) {
        val count = input.read(buffer)
        if (count < 0) break
        if (count == 0) continue

        digest.update(buffer, 0, count)
        measuredSize += count.toLong()
      }
    }

    if (measuredSize != initialSize ||
      file.length() != initialSize ||
      file.lastModified() != initialModifiedAt
    ) {
      throw IllegalStateException("The model file changed during integrity measurement.")
    }

    val sha256 = digest.digest().joinToString("") { byte ->
      String.format(Locale.US, "%02x", byte.toInt() and 0xff)
    }

    return mapOf(
      "sha256" to sha256,
      "sizeBytes" to measuredSize.toDouble()
    )
  }

  private fun runSelfTest(): Map<String, Any> {
    val payload = "SpeakBuddy AI Runtime Lab integrity self-test v1".toByteArray(Charsets.UTF_8)
    val expectedSha256 = "513b65c62525bef795e9057abdbbf068e213c907730bc3cade6d62c16bb4dd3d"
    val testFile = File.createTempFile(
      "speakbuddy-integrity-",
      ".tmp",
      appContext.persistentFilesDirectory
    )

    try {
      testFile.writeBytes(payload)
      val measured = measureAppPrivateFile(Uri.fromFile(testFile).toString())
      val actualSha256 = measured["sha256"] as String
      val actualSizeBytes = measured["sizeBytes"] as Double
      val expectedSizeBytes = payload.size.toDouble()

      return mapOf(
        "expectedSha256" to expectedSha256,
        "actualSha256" to actualSha256,
        "expectedSizeBytes" to expectedSizeBytes,
        "actualSizeBytes" to actualSizeBytes,
        "passed" to (
          actualSha256 == expectedSha256 &&
            actualSizeBytes == expectedSizeBytes
          )
      )
    } finally {
      if (testFile.exists() && !testFile.delete()) {
        throw IllegalStateException("The temporary integrity self-test file could not be deleted.")
      }
    }
  }

  private fun isChildPath(file: File, root: File): Boolean {
    val rootPath = root.path.trimEnd(File.separatorChar)
    val filePath = file.path
    return filePath.startsWith(rootPath + File.separator)
  }
}
