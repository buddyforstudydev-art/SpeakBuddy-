package expo.modules.speakbuddyaudio

import android.Manifest
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Build
import android.os.SystemClock
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.atomic.AtomicBoolean
import java.util.concurrent.atomic.AtomicReference
import kotlin.math.abs
import kotlin.math.sqrt

private const val SAMPLE_RATE_HZ = 16_000
private const val FRAME_DURATION_MS = 30
private const val FRAME_SAMPLES = SAMPLE_RATE_HZ * FRAME_DURATION_MS / 1_000
private const val MIN_CAPTURE_DURATION_MS = 1_000
private const val MAX_CAPTURE_DURATION_MS = 5_000

private data class CaptureSession(
  val recorder: AudioRecord,
  val recorderLock: Any = Any(),
  val cancelled: AtomicBoolean = AtomicBoolean(false),
  val stopReason: AtomicReference<String?> = AtomicReference(null)
)

class SpeakBuddyAudioModule : Module() {
  @Volatile
  private var activeCapture: CaptureSession? = null

  private val captureLock = Any()

  override fun definition() = ModuleDefinition {
    Name("SpeakBuddyAudio")

    AsyncFunction("capturePcmDiagnostics") { requestedDurationMs: Int ->
      capturePcmDiagnostics(requestedDurationMs)
    }

    Function("stopPcmCapture") { reason: String ->
      require(reason == "user" || reason == "screen_unmounted") {
        "Unsupported capture stop reason."
      }
      cancelActiveCapture(reason)
    }

    OnActivityEntersBackground {
      cancelActiveCapture("app_background")
    }

    OnDestroy {
      cancelActiveCapture("module_destroyed")
    }
  }

  private fun capturePcmDiagnostics(requestedDurationMs: Int): Map<String, Any> {
    require(
      requestedDurationMs in MIN_CAPTURE_DURATION_MS..MAX_CAPTURE_DURATION_MS &&
        requestedDurationMs % FRAME_DURATION_MS == 0
    ) {
      "Capture duration must be between 1000 and 5000 milliseconds and a multiple of 30 ms."
    }

    val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
    if (
      android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M &&
      context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED
    ) {
      throw SecurityException("Microphone permission has not been granted.")
    }

    val channelConfig = AudioFormat.CHANNEL_IN_MONO
    val encoding = AudioFormat.ENCODING_PCM_16BIT
    val minBufferBytes = AudioRecord.getMinBufferSize(SAMPLE_RATE_HZ, channelConfig, encoding)
    if (minBufferBytes <= 0) {
      throw IllegalStateException("Android audio input does not support the requested 16 kHz PCM format.")
    }

    val frameBufferBytes = FRAME_SAMPLES * 2
    val audioFormat = AudioFormat.Builder()
      .setSampleRate(SAMPLE_RATE_HZ)
      .setChannelMask(channelConfig)
      .setEncoding(encoding)
      .build()
    val recorderBuilder = AudioRecord.Builder()
      .setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
      .setAudioFormat(audioFormat)
      .setBufferSizeInBytes(maxOf(minBufferBytes, frameBufferBytes * 4))
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
      recorderBuilder.setPrivacySensitive(true)
    }
    val recorder = recorderBuilder.build()
    val actualSampleRate = recorder.sampleRate

    if (recorder.state != AudioRecord.STATE_INITIALIZED) {
      recorder.release()
      throw IllegalStateException("Android could not initialize a 16 kHz mono microphone input.")
    }
    if (actualSampleRate != SAMPLE_RATE_HZ) {
      recorder.release()
      throw IllegalStateException("Android reported $actualSampleRate Hz instead of the required 16,000 Hz.")
    }

    val session = CaptureSession(recorder)
    synchronized(captureLock) {
      if (activeCapture != null) {
        recorder.release()
        throw IllegalStateException("A microphone capture is already active.")
      }
      activeCapture = session
    }

    val frameBuffer = ShortArray(FRAME_SAMPLES)
    var totalSamples = 0
    var peakAmplitude = 0
    var squareSum = 0.0
    val targetSamples = SAMPLE_RATE_HZ * requestedDurationMs / 1_000
    val startElapsedMs = SystemClock.elapsedRealtime()

    try {
      synchronized(session.recorderLock) {
        if (!session.cancelled.get()) {
          recorder.startRecording()
        }
      }

      while (!session.cancelled.get() && totalSamples < targetSamples) {
        val requestedSamples = minOf(frameBuffer.size, targetSamples - totalSamples)
        val samplesRead = recorder.read(
          frameBuffer,
          0,
          requestedSamples,
          AudioRecord.READ_BLOCKING
        )

        if (samplesRead > 0) {
          for (index in 0 until samplesRead) {
            val sample = frameBuffer[index].toInt()
            val magnitude = abs(sample)
            if (magnitude > peakAmplitude) peakAmplitude = magnitude
            val normalized = sample / 32768.0
            squareSum += normalized * normalized
          }
          totalSamples += samplesRead
        } else if (session.cancelled.get()) {
          break
        } else if (samplesRead < 0) {
          throw IllegalStateException("Android microphone read failed with code $samplesRead.")
        }
      }
      if (!session.cancelled.get() && totalSamples >= targetSamples) {
        session.stopReason.compareAndSet(null, "duration_reached")
      }
    } finally {
      try {
        synchronized(session.recorderLock) {
          if (recorder.recordingState == AudioRecord.RECORDSTATE_RECORDING) {
            recorder.stop()
          }
        }
      } catch (_: IllegalStateException) {
        // The audio input may already have been stopped by an interruption.
      } finally {
        recorder.release()
        synchronized(captureLock) {
          if (activeCapture === session) activeCapture = null
        }
      }
    }

    val wallDurationMs = (SystemClock.elapsedRealtime() - startElapsedMs).toInt()
    val rms = if (totalSamples > 0) sqrt(squareSum / totalSamples) else 0.0
    val stopReason = session.stopReason.get() ?: "duration_reached"

    return mapOf(
      "requestedDurationMs" to requestedDurationMs,
      "wallDurationMs" to wallDurationMs,
      "sampleRateHz" to actualSampleRate,
      "privacySensitiveCapture" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R),
      "channelCount" to 1,
      "bitsPerSample" to 16,
      "frameDurationMs" to FRAME_DURATION_MS,
      "frameSamples" to FRAME_SAMPLES,
      "samplesCaptured" to totalSamples,
      "completeFramesCaptured" to (totalSamples / FRAME_SAMPLES),
      "partialSamples" to (totalSamples % FRAME_SAMPLES),
      "capturedAudioDurationMs" to (totalSamples * 1_000.0 / actualSampleRate),
      "rms" to rms,
      "peak" to (peakAmplitude / 32768.0),
      "stopReason" to stopReason,
      "rawAudioPersisted" to false,
      "rawPcmReturnedToJavaScript" to false
    )
  }

  private fun cancelActiveCapture(reason: String): Boolean {
    val session = activeCapture ?: return false
    synchronized(session.recorderLock) {
      session.stopReason.compareAndSet(null, reason)
      session.cancelled.set(true)

      // Serialize stop with startRecording so a background/unmount cancellation
      // cannot run just before startRecording and accidentally allow capture to start.
      // AudioRecord.stop() also interrupts a blocking read so cleanup can proceed.
      try {
        session.recorder.stop()
      } catch (_: IllegalStateException) {
        // Capture may not have started yet, or its finally block may have stopped it.
      }
    }

    return true
  }
}
