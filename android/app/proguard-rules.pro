# DefaultSearchEngine calls Shizuku.newProcess through reflection.
-keepclassmembers class rikka.shizuku.Shizuku { private static *** newProcess(...); }
