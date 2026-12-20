plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
  id("com.margelo.nitroui")
}

android {
  namespace = "io.github.tyanochkuby.unduck"
  compileSdk = 36
  ndkVersion = "29.0.14206865"
  defaultConfig {
    applicationId = "io.github.tyanochkuby.unduck"
    minSdk = 26
    targetSdk = 36
    versionCode = providers.gradleProperty("unduckVersionCode").getOrElse("1").toInt()
    versionName = providers.gradleProperty("unduckVersionName").getOrElse("1.0")
  }
  signingConfigs {
    getByName("debug") {
      storeFile = file("debug.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
    // CI passes these as ORG_GRADLE_PROJECT_unduck* environment variables. Without them, release builds use the debug key.
    providers.gradleProperty("unduckKeystore").orNull?.let { keystore ->
      create("release") {
        storeFile = file(keystore)
        storePassword = providers.gradleProperty("unduckKeystorePassword").get()
        keyAlias = providers.gradleProperty("unduckKeyAlias").get()
        keyPassword = providers.gradleProperty("unduckKeystorePassword").get()
      }
    }
  }
  buildTypes {
    getByName("debug") {
      signingConfig = signingConfigs.getByName("debug")
    }
    getByName("release") {
      isMinifyEnabled = true
      isShrinkResources = true
      proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
      signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
    }
  }
}

dependencies {
  val runtime = project(":runtime")
  implementation(runtime)
  implementation("dev.rikka.shizuku:api:13.1.5")
  implementation("dev.rikka.shizuku:provider:13.1.5")
}
