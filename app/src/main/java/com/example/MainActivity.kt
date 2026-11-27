package com.example

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
    )
    setContent { GameWebViewHost() }
  }
}

private class AndroidGameBridge(private val viewProvider: () -> View?) {
  @JavascriptInterface
  fun hapticTap() {
    val v = viewProvider() ?: return
    v.post { v.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP) }
  }

  @JavascriptInterface
  fun hapticHeavy() {
    val v = viewProvider() ?: return
    v.post { v.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS) }
  }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun GameWebViewHost() {
  val lifecycleOwner = LocalLifecycleOwner.current
  val layoutDirection = LocalLayoutDirection.current
  val safePadding = WindowInsets.safeDrawing.asPaddingValues()

  val topInsetDp = safePadding.calculateTopPadding().value.toInt()
  val bottomInsetDp = safePadding.calculateBottomPadding().value.toInt()
  val leftInsetDp = safePadding.calculateLeftPadding(layoutDirection).value.toInt()
  val rightInsetDp = safePadding.calculateRightPadding(layoutDirection).value.toInt()

  var webViewRef by remember { mutableStateOf<WebView?>(null) }
  var pageLoaded by remember { mutableStateOf(false) }

  fun pushSafeInsets(wv: WebView?) {
    if (wv == null) return
    val js =
      """
      (function(){
        var r = document.documentElement.style;
        r.setProperty('--sat', '${topInsetDp}px');
        r.setProperty('--sab', '${bottomInsetDp}px');
        r.setProperty('--sal', '${leftInsetDp}px');
        r.setProperty('--sar', '${rightInsetDp}px');
        window.dispatchEvent(new Event('resize'));
      })();
      """
        .trimIndent()
    wv.evaluateJavascript(js, null)
  }

  LaunchedEffect(topInsetDp, bottomInsetDp, leftInsetDp, rightInsetDp, pageLoaded) {
    if (pageLoaded) {
      pushSafeInsets(webViewRef)
    }
  }

  DisposableEffect(lifecycleOwner, webViewRef) {
    val observer = LifecycleEventObserver { _, event ->
      val wv = webViewRef ?: return@LifecycleEventObserver
      when (event) {
        Lifecycle.Event.ON_PAUSE -> {
          wv.evaluateJavascript("window.__onAppPause && window.__onAppPause();", null)
          wv.onPause()
        }
        Lifecycle.Event.ON_RESUME -> {
          wv.onResume()
          wv.evaluateJavascript("window.__onAppResume && window.__onAppResume();", null)
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
  }

  BackHandler(enabled = true) {
    val wv = webViewRef
    if (wv != null) {
      wv.evaluateJavascript("window.__onBackPressed && window.__onBackPressed();", null)
    }
  }

  Box(
    modifier =
      Modifier.fillMaxSize().background(ComposeColor(0xFF141024)).testTag("game_webview_container")
  ) {
    AndroidView(
      modifier = Modifier.fillMaxSize().testTag("game_webview"),
      factory = { context ->
        val container =
          FrameLayout(context).apply {
            layoutParams =
              ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
              )
            setBackgroundColor(Color.parseColor("#141024"))
          }

        val wv =
          WebView(context).apply {
            layoutParams =
              FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT,
              )
            setBackgroundColor(Color.parseColor("#141024"))
            overScrollMode = View.OVER_SCROLL_NEVER
            isHapticFeedbackEnabled = true
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false

            settings.apply {
              javaScriptEnabled = true
              domStorageEnabled = true
              @Suppress("DEPRECATION")
              databaseEnabled = true
              allowFileAccess = true
              allowContentAccess = true
              mediaPlaybackRequiresUserGesture = false
              useWideViewPort = true
              loadWithOverviewMode = false
              setSupportZoom(false)
              builtInZoomControls = false
              displayZoomControls = false
              cacheMode = WebSettings.LOAD_DEFAULT
            }

            addJavascriptInterface(AndroidGameBridge { this }, "AndroidBridge")

            webChromeClient = WebChromeClient()
            webViewClient =
              object : WebViewClient() {
                override fun onPageFinished(view: WebView?, url: String?) {
                  super.onPageFinished(view, url)
                  pageLoaded = true
                  pushSafeInsets(view)
                }
              }

            webViewRef = this
            loadUrl("file:///android_asset/www/index.html")
          }

        container.addView(wv)
        container
      },
      onRelease = { container ->
        val wv = webViewRef
        if (wv != null) {
          wv.evaluateJavascript("window.__onAppPause && window.__onAppPause();", null)
          container.removeView(wv)
          wv.destroy()
          webViewRef = null
        }
      },
    )
  }
}
