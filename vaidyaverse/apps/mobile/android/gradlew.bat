@ECHO OFF
SETLOCAL

WHERE gradle >NUL 2>NUL
IF %ERRORLEVEL% NEQ 0 (
  ECHO Gradle was not found on PATH. Install Gradle or restore the standard Gradle wrapper files for apps/mobile/android.
  EXIT /B 1
)

gradle %*
