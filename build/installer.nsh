!include "nsDialogs.nsh"

!ifndef BUILD_UNINSTALLER
  Var DesktopShortcutCheckbox
  Var CreateDesktopShortcut

  !macro customInit
    StrCpy $CreateDesktopShortcut "0"
  !macroend

  !macro customWelcomePage
    Page custom SubMITWelcomePageCreate SubMITWelcomePageLeave
  !macroend

  Function SubMITWelcomePageCreate
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}
    ${NSD_CreateLabel} 0 0 100% 32u "SubMIT provides a local desktop workspace for compliance operations."
    Pop $1
    ${NSD_CreateLabel} 0 38u 100% 52u "The first-run guide explains the dashboard, optional local AI, and current data limitations. AI is optional and is never installed or enabled by this installer."
    Pop $1
    ${NSD_CreateLabel} 0 98u 100% 52u "This demo build does not provide durable account registration or document-vault storage. Do not enter real customer, personal, or confidential information."
    Pop $1
    nsDialogs::Show
  FunctionEnd

  Function SubMITWelcomePageLeave
  FunctionEnd

  !macro customPageAfterChangeDir
    Page custom SubMITShortcutPageCreate SubMITShortcutPageLeave
  !macroend

  Function SubMITShortcutPageCreate
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}
    ${NSD_CreateLabel} 0 0 100% 28u "The Start menu shortcut will always launch the installed SubMIT application directly."
    Pop $1
    ${NSD_CreateCheckbox} 0 40u 100% 18u "Create a desktop shortcut"
    Pop $DesktopShortcutCheckbox
    ${NSD_Uncheck} $DesktopShortcutCheckbox
    ${NSD_CreateLabel} 0 76u 100% 38u "You can also pin SubMIT to the taskbar after launch. Windows will ask you to approve the pin."
    Pop $1
    nsDialogs::Show
  FunctionEnd

  Function SubMITShortcutPageLeave
    ${NSD_GetState} $DesktopShortcutCheckbox $0
    ${If} $0 == ${BST_CHECKED}
      StrCpy $CreateDesktopShortcut "1"
    ${Else}
      StrCpy $CreateDesktopShortcut "0"
    ${EndIf}
  FunctionEnd

  !macro customInstall
    ${If} $CreateDesktopShortcut == "1"
      CreateShortCut "$DESKTOP\SubMIT International.lnk" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" "" "$INSTDIR\${APP_EXECUTABLE_FILENAME}" 0
    ${EndIf}
  !macroend
!endif

!macro customUnInstall
  Delete "$DESKTOP\SubMIT International.lnk"
!macroend
