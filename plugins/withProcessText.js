const { withAndroidManifest, withMainActivity } = require('@expo/config-plugins');

/**
 * Expo Config Plugin: Add ACTION_PROCESS_TEXT support
 * This allows LingoSnap to appear in Android's text selection menu
 */

function addProcessTextIntentFilter(androidManifest) {
  const mainApplication = androidManifest.manifest.application[0];
  const mainActivity = mainApplication.activity.find(
    (activity) => activity.$['android:name'] === '.MainActivity'
  );

  if (!mainActivity) {
    console.warn('MainActivity not found in AndroidManifest.xml');
    return androidManifest;
  }

  // Ensure launchMode is singleTask for proper intent handling
  mainActivity.$['android:launchMode'] = 'singleTask';

  // Check if intent-filter already exists
  if (!mainActivity['intent-filter']) {
    mainActivity['intent-filter'] = [];
  }

  // Check if PROCESS_TEXT intent filter already exists
  const hasProcessText = mainActivity['intent-filter'].some(
    (filter) =>
      filter.action &&
      filter.action.some(
        (action) => action.$['android:name'] === 'android.intent.action.PROCESS_TEXT'
      )
  );

  if (!hasProcessText) {
    // Add PROCESS_TEXT intent filter
    mainActivity['intent-filter'].push({
      action: [
        {
          $: {
            'android:name': 'android.intent.action.PROCESS_TEXT',
          },
        },
      ],
      category: [
        {
          $: {
            'android:name': 'android.intent.category.DEFAULT',
          },
        },
      ],
      data: [
        {
          $: {
            'android:mimeType': 'text/plain',
          },
        },
      ],
    });
  }

  return androidManifest;
}

// Kotlin code to add to MainActivity for handling PROCESS_TEXT intent
const MAIN_ACTIVITY_IMPORTS = `
import android.content.Intent
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule
`;

const MAIN_ACTIVITY_ON_CREATE = `
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        handleIntent(intent)
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        intent?.let { handleIntent(it) }
    }

    private fun handleIntent(intent: Intent) {
        if (intent.action == Intent.ACTION_PROCESS_TEXT) {
            val text = intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)?.toString()
            if (!text.isNullOrEmpty()) {
                // Store the text so JS can retrieve it
                ProcessTextModule.sharedText = text
            }
        }
    }
`;

// Native Module to expose shared text to JavaScript
const PROCESS_TEXT_MODULE = `package ${'{'}packageName{'}'}

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class ProcessTextModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        var sharedText: String? = null
    }

    override fun getName(): String = "ProcessTextModule"

    @ReactMethod
    fun getSharedText(promise: Promise) {
        val text = sharedText
        sharedText = null // Clear after reading
        promise.resolve(text)
    }
}
`;

const PROCESS_TEXT_PACKAGE = `package ${'{'}packageName{'}'}

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class ProcessTextPackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(ProcessTextModule(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;

const withProcessText = (config) => {
  // Add intent filter to AndroidManifest.xml
  config = withAndroidManifest(config, (config) => {
    config.modResults = addProcessTextIntentFilter(config.modResults);
    return config;
  });

  return config;
};

module.exports = withProcessText;
