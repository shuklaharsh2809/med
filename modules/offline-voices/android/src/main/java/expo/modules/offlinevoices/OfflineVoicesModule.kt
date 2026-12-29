package expo.modules.offlinevoices

import android.speech.tts.TextToSpeech
import android.speech.tts.Voice
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Expo lists every voice, including ones Android would speak through the internet. This tells them apart. */
class OfflineVoicesModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OfflineVoices")

    // Always asks again, because the user can download or delete a voice at any time.
    AsyncFunction("getNames") { promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      var engine: TextToSpeech? = null
      engine = TextToSpeech(context) { status ->
        try {
          val voices = if (status == TextToSpeech.SUCCESS) engine?.voices else null
          if (voices == null) promise.reject(VoicesUnavailableException())
          else promise.resolve(voices.filter(::isOnPhone).map { it.name })
        } catch (error: Exception) {
          promise.reject(VoicesUnavailableException(error))
        } finally {
          engine?.shutdown()
        }
      }
    }.runOnQueue(Queues.MAIN)
  }

  private fun isOnPhone(voice: Voice) =
    !voice.isNetworkConnectionRequired &&
      // No answer about its features means it cannot be trusted to stay on the phone.
      voice.features?.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) == false
}

private class VoicesUnavailableException(cause: Throwable? = null) :
  CodedException("The phone's voices could not be read", cause)
