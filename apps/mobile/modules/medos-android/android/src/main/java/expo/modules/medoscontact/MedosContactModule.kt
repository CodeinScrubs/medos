package expo.modules.medoscontact

import android.app.Activity
import android.content.Intent
import android.provider.ContactsContract.CommonDataKinds.Phone
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val PICK_PHONE = 24731

/** Android grants access to the single selected phone URI. No address book permission. */
class MedosContactModule : Module() {
  private var pending: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("MedosContact")

    AsyncFunction("pick") { promise: Promise ->
      if (pending != null) {
        promise.reject("ERR_CONTACT_BUSY", "Contact selection already in progress", null)
        return@AsyncFunction
      }
      pending = promise
      try {
        val intent = Intent(Intent.ACTION_PICK).apply { type = Phone.CONTENT_TYPE }
        appContext.throwingActivity.startActivityForResult(intent, PICK_PHONE)
      } catch (_: Exception) {
        pending = null
        promise.reject("ERR_CONTACT_PICK", "Phone picker unavailable", null)
      }
    }.runOnQueue(Queues.MAIN)

    OnActivityResult { _, (code, result, intent) ->
      if (code != PICK_PHONE) return@OnActivityResult
      val promise = pending ?: return@OnActivityResult
      pending = null
      if (result != Activity.RESULT_OK) {
        promise.resolve(null)
        return@OnActivityResult
      }
      try {
        val uri = requireNotNull(intent?.data)
        require(uri.scheme == "content")
        val resolver = appContext.throwingActivity.contentResolver
        val fields = arrayOf(Phone.DISPLAY_NAME, Phone.NUMBER)
        val contact = requireNotNull(resolver.query(uri, fields, null, null, null)).use { cursor ->
          require(cursor.moveToFirst())
          val number = cursor.getString(cursor.getColumnIndexOrThrow(Phone.NUMBER))
          require(!number.isNullOrBlank())
          mapOf("name" to cursor.getString(cursor.getColumnIndexOrThrow(Phone.DISPLAY_NAME)).orEmpty(), "phone" to number)
        }
        promise.resolve(contact)
      } catch (_: Exception) {
        // Do not surface provider errors, URIs or contact details in logs.
        promise.reject("ERR_CONTACT_READ", "Selected phone unavailable", null)
      }
    }

    OnDestroy {
      pending?.resolve(null)
      pending = null
    }
  }
}
