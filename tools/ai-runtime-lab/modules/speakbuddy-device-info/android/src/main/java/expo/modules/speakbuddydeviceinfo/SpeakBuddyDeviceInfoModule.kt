package expo.modules.speakbuddydeviceinfo

import android.app.ActivityManager
import android.content.Context
import android.os.Environment
import android.os.StatFs
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SpeakBuddyDeviceInfoModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SpeakBuddyDeviceInfo")

    Function("getDiagnostics") {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val activityManager =
        context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
          ?: throw IllegalStateException("Android activity manager is unavailable.")

      val memoryInfo = ActivityManager.MemoryInfo()
      activityManager.getMemoryInfo(memoryInfo)

      val storage = StatFs(Environment.getDataDirectory().path)

      mapOf(
        "manufacturer" to Build.MANUFACTURER,
        "brand" to Build.BRAND,
        "model" to Build.MODEL,
        "device" to Build.DEVICE,
        "androidRelease" to Build.VERSION.RELEASE,
        "apiLevel" to Build.VERSION.SDK_INT,
        "logicalProcessorCores" to Runtime.getRuntime().availableProcessors(),
        "supportedAbis" to Build.SUPPORTED_ABIS.toList(),
        "totalRamBytes" to memoryInfo.totalMem.toDouble(),
        "availableRamBytes" to memoryInfo.availMem.toDouble(),
        "isLowRamDevice" to activityManager.isLowRamDevice,
        "appMemoryClassMb" to activityManager.memoryClass,
        "totalStorageBytes" to storage.totalBytes.toDouble(),
        "availableStorageBytes" to storage.availableBytes.toDouble(),
        "capturedAtEpochMs" to System.currentTimeMillis()
      )
    }
  }
}
