# Keep Gson DTO models and Retrofit interfaces
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, RuntimeVisibleParameterAnnotations
-keep class com.aiinterview.app.data.model.** { *; }
-keep interface com.aiinterview.app.data.remote.ApiService { *; }
