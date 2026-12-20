import{b as Ae,c as Fe,e as ye,f as we,h as ke}from"./chunk-7MLIPIJF.js";import{a as xe,b as I}from"./chunk-56Z37LUC.js";import{e as Ce,l as G,q as be,r as ge,s as Ee,t as Be}from"./chunk-MIMHVWZ3.js";import{c as z,d as re,e as Y,f as se,h as ae,j as De}from"./chunk-5FNWMLXO.js";import{a as x}from"./chunk-WDBV34MW.js";import"./chunk-JVJSNGH3.js";import"./chunk-Z3LZVPZS.js";import"./chunk-R7STJIDR.js";import"./chunk-NMQXRNJC.js";import"./chunk-7VT4C4PT.js";import"./chunk-442JQKW4.js";import"./chunk-S454R4QO.js";import"./chunk-QWNEJQ3X.js";import"./chunk-TR6COLAZ.js";import"./chunk-4T72AC6I.js";import"./chunk-JL3TCGSR.js";import"./chunk-GUC2QYJD.js";import"./chunk-RQN45OY7.js";import{f as ve}from"./chunk-J6ASPB7Y.js";import"./chunk-URJF6PRJ.js";import"./chunk-WT2CPI3W.js";import"./chunk-LRTL6KBN.js";import"./chunk-F27HOGRH.js";import{a as ue,b as T,d as oe,e as ie}from"./chunk-5HLZ7LAW.js";import"./chunk-TTV62F3K.js";import{i as d,j as g,m as f,q as k,u as S,v as U,y as j}from"./chunk-BIU4JXNC.js";import"./chunk-4H5BJUZ7.js";import"./chunk-HD4ZGAGF.js";import"./chunk-SHFLVASN.js";import"./chunk-4RLTFL2O.js";import"./chunk-RBAVVFSO.js";import"./chunk-Z2XKUWDE.js";import"./chunk-N7LQ5YJY.js";import"./chunk-EDZJ5DRE.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var Me="ooxml-vba-start",Et=`(() => {
	let started = false;
	addEventListener('message', (event) => {
		const data = event.data;
		const ports = event.ports;
		if (started || event.source !== parent || !data || data.type !== '${Me}') return;
		if (typeof data.source !== 'string' || ports.length !== 2) return;
		started = true;
		const control = ports[1];
		const fail = (message) => control.postMessage({ type: 'error', message: String(message || 'The macro Worker failed.') });
		try {
			const url = URL.createObjectURL(new Blob([data.source], { type: 'text/javascript' }));
			const worker = new Worker(url, { name: 'ooxml-vba-port' });
			worker.addEventListener('error', (error) => {
				error.preventDefault();
				fail(error.message);
			});
			worker.addEventListener('messageerror', () => fail('The macro Worker received a message it could not read.'));
			worker.postMessage({ type: 'ooxml-vba-port' }, [ports[0]]);
		} catch (error) {
			fail(error && error.message);
		}
	});
})();`,Bt="'sha256-4NE2Xp5AFlVfPxutGjnGdydqXIT+cUOFIRX9hp8r0Ms='",vt=["default-src 'none'",`script-src ${Bt}`,"worker-src blob:","connect-src 'none'","img-src 'none'","style-src 'none'","font-src 'none'","media-src 'none'","object-src 'none'","frame-src 'none'","form-action 'none'","base-uri 'none'"].join("; ");function Dt(){return`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${vt}"></head><body><script>${Et}<\/script></body></html>`}async function xt(e){if(typeof e=="string")return e;if(e)return e();let{VBA_WORKER_SOURCE:t}=await import("./worker-source-HONGTXRK.js");if(!t)throw new Error("The macro Worker script is only in the built ooxml-core/vba/worker-source entry; pass workerSource when running from source.");return t}function At(e,t){return new Promise((u,o)=>{let i=setTimeout(()=>{e.removeEventListener("load",r),o(new Error("The macro sandbox did not load."))},t),r=()=>{clearTimeout(i),u()};e.addEventListener("load",r,{once:!0})})}async function $e(e={}){let t=await xt(e.workerSource),u=e.container??document.body,o=u.ownerDocument.createElement("iframe");o.setAttribute("sandbox","allow-scripts"),o.setAttribute("aria-hidden","true"),o.setAttribute("tabindex","-1"),o.setAttribute("title","Macro sandbox"),o.setAttribute("referrerpolicy","no-referrer"),o.style.cssText="position:absolute;width:0;height:0;border:0;visibility:hidden",o.srcdoc=Dt();let i=At(o,e.loadTimeoutMillis??1e4);u.append(o);try{await i}catch(c){throw o.remove(),c}let r=o.contentWindow;if(!r)throw o.remove(),new Error("The macro sandbox has no window.");let s=new MessageChannel,a=new MessageChannel;r.postMessage({type:Me,source:t},"*",[s.port2,a.port2]);let n=!1;return{postMessage(c){n||s.port1.postMessage(c)},onMessage(c){let h=m=>c(m.data),l=m=>{let p=m.data;if(p?.type!=="error")return;let C=typeof p.message=="string"?p.message.slice(0,1024):"";c({type:"fault",message:C||"The macro Worker failed."})};return s.port1.addEventListener("message",h),a.port1.addEventListener("message",l),s.port1.start(),a.port1.start(),()=>{s.port1.removeEventListener("message",h),a.port1.removeEventListener("message",l)}},terminate(){n||(n=!0,s.port1.close(),a.port1.close(),o.remove())}}}var Ft={ok:"OK",cancel:"Abbrechen",close:"Schlie\xDFen",abort:"Abbrechen",retry:"Wiederholen",ignore:"Ignorieren",yes:"Ja",no:"Nein",macrosTitle:"Makro",macroName:"Makroname:",macroList:"Makros",macrosIn:"Makros in:",description:"Beschreibung",run:"Ausf\xFChren",stepInto:"Einzelschritt",edit:"Bearbeiten",create:"Erstellen",delete:"L\xF6schen",options:"Optionen...",noMacros:"Hier gibt es keine Makros.",noDescription:"Keine Beschreibung.",stepIntoUnavailable:"Einzelschritt ist nicht verf\xFCgbar: Dieser Editor hat keinen Debugger.",macrosDisabled:"Makros sind in diesem Dokument deaktiviert.",createNeedsNewName:"Geben Sie einen neuen Makronamen ein, um ein Makro zu erstellen.",invalidMacroName:"Makronamen beginnen mit einem Buchstaben und enthalten nur Buchstaben, Ziffern und Unterstriche (h\xF6chstens 255 Zeichen).",deleteTitle:"Makro l\xF6schen",deleteMessage:"M\xF6chten Sie das Makro {name} l\xF6schen?",optionsTitle:"Makrooptionen",optionsMacro:"Makroname: {name}",shortcutKey:"Tastenkombination:",shortcutCtrl:"Strg+",shortcutCtrlShift:"Strg+Umschalt+",shortcutHint:"Geben Sie einen Buchstaben ein. Ein Gro\xDFbuchstabe f\xFCgt Umschalt hinzu.",invalidShortcut:"Die Tastenkombination muss ein einzelner Buchstabe sein.",cannotDeleteMacro:"Das Ende dieses Makros ist unklar. \xD6ffnen Sie den VBA-Editor, um es zu entfernen.",shortcutInUse:"Ein anderes Makro verwendet bereits diese Tastenkombination.",editorTitle:"Visual Basic-Editor",editorTitleProject:"Visual Basic-Editor - {project}",toolbar:"Standard",projectExplorer:"Projekt - {project}",projectTree:"Projekt-Explorer",showExplorer:"Projekt-Explorer",properties:"Eigenschaften - {module}",nameProperty:"(Name)",invalidModuleName:"Modulnamen beginnen mit einem Buchstaben und enthalten nur Buchstaben, Ziffern und Unterstriche (h\xF6chstens 31 Zeichen).",duplicateModuleName:"Der Name {name} wird bereits verwendet.",insert:"Einf\xFCgen",insertModule:"Modul",insertClassModule:"Klassenmodul",removeModule:"Entfernen von {module}...",removeTitle:"Modul entfernen",removeMessage:"M\xF6chten Sie {module} entfernen? Sein Code wird gel\xF6scht.",removeConfirm:"Entfernen",cannotRemoveDocument:"Ein Dokumentmodul kann nicht entfernt werden.",continueRun:"Fortsetzen",stepOver:"Prozedurschritt",stepOut:"Prozedur abschlie\xDFen",pauseRun:"Unterbrechen",toggleBreakpoint:"Haltepunkt ein/aus",clearBreakpoints:"Alle Haltepunkte l\xF6schen",pausedAt:"Angehalten in {procedure}, Zeile {line}",locals:"Lokalfenster",watches:"\xDCberwachung",callStack:"Aufrufliste",addWatch:"{name} \xFCberwachen",removeWatch:"\xDCberwachung von {name} entfernen",localName:"Name",localType:"Typ",localValue:"Wert",notAvailable:"Au\xDFerhalb des G\xFCltigkeitsbereichs",pauseToInspect:"Halten Sie ein Makro an, um die Variablen zu pr\xFCfen.",noWatches:"W\xE4hlen Sie im Lokalfenster eine Variable zur \xDCberwachung aus.",incompleteSnapshot:"Die Aufrufliste oder die Variablen werden nur teilweise angezeigt.",deferredAt:"Unterbrechung in {procedure}, Zeile {line} angefordert.",breakpointSet:"Haltepunkt in {module}, Zeile {line} gesetzt.",breakpointRemoved:"Haltepunkt in {module}, Zeile {line} entfernt.",runSub:"Sub ausf\xFChren",runShortcut:"Sub ausf\xFChren (F5)",reset:"Zur\xFCcksetzen",undo:"R\xFCckg\xE4ngig",redo:"Wiederholen",find:"Suchen",replace:"Ersetzen",procedure:"Prozedur",declarations:"(Deklarationen)",object:"Objekt",general:"(Allgemein)",codePane:"{module} (Code)",codeHint:"Dr\xFCcken Sie Esc und dann Tab, um den Code zu verlassen.",position:"Z {line}, Sp {column}",noModule:"W\xE4hlen Sie im Projekt-Explorer ein Modul aus, um seinen Code anzuzeigen.",lockedTitle:"Projekt kann nicht angezeigt werden",lockedMessage:"Dieses VBA-Projekt ist gesperrt. Seine Module k\xF6nnen nicht angezeigt oder ge\xE4ndert werden.",readOnly:"Schreibgesch\xFCtzt: Der Code kann nicht ge\xE4ndert werden.",running:"Wird ausgef\xFChrt",kindStandard:"Modul",kindClass:"Klassenmodul",kindDocument:"Dokument",kindForm:"UserForm",basicTitle:"Basic-Module ausw\xE4hlen",basicCopyTitle:"ODS-Kopie speichern",basicCopyIntro:"W\xE4hlen Sie die Basic-Module, die Sie behalten m\xF6chten. Schlie\xDFen Sie nur vertrauensw\xFCrdigen Code ein. Andere Skripte, Ereignisbindungen und Dialoge werden ausgelassen. Einige Funktionen k\xF6nnen verloren gehen. Das Original bleibt ge\xF6ffnet.",basicCopyNone:"Ohne Makros speichern",basicCopySelected:"Mit ausgew\xE4hlten Makros speichern",basicIntro:"W\xE4hlen Sie die ben\xF6tigten Module einschlie\xDFlich aller Hilfsmodule aus. Sie k\xF6nnen den Code pr\xFCfen, bevor Sie Makros aktivieren.",basicNext:"Weiter",basicEmpty:"In diesem Dokument wurden keine unterst\xFCtzten Basic-Module gefunden.",basicUnavailable:"Die ausgew\xE4hlten Basic-Module konnten nicht ge\xF6ffnet werden. W\xE4hlen Sie nur lokale Module mit eindeutigen Namen aus.",basicReadOnly:"Der importierte Basic-Code ist schreibgesch\xFCtzt. \xC4nderungen am Dokument wirken sich nicht auf die urspr\xFCnglichen Makros aus.",basicTrust:"Nur aktivieren, wenn Sie den ausgew\xE4hlten Modulen vertrauen ({modules}).",findWhat:"Suchen nach:",replaceWith:"Ersetzen durch:",findNext:"Weitersuchen",findPrevious:"Vorheriges suchen",replaceAll:"Alle ersetzen",matchCase:"Gro\xDF-/Kleinschreibung beachten",wholeWord:"Nur ganzes Wort suchen",closeFind:"Suche schlie\xDFen",matchCount:"{current} von {total}",noMatches:"Keine Treffer",replacedCount:"{count} ersetzt",immediate:"Direktbereich",clearImmediate:"Direktbereich leeren",errorList:"Fehler",noProblems:"Keine Probleme gefunden.",problemAt:"Zeile {line}, Spalte {column}",severityError:"Fehler",severityWarning:"Warnung",severityInfo:"Information",moreProblems:"{count} weitere Probleme werden nicht aufgef\xFChrt.",immediateInput:"Direktanweisung",immediatePlaceholder:"Anweisung oder ? und einen Ausdruck eingeben, dann Eingabetaste dr\xFCcken",resizeExplorer:"Gr\xF6\xDFe des Projekt-Explorers \xE4ndern",resizeBottom:"Gr\xF6\xDFe des unteren Bereichs \xE4ndern",hidePanel:"Bereich ausblenden",showPanel:"Bereich einblenden",securityWarning:"SICHERHEITSWARNUNG",securityRisk:"SICHERHEITSRISIKO",trustDisabled:"Makros wurden deaktiviert.",trustSigned:"Makros wurden deaktiviert. Das Projekt ist von {publisher} signiert, der nicht vertrauensw\xFCrdig ist.",trustSignedUnknown:"Makros wurden deaktiviert. Das Projekt ist signiert, aber sein Herausgeber ist nicht vertrauensw\xFCrdig.",trustSuspicious:"Dieses VBA-Projekt scheint unsicher zu sein, daher k\xF6nnen seine Makros nicht aktiviert werden.",trustInternet:"Makros sind blockiert, da diese Datei aus einer nicht vertrauensw\xFCrdigen Quelle stammt.",dismissMacroWarning:"Makrowarnung schlie\xDFen",enableContent:"Inhalt aktivieren",details:"Details",autoExecTitle:"Was automatisch ausgef\xFChrt wird",autoExecIntro:"Das Aktivieren des Inhalts f\xFChrt sofort diese Prozeduren aus:",autoExecNone:"Beim Aktivieren des Inhalts wird nichts automatisch ausgef\xFChrt.",sessionNote:"Dieser Host stellt VBA keine Dokumentobjekte bereit.",macrosOff:"Makros sind in dieser App deaktiviert.",enableToRun:"Makros sind deaktiviert. W\xE4hlen Sie in der Meldungsleiste \u201EInhalt aktivieren\u201C, um sie auszuf\xFChren.",projectLocked:"Das Projekt ist gesperrt.",projectUntrusted:"Diese Datei enth\xE4lt VBA-Code, den ihr Dateityp nicht deklariert. Der Code wird daher nie angezeigt oder ausgef\xFChrt.",projectUnreadable:"Das VBA-Projekt konnte nicht gelesen werden. Seine Makros k\xF6nnen daher weder angezeigt noch ausgef\xFChrt werden.",errorTitle:"Microsoft Visual Basic",runtimeError:`Laufzeitfehler '{number}':

{description}`,compileError:`Fehler beim Kompilieren:

{description}`,runStopped:"Das Makro wurde angehalten: {message}",editFailed:"Die \xC4nderung konnte nicht vorgenommen werden: {message}",groupObjectsExcel:"Microsoft Excel Objekte",groupObjectsWord:"Microsoft Word Objekte",groupObjectsPowerPoint:"Microsoft PowerPoint Objekte",groupObjectsVisio:"Visio-Objekte",groupForms:"Formulare",groupModules:"Module",groupClassModules:"Klassenmodule",saveMacrosTitle:"Makros behalten?",saveMacrosMessage:"Diese Datei enth\xE4lt jetzt ein VBA-Projekt, das ihr aktueller Dateityp nicht aufnehmen kann. Als Datei mit Makros (.{extension}) speichern?",noticeSignaturesRemoved:"Das VBA-Projekt wurde ge\xE4ndert, daher wurde seine digitale Signatur entfernt.",noticeMacroEnabled:"Die Datei wurde als Datei mit Makros (.{extension}) gespeichert.",noticeMacrosDropped:"Die Datei wurde ohne ihre Makros gespeichert.",saveCancelled:"Speichern abgebrochen. Ihre Makros bleiben im ge\xF6ffneten Dokument.",...I.de,iconCritical:"Fehler",iconQuestion:"Frage",iconExclamation:"Warnung",iconInformation:"Information",defaultTitle:"Visual Basic"},yt={ok:"OK",cancel:"Cancel",close:"Close",abort:"Abort",retry:"Retry",ignore:"Ignore",yes:"Yes",no:"No",macrosTitle:"Macro",macroName:"Macro name:",macroList:"Macros",macrosIn:"Macros in:",description:"Description",run:"Run",stepInto:"Step Into",edit:"Edit",create:"Create",delete:"Delete",options:"Options...",noMacros:"There are no macros here.",noDescription:"No description.",stepIntoUnavailable:"Step Into is not available: this editor has no debugger.",macrosDisabled:"Macros are disabled in this document.",createNeedsNewName:"Type a new macro name to create a macro.",invalidMacroName:"Macro names start with a letter and use only letters, numbers and underscores (at most 255 characters).",deleteTitle:"Delete Macro",deleteMessage:"Do you want to delete the macro {name}?",optionsTitle:"Macro Options",optionsMacro:"Macro name: {name}",shortcutKey:"Shortcut key:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"Type one letter. An uppercase letter adds Shift.",invalidShortcut:"The shortcut key must be a single letter.",cannotDeleteMacro:"The end of this macro is unclear. Open the VBA editor to remove it.",shortcutInUse:"Another macro already uses this shortcut.",editorTitle:"Visual Basic Editor",editorTitleProject:"Visual Basic Editor - {project}",toolbar:"Standard",projectExplorer:"Project - {project}",projectTree:"Project Explorer",showExplorer:"Project Explorer",properties:"Properties - {module}",nameProperty:"(Name)",invalidModuleName:"Module names start with a letter and use only letters, numbers and underscores (at most 31 characters).",duplicateModuleName:"The name {name} is already in use.",insert:"Insert",insertModule:"Module",insertClassModule:"Class Module",removeModule:"Remove {module}...",removeTitle:"Remove Module",removeMessage:"Do you want to remove {module}? Its code is deleted.",removeConfirm:"Remove",cannotRemoveDocument:"A document module cannot be removed.",continueRun:"Continue",stepOver:"Step Over",stepOut:"Step Out",pauseRun:"Break",toggleBreakpoint:"Toggle Breakpoint",clearBreakpoints:"Clear All Breakpoints",pausedAt:"Paused in {procedure} at line {line}",locals:"Locals",watches:"Watches",callStack:"Call stack",addWatch:"Watch {name}",removeWatch:"Remove watch for {name}",localName:"Name",localType:"Type",localValue:"Value",notAvailable:"Out of scope",pauseToInspect:"Pause a macro to inspect its variables.",noWatches:"Choose a variable in Locals to watch it.",incompleteSnapshot:"Only part of the call stack or variables could be shown.",deferredAt:"Break requested in {procedure} at line {line}.",breakpointSet:"Breakpoint set in {module} at line {line}.",breakpointRemoved:"Breakpoint removed from {module} at line {line}.",runSub:"Run Sub",runShortcut:"Run Sub (F5)",reset:"Reset",undo:"Undo",redo:"Redo",find:"Find",replace:"Replace",procedure:"Procedure",declarations:"(Declarations)",object:"Object",general:"(General)",codePane:"{module} (Code)",codeHint:"Press Escape and then Tab to move out of the code.",position:"Ln {line}, Col {column}",noModule:"Select a module in the Project Explorer to see its code.",lockedTitle:"Project is unviewable",lockedMessage:"This VBA project is locked. Its modules cannot be viewed or changed.",readOnly:"Read-only: the code cannot be changed.",running:"Running",kindStandard:"Module",kindClass:"Class Module",kindDocument:"Document",kindForm:"UserForm",basicTitle:"Choose Basic modules",basicCopyTitle:"Save an ODS copy",basicCopyIntro:"Select the Basic modules to keep. Only include code you trust. The copy omits other scripts, event bindings and dialogs. Some workbook features may be lost. The original stays open.",basicCopyNone:"Save without macros",basicCopySelected:"Save with selected macros",basicIntro:"Select the modules this document needs, including any helpers. You can review the code before enabling macros.",basicNext:"Continue",basicEmpty:"No supported Basic modules were found in this document.",basicUnavailable:"The selected Basic modules could not be opened. Select only local modules with unique names.",basicReadOnly:"The imported Basic source is read-only. Changes to the document do not change the original macros.",basicTrust:"Enable only if you trust the selected modules ({modules}).",findWhat:"Find what:",replaceWith:"Replace with:",findNext:"Find Next",findPrevious:"Find Previous",replaceAll:"Replace All",matchCase:"Match Case",wholeWord:"Find Whole Word Only",closeFind:"Close Find",matchCount:"{current} of {total}",noMatches:"No matches",replacedCount:"{count} replaced",immediate:"Immediate",clearImmediate:"Clear Immediate window",errorList:"Errors",noProblems:"No problems found.",problemAt:"Line {line}, column {column}",severityError:"Error",severityWarning:"Warning",severityInfo:"Information",moreProblems:"{count} more problems are not listed.",immediateInput:"Immediate statement",immediatePlaceholder:"Type a statement, or ? and an expression, then press Enter",resizeExplorer:"Resize the Project Explorer",resizeBottom:"Resize the bottom panel",hidePanel:"Hide panel",showPanel:"Show panel",securityWarning:"SECURITY WARNING",securityRisk:"SECURITY RISK",trustDisabled:"Macros have been disabled.",trustSigned:"Macros have been disabled. The project is signed by {publisher}, who is not trusted.",trustSignedUnknown:"Macros have been disabled. The project is signed, but its publisher is not trusted.",trustSuspicious:"This VBA project looks unsafe, so its macros cannot be enabled.",trustInternet:"Macros are blocked because this file came from an untrusted source.",dismissMacroWarning:"Dismiss macro warning",enableContent:"Enable Content",details:"Details",autoExecTitle:"What runs automatically",autoExecIntro:"Enabling content runs these procedures at once:",autoExecNone:"Nothing runs automatically when content is enabled.",sessionNote:"This host does not expose document objects to VBA.",macrosOff:"Macros are turned off in this app.",enableToRun:"Macros are disabled. Select Enable Content on the message bar to run them.",projectLocked:"The project is locked.",projectUntrusted:"This file holds VBA code its file type does not declare, so the code is never shown or run.",projectUnreadable:"The VBA project could not be read, so its macros cannot be shown or run.",errorTitle:"Microsoft Visual Basic",runtimeError:`Run-time error '{number}':

{description}`,compileError:`Compile error:

{description}`,runStopped:"The macro was stopped: {message}",editFailed:"The change could not be made: {message}",groupObjectsExcel:"Microsoft Excel Objects",groupObjectsWord:"Microsoft Word Objects",groupObjectsPowerPoint:"Microsoft PowerPoint Objects",groupObjectsVisio:"Visio Objects",groupForms:"Forms",groupModules:"Modules",groupClassModules:"Class Modules",saveMacrosTitle:"Keep the macros?",saveMacrosMessage:"This file now has a VBA project, which its current file type cannot hold. Save it as a macro-enabled file (.{extension})?",noticeSignaturesRemoved:"The VBA project changed, so its digital signature was removed.",noticeMacroEnabled:"The file was saved as a macro-enabled file (.{extension}).",noticeMacrosDropped:"The file was saved without its macros.",saveCancelled:"Save cancelled. Your macros are still in the open document.",...I.en,iconCritical:"Error",iconQuestion:"Question",iconExclamation:"Warning",iconInformation:"Information",defaultTitle:"Visual Basic"},wt={ok:"Aceptar",cancel:"Cancelar",close:"Cerrar",abort:"Anular",retry:"Reintentar",ignore:"Omitir",yes:"S\xED",no:"No",macrosTitle:"Macro",macroName:"Nombre de la macro:",macroList:"Macros",macrosIn:"Macros en:",description:"Descripci\xF3n",run:"Ejecutar",stepInto:"Paso a paso",edit:"Modificar",create:"Crear",delete:"Eliminar",options:"Opciones...",noMacros:"Aqu\xED no hay macros.",noDescription:"Sin descripci\xF3n.",stepIntoUnavailable:"Paso a paso no est\xE1 disponible: este editor no tiene depurador.",macrosDisabled:"Las macros est\xE1n deshabilitadas en este documento.",createNeedsNewName:"Escriba un nombre de macro nuevo para crear una macro.",invalidMacroName:"Los nombres de macro empiezan por una letra y solo usan letras, n\xFAmeros y guiones bajos (255 caracteres como m\xE1ximo).",deleteTitle:"Eliminar macro",deleteMessage:"\xBFDesea eliminar la macro {name}?",optionsTitle:"Opciones de la macro",optionsMacro:"Nombre de la macro: {name}",shortcutKey:"Tecla de m\xE9todo abreviado:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+May\xFAs+",shortcutHint:"Escriba una letra. Una may\xFAscula a\xF1ade May\xFAs.",invalidShortcut:"La tecla de m\xE9todo abreviado debe ser una sola letra.",cannotDeleteMacro:"No se puede determinar el final de esta macro. Abra el editor de VBA para eliminarla.",shortcutInUse:"Otra macro ya usa este m\xE9todo abreviado.",editorTitle:"Editor de Visual Basic",editorTitleProject:"Editor de Visual Basic - {project}",toolbar:"Est\xE1ndar",projectExplorer:"Proyecto - {project}",projectTree:"Explorador de proyectos",showExplorer:"Explorador de proyectos",properties:"Propiedades - {module}",nameProperty:"(Name)",invalidModuleName:"Los nombres de m\xF3dulo empiezan por una letra y solo usan letras, n\xFAmeros y guiones bajos (31 caracteres como m\xE1ximo).",duplicateModuleName:"El nombre {name} ya est\xE1 en uso.",insert:"Insertar",insertModule:"M\xF3dulo",insertClassModule:"M\xF3dulo de clase",removeModule:"Quitar {module}...",removeTitle:"Quitar m\xF3dulo",removeMessage:"\xBFDesea quitar {module}? Su c\xF3digo se eliminar\xE1.",removeConfirm:"Quitar",cannotRemoveDocument:"Un m\xF3dulo de documento no se puede quitar.",continueRun:"Continuar",stepOver:"Paso a paso por procedimientos",stepOut:"Paso a paso para salir",pauseRun:"Interrumpir",toggleBreakpoint:"Alternar punto de interrupci\xF3n",clearBreakpoints:"Borrar todos los puntos de interrupci\xF3n",pausedAt:"En pausa en {procedure}, l\xEDnea {line}",locals:"Variables locales",watches:"Inspecciones",callStack:"Pila de llamadas",addWatch:"Inspeccionar {name}",removeWatch:"Quitar inspecci\xF3n de {name}",localName:"Nombre",localType:"Tipo",localValue:"Valor",notAvailable:"Fuera del \xE1mbito",pauseToInspect:"Pon una macro en pausa para ver sus variables.",noWatches:"Selecciona una variable local para inspeccionarla.",incompleteSnapshot:"Solo se muestra parte de la pila de llamadas o de las variables.",deferredAt:"Se solicit\xF3 una pausa en {procedure}, l\xEDnea {line}.",breakpointSet:"Punto de interrupci\xF3n establecido en {module}, l\xEDnea {line}.",breakpointRemoved:"Punto de interrupci\xF3n quitado de {module}, l\xEDnea {line}.",runSub:"Ejecutar Sub",runShortcut:"Ejecutar Sub (F5)",reset:"Restablecer",undo:"Deshacer",redo:"Rehacer",find:"Buscar",replace:"Reemplazar",procedure:"Procedimiento",declarations:"(Declaraciones)",object:"Objeto",general:"(General)",codePane:"{module} (C\xF3digo)",codeHint:"Presione Esc y luego Tab para salir del c\xF3digo.",position:"L\xEDn {line}, Col {column}",noModule:"Seleccione un m\xF3dulo en el Explorador de proyectos para ver su c\xF3digo.",lockedTitle:"El proyecto no se puede ver",lockedMessage:"Este proyecto de VBA est\xE1 bloqueado. Sus m\xF3dulos no se pueden ver ni cambiar.",readOnly:"Solo lectura: el c\xF3digo no se puede cambiar.",running:"En ejecuci\xF3n",kindStandard:"M\xF3dulo",kindClass:"M\xF3dulo de clase",kindDocument:"Documento",kindForm:"UserForm",basicTitle:"Elegir m\xF3dulos de Basic",basicCopyTitle:"Guardar una copia ODS",basicCopyIntro:"Seleccione los m\xF3dulos de Basic que quiera conservar. Incluya solo c\xF3digo de confianza. Se omiten los dem\xE1s scripts, las asignaciones de eventos y los di\xE1logos. Se pueden perder algunas funciones del libro. El original permanece abierto.",basicCopyNone:"Guardar sin macros",basicCopySelected:"Guardar con las macros seleccionadas",basicIntro:"Seleccione los m\xF3dulos que necesita el documento, incluidos los auxiliares. Puede revisar el c\xF3digo antes de habilitar las macros.",basicNext:"Continuar",basicEmpty:"No se encontraron m\xF3dulos de Basic compatibles en este documento.",basicUnavailable:"No se pudieron abrir los m\xF3dulos de Basic seleccionados. Seleccione solo m\xF3dulos locales con nombres \xFAnicos.",basicReadOnly:"El c\xF3digo de Basic importado es de solo lectura. Los cambios en el documento no modifican las macros originales.",basicTrust:"Habilite las macros solo si conf\xEDa en los m\xF3dulos seleccionados ({modules}).",findWhat:"Buscar:",replaceWith:"Reemplazar con:",findNext:"Buscar siguiente",findPrevious:"Buscar anterior",replaceAll:"Reemplazar todo",matchCase:"Coincidir may\xFAsculas y min\xFAsculas",wholeWord:"Solo palabras completas",closeFind:"Cerrar b\xFAsqueda",matchCount:"{current} de {total}",noMatches:"Sin coincidencias",replacedCount:"{count} reemplazados",immediate:"Inmediato",clearImmediate:"Borrar la ventana Inmediato",errorList:"Errores",noProblems:"No se encontraron problemas.",problemAt:"L\xEDnea {line}, columna {column}",severityError:"Error",severityWarning:"Advertencia",severityInfo:"Informaci\xF3n",moreProblems:"No se muestran {count} problemas m\xE1s.",immediateInput:"Instrucci\xF3n inmediata",immediatePlaceholder:"Escriba una instrucci\xF3n, o ? y una expresi\xF3n, y presione Entrar",resizeExplorer:"Cambiar el tama\xF1o del Explorador de proyectos",resizeBottom:"Cambiar el tama\xF1o del panel inferior",hidePanel:"Ocultar panel",showPanel:"Mostrar panel",securityWarning:"ADVERTENCIA DE SEGURIDAD",securityRisk:"RIESGO DE SEGURIDAD",trustDisabled:"Las macros se han deshabilitado.",trustSigned:"Las macros se han deshabilitado. El proyecto est\xE1 firmado por {publisher}, que no es de confianza.",trustSignedUnknown:"Las macros se han deshabilitado. El proyecto est\xE1 firmado, pero su editor no es de confianza.",trustSuspicious:"Este proyecto de VBA parece peligroso, por lo que sus macros no se pueden habilitar.",trustInternet:"Las macros est\xE1n bloqueadas porque este archivo procede de un origen no confiable.",dismissMacroWarning:"Cerrar aviso de macros",enableContent:"Habilitar contenido",details:"Detalles",autoExecTitle:"Qu\xE9 se ejecuta autom\xE1ticamente",autoExecIntro:"Habilitar el contenido ejecuta enseguida estos procedimientos:",autoExecNone:"Nada se ejecuta autom\xE1ticamente al habilitar el contenido.",sessionNote:"Este entorno no proporciona objetos de documento a VBA.",macrosOff:"Las macros est\xE1n desactivadas en esta aplicaci\xF3n.",enableToRun:"Las macros est\xE1n deshabilitadas. Seleccione Habilitar contenido en la barra de mensajes para ejecutarlas.",projectLocked:"El proyecto est\xE1 bloqueado.",projectUntrusted:"Este archivo contiene c\xF3digo VBA que su tipo de archivo no declara, por lo que el c\xF3digo nunca se muestra ni se ejecuta.",projectUnreadable:"No se pudo leer el proyecto VBA, por lo que sus macros no se pueden mostrar ni ejecutar.",errorTitle:"Microsoft Visual Basic",runtimeError:`Se ha producido el error '{number}' en tiempo de ejecuci\xF3n:

{description}`,compileError:`Error de compilaci\xF3n:

{description}`,runStopped:"La macro se detuvo: {message}",editFailed:"No se pudo realizar el cambio: {message}",groupObjectsExcel:"Microsoft Excel Objetos",groupObjectsWord:"Microsoft Word Objetos",groupObjectsPowerPoint:"Microsoft PowerPoint Objetos",groupObjectsVisio:"Objetos de Visio",groupForms:"Formularios",groupModules:"M\xF3dulos",groupClassModules:"M\xF3dulos de clase",saveMacrosTitle:"\xBFConservar las macros?",saveMacrosMessage:"Este archivo tiene ahora un proyecto VBA, que su tipo de archivo actual no puede contener. \xBFGuardarlo como archivo habilitado para macros (.{extension})?",noticeSignaturesRemoved:"El proyecto VBA cambi\xF3, por lo que se quit\xF3 su firma digital.",noticeMacroEnabled:"El archivo se guard\xF3 como archivo habilitado para macros (.{extension}).",noticeMacrosDropped:"El archivo se guard\xF3 sin sus macros.",saveCancelled:"Se cancel\xF3 el guardado. Las macros siguen en el documento abierto.",...I.es,iconCritical:"Error",iconQuestion:"Pregunta",iconExclamation:"Advertencia",iconInformation:"Informaci\xF3n",defaultTitle:"Visual Basic"},kt={ok:"OK",cancel:"Annuler",close:"Fermer",abort:"Abandonner",retry:"R\xE9essayer",ignore:"Ignorer",yes:"Oui",no:"Non",macrosTitle:"Macro",macroName:"Nom de la macro :",macroList:"Macros",macrosIn:"Macros dans :",description:"Description",run:"Ex\xE9cuter",stepInto:"Pas \xE0 pas d\xE9taill\xE9",edit:"Modifier",create:"Cr\xE9er",delete:"Supprimer",options:"Options...",noMacros:"Il n'y a aucune macro ici.",noDescription:"Aucune description.",stepIntoUnavailable:"Le pas \xE0 pas d\xE9taill\xE9 n'est pas disponible : cet \xE9diteur n'a pas de d\xE9bogueur.",macrosDisabled:"Les macros sont d\xE9sactiv\xE9es dans ce document.",createNeedsNewName:"Tapez un nouveau nom de macro pour cr\xE9er une macro.",invalidMacroName:"Un nom de macro commence par une lettre et ne contient que des lettres, des chiffres et des traits de soulignement (255 caract\xE8res au plus).",deleteTitle:"Supprimer la macro",deleteMessage:"Voulez-vous supprimer la macro {name} ?",optionsTitle:"Options de macro",optionsMacro:"Nom de la macro : {name}",shortcutKey:"Touche de raccourci :",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Maj+",shortcutHint:"Tapez une lettre. Une majuscule ajoute Maj.",invalidShortcut:"La touche de raccourci doit \xEAtre une seule lettre.",cannotDeleteMacro:"La fin de cette macro est incertaine. Ouvrez l\u2019\xE9diteur VBA pour la supprimer.",shortcutInUse:"Une autre macro utilise d\xE9j\xE0 ce raccourci.",editorTitle:"\xC9diteur Visual Basic",editorTitleProject:"\xC9diteur Visual Basic - {project}",toolbar:"Standard",projectExplorer:"Projet - {project}",projectTree:"Explorateur de projets",showExplorer:"Explorateur de projets",properties:"Propri\xE9t\xE9s - {module}",nameProperty:"(Name)",invalidModuleName:"Un nom de module commence par une lettre et ne contient que des lettres, des chiffres et des traits de soulignement (31 caract\xE8res au plus).",duplicateModuleName:"Le nom {name} est d\xE9j\xE0 utilis\xE9.",insert:"Insertion",insertModule:"Module",insertClassModule:"Module de classe",removeModule:"Supprimer {module}...",removeTitle:"Supprimer le module",removeMessage:"Voulez-vous supprimer {module} ? Son code est effac\xE9.",removeConfirm:"Supprimer",cannotRemoveDocument:"Un module de document ne peut pas \xEAtre supprim\xE9.",continueRun:"Continuer",stepOver:"Pas \xE0 pas principal",stepOut:"Pas \xE0 pas sortant",pauseRun:"Interrompre",toggleBreakpoint:"Basculer le point d\u2019arr\xEAt",clearBreakpoints:"Effacer tous les points d\u2019arr\xEAt",pausedAt:"En pause dans {procedure}, ligne {line}",locals:"Variables locales",watches:"Espions",callStack:"Pile des appels",addWatch:"Espionner {name}",removeWatch:"Supprimer l\u2019espion de {name}",localName:"Nom",localType:"Type",localValue:"Valeur",notAvailable:"Hors de port\xE9e",pauseToInspect:"Suspendez une macro pour examiner ses variables.",noWatches:"Choisissez une variable locale \xE0 espionner.",incompleteSnapshot:"La pile des appels ou les variables sont affich\xE9es en partie.",deferredAt:"Interruption demand\xE9e dans {procedure}, ligne {line}.",breakpointSet:"Point d\u2019arr\xEAt ajout\xE9 dans {module}, ligne {line}.",breakpointRemoved:"Point d\u2019arr\xEAt supprim\xE9 de {module}, ligne {line}.",runSub:"Ex\xE9cuter Sub",runShortcut:"Ex\xE9cuter Sub (F5)",reset:"R\xE9initialiser",undo:"Annuler",redo:"R\xE9tablir",find:"Rechercher",replace:"Remplacer",procedure:"Proc\xE9dure",declarations:"(D\xE9clarations)",object:"Objet",general:"(G\xE9n\xE9ral)",codePane:"{module} (Code)",codeHint:"Appuyez sur \xC9chap puis sur Tab pour quitter le code.",position:"Li {line}, Col {column}",noModule:"S\xE9lectionnez un module dans l'Explorateur de projets pour voir son code.",lockedTitle:"Projet non affichable",lockedMessage:"Ce projet VBA est verrouill\xE9. Ses modules ne peuvent \xEAtre ni affich\xE9s ni modifi\xE9s.",readOnly:"Lecture seule : le code ne peut pas \xEAtre modifi\xE9.",running:"En cours d'ex\xE9cution",kindStandard:"Module",kindClass:"Module de classe",kindDocument:"Document",kindForm:"UserForm",basicTitle:"Choisir les modules Basic",basicCopyTitle:"Enregistrer une copie ODS",basicCopyIntro:"S\xE9lectionnez les modules Basic \xE0 conserver. Incluez uniquement du code de confiance. La copie exclut les autres scripts, les associations d\u2019\xE9v\xE9nements et les bo\xEEtes de dialogue. Certaines fonctions du classeur peuvent \xEAtre perdues. L\u2019original reste ouvert.",basicCopyNone:"Enregistrer sans macros",basicCopySelected:"Enregistrer avec les macros s\xE9lectionn\xE9es",basicIntro:"S\xE9lectionnez les modules dont ce document a besoin, y compris les modules auxiliaires. Vous pourrez v\xE9rifier le code avant d\u2019activer les macros.",basicNext:"Continuer",basicEmpty:"Aucun module Basic pris en charge dans ce document.",basicUnavailable:"Impossible d\u2019ouvrir les modules Basic s\xE9lectionn\xE9s. S\xE9lectionnez uniquement des modules locaux portant des noms uniques.",basicReadOnly:"Le code Basic import\xE9 est en lecture seule. Les modifications du document ne changent pas les macros d\u2019origine.",basicTrust:"Activez les macros uniquement si vous faites confiance aux modules s\xE9lectionn\xE9s ({modules}).",findWhat:"Rechercher :",replaceWith:"Remplacer par :",findNext:"Suivant",findPrevious:"Pr\xE9c\xE9dent",replaceAll:"Remplacer tout",matchCase:"Respecter la casse",wholeWord:"Mot entier uniquement",closeFind:"Fermer la recherche",matchCount:"{current} sur {total}",noMatches:"Aucun r\xE9sultat",replacedCount:"{count} remplac\xE9(s)",immediate:"Ex\xE9cution",clearImmediate:"Effacer la fen\xEAtre Ex\xE9cution",errorList:"Erreurs",noProblems:"Aucun probl\xE8me trouv\xE9.",problemAt:"Ligne {line}, colonne {column}",severityError:"Erreur",severityWarning:"Avertissement",severityInfo:"Information",moreProblems:"{count} autres probl\xE8mes ne sont pas list\xE9s.",immediateInput:"Instruction d'ex\xE9cution",immediatePlaceholder:"Tapez une instruction, ou ? et une expression, puis appuyez sur Entr\xE9e",resizeExplorer:"Redimensionner l'Explorateur de projets",resizeBottom:"Redimensionner le volet inf\xE9rieur",hidePanel:"Masquer le volet",showPanel:"Afficher le volet",securityWarning:"AVERTISSEMENT DE S\xC9CURIT\xC9",securityRisk:"RISQUE DE S\xC9CURIT\xC9",trustDisabled:"Les macros ont \xE9t\xE9 d\xE9sactiv\xE9es.",trustSigned:"Les macros ont \xE9t\xE9 d\xE9sactiv\xE9es. Le projet est sign\xE9 par {publisher}, qui n'est pas approuv\xE9.",trustSignedUnknown:"Les macros ont \xE9t\xE9 d\xE9sactiv\xE9es. Le projet est sign\xE9, mais son \xE9diteur n'est pas approuv\xE9.",trustSuspicious:"Ce projet VBA semble dangereux, ses macros ne peuvent donc pas \xEAtre activ\xE9es.",trustInternet:"Les macros sont bloqu\xE9es, car ce fichier provient d'une source non fiable.",dismissMacroWarning:"Fermer l\u2019avertissement sur les macros",enableContent:"Activer le contenu",details:"D\xE9tails",autoExecTitle:"Ce qui s'ex\xE9cute automatiquement",autoExecIntro:"Activer le contenu ex\xE9cute aussit\xF4t ces proc\xE9dures :",autoExecNone:"Rien ne s'ex\xE9cute automatiquement lorsque le contenu est activ\xE9.",sessionNote:"Cet environnement ne fournit pas d\u2019objets de document \xE0 VBA.",macrosOff:"Les macros sont d\xE9sactiv\xE9es dans cette application.",enableToRun:"Les macros sont d\xE9sactiv\xE9es. S\xE9lectionnez Activer le contenu dans la barre de messages pour les ex\xE9cuter.",projectLocked:"Le projet est verrouill\xE9.",projectUntrusted:"Ce fichier contient du code VBA que son type de fichier ne d\xE9clare pas : ce code n'est jamais affich\xE9 ni ex\xE9cut\xE9.",projectUnreadable:"Le projet VBA n'a pas pu \xEAtre lu : ses macros ne peuvent \xEAtre ni affich\xE9es ni ex\xE9cut\xE9es.",errorTitle:"Microsoft Visual Basic",runtimeError:`Erreur d'ex\xE9cution '{number}' :

{description}`,compileError:`Erreur de compilation :

{description}`,runStopped:"La macro a \xE9t\xE9 arr\xEAt\xE9e : {message}",editFailed:"La modification n'a pas pu \xEAtre effectu\xE9e : {message}",groupObjectsExcel:"Microsoft Excel Objets",groupObjectsWord:"Microsoft Word Objets",groupObjectsPowerPoint:"Microsoft PowerPoint Objets",groupObjectsVisio:"Objets Visio",groupForms:"Feuilles",groupModules:"Modules",groupClassModules:"Modules de classe",saveMacrosTitle:"Conserver les macros ?",saveMacrosMessage:"Ce fichier contient maintenant un projet VBA, que son type de fichier actuel ne peut pas contenir. L'enregistrer comme fichier prenant en charge les macros (.{extension}) ?",noticeSignaturesRemoved:"Le projet VBA a chang\xE9 : sa signature num\xE9rique a \xE9t\xE9 supprim\xE9e.",noticeMacroEnabled:"Le fichier a \xE9t\xE9 enregistr\xE9 comme fichier prenant en charge les macros (.{extension}).",noticeMacrosDropped:"Le fichier a \xE9t\xE9 enregistr\xE9 sans ses macros.",saveCancelled:"Enregistrement annul\xE9. Vos macros restent dans le document ouvert.",...I.fr,iconCritical:"Erreur",iconQuestion:"Question",iconExclamation:"Avertissement",iconInformation:"Information",defaultTitle:"Visual Basic"},Mt={ok:"OK",cancel:"\u30AD\u30E3\u30F3\u30BB\u30EB",close:"\u9589\u3058\u308B",abort:"\u4E2D\u6B62",retry:"\u518D\u8A66\u884C",ignore:"\u7121\u8996",yes:"\u306F\u3044",no:"\u3044\u3044\u3048",macrosTitle:"\u30DE\u30AF\u30ED",macroName:"\u30DE\u30AF\u30ED\u540D:",macroList:"\u30DE\u30AF\u30ED",macrosIn:"\u30DE\u30AF\u30ED\u306E\u4FDD\u5B58\u5148:",description:"\u8AAC\u660E",run:"\u5B9F\u884C",stepInto:"\u30B9\u30C6\u30C3\u30D7 \u30A4\u30F3",edit:"\u7DE8\u96C6",create:"\u4F5C\u6210",delete:"\u524A\u9664",options:"\u30AA\u30D7\u30B7\u30E7\u30F3...",noMacros:"\u3053\u3053\u306B\u306F\u30DE\u30AF\u30ED\u304C\u3042\u308A\u307E\u305B\u3093\u3002",noDescription:"\u8AAC\u660E\u306F\u3042\u308A\u307E\u305B\u3093\u3002",stepIntoUnavailable:"\u30B9\u30C6\u30C3\u30D7 \u30A4\u30F3\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093: \u3053\u306E\u30A8\u30C7\u30A3\u30BF\u30FC\u306B\u306F\u30C7\u30D0\u30C3\u30AC\u30FC\u304C\u3042\u308A\u307E\u305B\u3093\u3002",macrosDisabled:"\u3053\u306E\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u3067\u306F\u30DE\u30AF\u30ED\u304C\u7121\u52B9\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002",createNeedsNewName:"\u30DE\u30AF\u30ED\u3092\u4F5C\u6210\u3059\u308B\u306B\u306F\u3001\u65B0\u3057\u3044\u30DE\u30AF\u30ED\u540D\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",invalidMacroName:"\u30DE\u30AF\u30ED\u540D\u306F\u6587\u5B57\u3067\u59CB\u3081\u3001\u6587\u5B57\u3001\u6570\u5B57\u3001\u30A2\u30F3\u30C0\u30FC\u30B9\u30B3\u30A2\u306E\u307F\u3092\u4F7F\u7528\u3057\u307E\u3059 (255 \u6587\u5B57\u4EE5\u5185)\u3002",deleteTitle:"\u30DE\u30AF\u30ED\u306E\u524A\u9664",deleteMessage:"\u30DE\u30AF\u30ED {name} \u3092\u524A\u9664\u3057\u307E\u3059\u304B?",optionsTitle:"\u30DE\u30AF\u30ED \u30AA\u30D7\u30B7\u30E7\u30F3",optionsMacro:"\u30DE\u30AF\u30ED\u540D: {name}",shortcutKey:"\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8 \u30AD\u30FC:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"\u6587\u5B57\u3092 1 \u3064\u5165\u529B\u3057\u307E\u3059\u3002\u5927\u6587\u5B57\u306B\u3059\u308B\u3068 Shift \u304C\u52A0\u308F\u308A\u307E\u3059\u3002",invalidShortcut:"\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8 \u30AD\u30FC\u306F 1 \u6587\u5B57\u306B\u3059\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002",cannotDeleteMacro:"\u3053\u306E\u30DE\u30AF\u30ED\u306E\u672B\u5C3E\u3092\u7279\u5B9A\u3067\u304D\u307E\u305B\u3093\u3002VBA \u30A8\u30C7\u30A3\u30BF\u30FC\u3067\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002",shortcutInUse:"\u3053\u306E\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8\u306F\u4ED6\u306E\u30DE\u30AF\u30ED\u3067\u4F7F\u7528\u3055\u308C\u3066\u3044\u307E\u3059\u3002",editorTitle:"Visual Basic Editor",editorTitleProject:"Visual Basic Editor - {project}",toolbar:"\u6A19\u6E96",projectExplorer:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8 - {project}",projectTree:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8 \u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC",showExplorer:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8 \u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC",properties:"\u30D7\u30ED\u30D1\u30C6\u30A3 - {module}",nameProperty:"(\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u540D)",invalidModuleName:"\u30E2\u30B8\u30E5\u30FC\u30EB\u540D\u306F\u6587\u5B57\u3067\u59CB\u3081\u3001\u6587\u5B57\u3001\u6570\u5B57\u3001\u30A2\u30F3\u30C0\u30FC\u30B9\u30B3\u30A2\u306E\u307F\u3092\u4F7F\u7528\u3057\u307E\u3059 (31 \u6587\u5B57\u4EE5\u5185)\u3002",duplicateModuleName:"\u540D\u524D {name} \u306F\u65E2\u306B\u4F7F\u308F\u308C\u3066\u3044\u307E\u3059\u3002",insert:"\u633F\u5165",insertModule:"\u6A19\u6E96\u30E2\u30B8\u30E5\u30FC\u30EB",insertClassModule:"\u30AF\u30E9\u30B9 \u30E2\u30B8\u30E5\u30FC\u30EB",removeModule:"{module} \u306E\u89E3\u653E...",removeTitle:"\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u89E3\u653E",removeMessage:"{module} \u3092\u89E3\u653E\u3057\u307E\u3059\u304B? \u30B3\u30FC\u30C9\u306F\u524A\u9664\u3055\u308C\u307E\u3059\u3002",removeConfirm:"\u89E3\u653E",cannotRemoveDocument:"\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8 \u30E2\u30B8\u30E5\u30FC\u30EB\u306F\u89E3\u653E\u3067\u304D\u307E\u305B\u3093\u3002",continueRun:"\u7D9A\u884C",stepOver:"\u30B9\u30C6\u30C3\u30D7 \u30AA\u30FC\u30D0\u30FC",stepOut:"\u30B9\u30C6\u30C3\u30D7 \u30A2\u30A6\u30C8",pauseRun:"\u4E2D\u65AD",toggleBreakpoint:"\u30D6\u30EC\u30FC\u30AF\u30DD\u30A4\u30F3\u30C8\u306E\u8A2D\u5B9A\u3068\u89E3\u9664",clearBreakpoints:"\u3059\u3079\u3066\u306E\u30D6\u30EC\u30FC\u30AF\u30DD\u30A4\u30F3\u30C8\u3092\u89E3\u9664",pausedAt:"{procedure} \u306E {line} \u884C\u76EE\u3067\u4E00\u6642\u505C\u6B62",locals:"\u30ED\u30FC\u30AB\u30EB",watches:"\u30A6\u30A9\u30C3\u30C1",callStack:"\u547C\u3073\u51FA\u3057\u5C65\u6B74",addWatch:"{name} \u3092\u30A6\u30A9\u30C3\u30C1\u306B\u8FFD\u52A0",removeWatch:"{name} \u3092\u30A6\u30A9\u30C3\u30C1\u304B\u3089\u524A\u9664",localName:"\u540D\u524D",localType:"\u578B",localValue:"\u5024",notAvailable:"\u30B9\u30B3\u30FC\u30D7\u5916",pauseToInspect:"\u30DE\u30AF\u30ED\u3092\u4E00\u6642\u505C\u6B62\u3059\u308B\u3068\u5909\u6570\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002",noWatches:"\u30ED\u30FC\u30AB\u30EB\u3067\u30A6\u30A9\u30C3\u30C1\u3059\u308B\u5909\u6570\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",incompleteSnapshot:"\u547C\u3073\u51FA\u3057\u5C65\u6B74\u307E\u305F\u306F\u5909\u6570\u306E\u4E00\u90E8\u306E\u307F\u304C\u8868\u793A\u3055\u308C\u3066\u3044\u307E\u3059\u3002",deferredAt:"{procedure} \u306E {line} \u884C\u76EE\u3067\u4E2D\u65AD\u304C\u8981\u6C42\u3055\u308C\u307E\u3057\u305F\u3002",breakpointSet:"{module} \u306E {line} \u884C\u76EE\u306B\u30D6\u30EC\u30FC\u30AF\u30DD\u30A4\u30F3\u30C8\u3092\u8A2D\u5B9A\u3057\u307E\u3057\u305F\u3002",breakpointRemoved:"{module} \u306E {line} \u884C\u76EE\u306E\u30D6\u30EC\u30FC\u30AF\u30DD\u30A4\u30F3\u30C8\u3092\u89E3\u9664\u3057\u307E\u3057\u305F\u3002",runSub:"Sub \u306E\u5B9F\u884C",runShortcut:"Sub \u306E\u5B9F\u884C (F5)",reset:"\u30EA\u30BB\u30C3\u30C8",undo:"\u5143\u306B\u623B\u3059",redo:"\u3084\u308A\u76F4\u3057",find:"\u691C\u7D22",replace:"\u7F6E\u63DB",procedure:"\u30D7\u30ED\u30B7\u30FC\u30B8\u30E3",declarations:"(Declarations)",object:"\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8",general:"(General)",codePane:"{module} (\u30B3\u30FC\u30C9)",codeHint:"Esc \u30AD\u30FC\u3092\u62BC\u3057\u3066\u304B\u3089 Tab \u30AD\u30FC\u3092\u62BC\u3059\u3068\u3001\u30B3\u30FC\u30C9\u304B\u3089\u79FB\u52D5\u3057\u307E\u3059\u3002",position:"\u884C {line}\u3001\u5217 {column}",noModule:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8 \u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u3067\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u3076\u3068\u3001\u305D\u306E\u30B3\u30FC\u30C9\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002",lockedTitle:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u8868\u793A\u3067\u304D\u307E\u305B\u3093",lockedMessage:"\u3053\u306E VBA \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u30ED\u30C3\u30AF\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u8868\u793A\u3084\u5909\u66F4\u306F\u3067\u304D\u307E\u305B\u3093\u3002",readOnly:"\u8AAD\u307F\u53D6\u308A\u5C02\u7528: \u30B3\u30FC\u30C9\u306F\u5909\u66F4\u3067\u304D\u307E\u305B\u3093\u3002",running:"\u5B9F\u884C\u4E2D",kindStandard:"\u6A19\u6E96\u30E2\u30B8\u30E5\u30FC\u30EB",kindClass:"\u30AF\u30E9\u30B9 \u30E2\u30B8\u30E5\u30FC\u30EB",kindDocument:"\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8",kindForm:"\u30E6\u30FC\u30B6\u30FC \u30D5\u30A9\u30FC\u30E0",basicTitle:"Basic \u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u9078\u629E",basicCopyTitle:"ODS \u306E\u30B3\u30D4\u30FC\u3092\u4FDD\u5B58",basicCopyIntro:"\u6B8B\u3059 Basic \u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u4FE1\u983C\u3067\u304D\u308B\u30B3\u30FC\u30C9\u306E\u307F\u3092\u542B\u3081\u3066\u304F\u3060\u3055\u3044\u3002\u307B\u304B\u306E\u30B9\u30AF\u30EA\u30D7\u30C8\u3001\u30A4\u30D9\u30F3\u30C8\u306E\u5272\u308A\u5F53\u3066\u3001\u30C0\u30A4\u30A2\u30ED\u30B0\u306F\u9664\u5916\u3055\u308C\u307E\u3059\u3002\u30D6\u30C3\u30AF\u306E\u4E00\u90E8\u306E\u6A5F\u80FD\u304C\u5931\u308F\u308C\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059\u3002\u5143\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u958B\u3044\u305F\u307E\u307E\u306B\u306A\u308A\u307E\u3059\u3002",basicCopyNone:"\u30DE\u30AF\u30ED\u306A\u3057\u3067\u4FDD\u5B58",basicCopySelected:"\u9078\u629E\u3057\u305F\u30DE\u30AF\u30ED\u3092\u542B\u3081\u3066\u4FDD\u5B58",basicIntro:"\u88DC\u52A9\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u542B\u3081\u3001\u3053\u306E\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u306B\u5FC5\u8981\u306A\u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u30DE\u30AF\u30ED\u3092\u6709\u52B9\u306B\u3059\u308B\u524D\u306B\u30B3\u30FC\u30C9\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002",basicNext:"\u7D9A\u884C",basicEmpty:"\u3053\u306E\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u306B\u5BFE\u5FDC\u3059\u308B Basic \u30E2\u30B8\u30E5\u30FC\u30EB\u304C\u3042\u308A\u307E\u305B\u3093\u3002",basicUnavailable:"\u9078\u629E\u3057\u305F Basic \u30E2\u30B8\u30E5\u30FC\u30EB\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u540D\u524D\u304C\u91CD\u8907\u3057\u306A\u3044\u30ED\u30FC\u30AB\u30EB\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u307F\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",basicReadOnly:"\u30A4\u30F3\u30DD\u30FC\u30C8\u3057\u305F Basic \u30B3\u30FC\u30C9\u306F\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u3067\u3059\u3002\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u3092\u5909\u66F4\u3057\u3066\u3082\u5143\u306E\u30DE\u30AF\u30ED\u306F\u5909\u66F4\u3055\u308C\u307E\u305B\u3093\u3002",basicTrust:"\u9078\u629E\u3057\u305F\u30E2\u30B8\u30E5\u30FC\u30EB\uFF08{modules}\uFF09\u3092\u4FE1\u983C\u3067\u304D\u308B\u5834\u5408\u306B\u306E\u307F\u6709\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",findWhat:"\u691C\u7D22\u3059\u308B\u6587\u5B57\u5217:",replaceWith:"\u7F6E\u63DB\u5F8C\u306E\u6587\u5B57\u5217:",findNext:"\u6B21\u3092\u691C\u7D22",findPrevious:"\u524D\u3092\u691C\u7D22",replaceAll:"\u3059\u3079\u3066\u7F6E\u63DB",matchCase:"\u5927\u6587\u5B57\u3068\u5C0F\u6587\u5B57\u3092\u533A\u5225\u3059\u308B",wholeWord:"\u5B8C\u5168\u306B\u4E00\u81F4\u3059\u308B\u5358\u8A9E\u3060\u3051\u3092\u691C\u7D22\u3059\u308B",closeFind:"\u691C\u7D22\u3092\u9589\u3058\u308B",matchCount:"{current} / {total}",noMatches:"\u4E00\u81F4\u306A\u3057",replacedCount:"{count} \u4EF6\u7F6E\u63DB\u3057\u307E\u3057\u305F",immediate:"\u30A4\u30DF\u30C7\u30A3\u30A8\u30A4\u30C8",clearImmediate:"\u30A4\u30DF\u30C7\u30A3\u30A8\u30A4\u30C8 \u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u30AF\u30EA\u30A2",errorList:"\u30A8\u30E9\u30FC",noProblems:"\u554F\u984C\u306F\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",problemAt:"{line} \u884C\u3001{column} \u5217",severityError:"\u30A8\u30E9\u30FC",severityWarning:"\u8B66\u544A",severityInfo:"\u60C5\u5831",moreProblems:"\u307B\u304B\u306B {count} \u4EF6\u306E\u554F\u984C\u304C\u3042\u308A\u307E\u3059 (\u4E00\u89A7\u306B\u306F\u8868\u793A\u3055\u308C\u307E\u305B\u3093)\u3002",immediateInput:"\u30A4\u30DF\u30C7\u30A3\u30A8\u30A4\u30C8 \u30B9\u30C6\u30FC\u30C8\u30E1\u30F3\u30C8",immediatePlaceholder:"\u30B9\u30C6\u30FC\u30C8\u30E1\u30F3\u30C8\u3001\u307E\u305F\u306F ? \u3068\u5F0F\u3092\u5165\u529B\u3057\u3066 Enter \u30AD\u30FC\u3092\u62BC\u3057\u307E\u3059",resizeExplorer:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8 \u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306E\u30B5\u30A4\u30BA\u3092\u5909\u66F4",resizeBottom:"\u4E0B\u90E8\u30A6\u30A3\u30F3\u30C9\u30A6\u306E\u30B5\u30A4\u30BA\u3092\u5909\u66F4",hidePanel:"\u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u975E\u8868\u793A",showPanel:"\u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u8868\u793A",securityWarning:"\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u306E\u8B66\u544A",securityRisk:"\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3 \u30EA\u30B9\u30AF",trustDisabled:"\u30DE\u30AF\u30ED\u304C\u7121\u52B9\u306B\u3055\u308C\u307E\u3057\u305F\u3002",trustSigned:"\u30DE\u30AF\u30ED\u304C\u7121\u52B9\u306B\u3055\u308C\u307E\u3057\u305F\u3002\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F {publisher} \u306B\u3088\u3063\u3066\u7F72\u540D\u3055\u308C\u3066\u3044\u307E\u3059\u304C\u3001\u4FE1\u983C\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",trustSignedUnknown:"\u30DE\u30AF\u30ED\u304C\u7121\u52B9\u306B\u3055\u308C\u307E\u3057\u305F\u3002\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u7F72\u540D\u3055\u308C\u3066\u3044\u307E\u3059\u304C\u3001\u767A\u884C\u5143\u304C\u4FE1\u983C\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",trustSuspicious:"\u3053\u306E VBA \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u5B89\u5168\u3067\u306A\u3044\u53EF\u80FD\u6027\u304C\u3042\u308B\u305F\u3081\u3001\u30DE\u30AF\u30ED\u3092\u6709\u52B9\u306B\u3067\u304D\u307E\u305B\u3093\u3002",trustInternet:"\u3053\u306E\u30D5\u30A1\u30A4\u30EB\u306F\u4FE1\u983C\u3055\u308C\u3066\u3044\u306A\u3044\u30BD\u30FC\u30B9\u304B\u3089\u53D6\u5F97\u3055\u308C\u305F\u305F\u3081\u3001\u30DE\u30AF\u30ED\u304C\u30D6\u30ED\u30C3\u30AF\u3055\u308C\u3066\u3044\u307E\u3059\u3002",dismissMacroWarning:"\u30DE\u30AF\u30ED\u306E\u8B66\u544A\u3092\u9589\u3058\u308B",enableContent:"\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u6709\u52B9\u5316",details:"\u8A73\u7D30",autoExecTitle:"\u81EA\u52D5\u7684\u306B\u5B9F\u884C\u3055\u308C\u308B\u3082\u306E",autoExecIntro:"\u30B3\u30F3\u30C6\u30F3\u30C4\u3092\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u6B21\u306E\u30D7\u30ED\u30B7\u30FC\u30B8\u30E3\u304C\u3059\u3050\u306B\u5B9F\u884C\u3055\u308C\u307E\u3059:",autoExecNone:"\u30B3\u30F3\u30C6\u30F3\u30C4\u3092\u6709\u52B9\u306B\u3057\u3066\u3082\u3001\u81EA\u52D5\u7684\u306B\u5B9F\u884C\u3055\u308C\u308B\u3082\u306E\u306F\u3042\u308A\u307E\u305B\u3093\u3002",sessionNote:"\u3053\u306E\u74B0\u5883\u3067\u306F VBA \u304B\u3089\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8 \u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u3092\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002",macrosOff:"\u3053\u306E\u30A2\u30D7\u30EA\u3067\u306F\u30DE\u30AF\u30ED\u304C\u30AA\u30D5\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002",enableToRun:"\u30DE\u30AF\u30ED\u306F\u7121\u52B9\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002\u5B9F\u884C\u3059\u308B\u306B\u306F\u3001\u30E1\u30C3\u30BB\u30FC\u30B8 \u30D0\u30FC\u306E [\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u6709\u52B9\u5316] \u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",projectLocked:"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306F\u30ED\u30C3\u30AF\u3055\u308C\u3066\u3044\u307E\u3059\u3002",projectUntrusted:"\u3053\u306E\u30D5\u30A1\u30A4\u30EB\u306B\u306F\u3001\u30D5\u30A1\u30A4\u30EB\u306E\u7A2E\u985E\u304C\u5BA3\u8A00\u3057\u3066\u3044\u306A\u3044 VBA \u30B3\u30FC\u30C9\u304C\u542B\u307E\u308C\u3066\u3044\u308B\u305F\u3081\u3001\u305D\u306E\u30B3\u30FC\u30C9\u306F\u8868\u793A\u3082\u5B9F\u884C\u3082\u3055\u308C\u307E\u305B\u3093\u3002",projectUnreadable:"VBA \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u8AAD\u307F\u53D6\u308C\u306A\u304B\u3063\u305F\u305F\u3081\u3001\u30DE\u30AF\u30ED\u3092\u8868\u793A\u307E\u305F\u306F\u5B9F\u884C\u3067\u304D\u307E\u305B\u3093\u3002",errorTitle:"Microsoft Visual Basic",runtimeError:`\u5B9F\u884C\u6642\u30A8\u30E9\u30FC '{number}':

{description}`,compileError:`\u30B3\u30F3\u30D1\u30A4\u30EB \u30A8\u30E9\u30FC:

{description}`,runStopped:"\u30DE\u30AF\u30ED\u306F\u505C\u6B62\u3055\u308C\u307E\u3057\u305F: {message}",editFailed:"\u5909\u66F4\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: {message}",groupObjectsExcel:"Microsoft Excel Objects",groupObjectsWord:"Microsoft Word Objects",groupObjectsPowerPoint:"Microsoft PowerPoint Objects",groupObjectsVisio:"Visio Objects",groupForms:"\u30D5\u30A9\u30FC\u30E0",groupModules:"\u6A19\u6E96\u30E2\u30B8\u30E5\u30FC\u30EB",groupClassModules:"\u30AF\u30E9\u30B9 \u30E2\u30B8\u30E5\u30FC\u30EB",saveMacrosTitle:"\u30DE\u30AF\u30ED\u3092\u4FDD\u6301\u3057\u307E\u3059\u304B?",saveMacrosMessage:"\u3053\u306E\u30D5\u30A1\u30A4\u30EB\u306B\u306F VBA \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u304C\u542B\u307E\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u304C\u3001\u73FE\u5728\u306E\u30D5\u30A1\u30A4\u30EB\u306E\u7A2E\u985E\u3067\u306F\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002\u30DE\u30AF\u30ED\u6709\u52B9\u30D5\u30A1\u30A4\u30EB (.{extension}) \u3068\u3057\u3066\u4FDD\u5B58\u3057\u307E\u3059\u304B?",noticeSignaturesRemoved:"VBA \u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u3001\u30C7\u30B8\u30BF\u30EB\u7F72\u540D\u306F\u524A\u9664\u3055\u308C\u307E\u3057\u305F\u3002",noticeMacroEnabled:"\u30D5\u30A1\u30A4\u30EB\u306F\u30DE\u30AF\u30ED\u6709\u52B9\u30D5\u30A1\u30A4\u30EB (.{extension}) \u3068\u3057\u3066\u4FDD\u5B58\u3055\u308C\u307E\u3057\u305F\u3002",noticeMacrosDropped:"\u30D5\u30A1\u30A4\u30EB\u306F\u30DE\u30AF\u30ED\u306A\u3057\u3067\u4FDD\u5B58\u3055\u308C\u307E\u3057\u305F\u3002",saveCancelled:"\u4FDD\u5B58\u3092\u30AD\u30E3\u30F3\u30BB\u30EB\u3057\u307E\u3057\u305F\u3002\u30DE\u30AF\u30ED\u306F\u958B\u3044\u3066\u3044\u308B\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u306B\u6B8B\u3063\u3066\u3044\u307E\u3059\u3002",...I.ja,iconCritical:"\u30A8\u30E9\u30FC",iconQuestion:"\u8CEA\u554F",iconExclamation:"\u8B66\u544A",iconInformation:"\u60C5\u5831",defaultTitle:"Visual Basic"},$t={ok:"\uD655\uC778",cancel:"\uCDE8\uC18C",close:"\uB2EB\uAE30",abort:"\uC911\uB2E8",retry:"\uB2E4\uC2DC \uC2DC\uB3C4",ignore:"\uBB34\uC2DC",yes:"\uC608",no:"\uC544\uB2C8\uC694",macrosTitle:"\uB9E4\uD06C\uB85C",macroName:"\uB9E4\uD06C\uB85C \uC774\uB984:",macroList:"\uB9E4\uD06C\uB85C",macrosIn:"\uB9E4\uD06C\uB85C \uC704\uCE58:",description:"\uC124\uBA85",run:"\uC2E4\uD589",stepInto:"\uD55C \uB2E8\uACC4\uC529 \uCF54\uB4DC \uC2E4\uD589",edit:"\uD3B8\uC9D1",create:"\uB9CC\uB4E4\uAE30",delete:"\uC0AD\uC81C",options:"\uC635\uC158...",noMacros:"\uC5EC\uAE30\uC5D0\uB294 \uB9E4\uD06C\uB85C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",noDescription:"\uC124\uBA85\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",stepIntoUnavailable:"\uD55C \uB2E8\uACC4\uC529 \uCF54\uB4DC \uC2E4\uD589\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC774 \uD3B8\uC9D1\uAE30\uC5D0\uB294 \uB514\uBC84\uAC70\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",macrosDisabled:"\uC774 \uBB38\uC11C\uC5D0\uC11C\uB294 \uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",createNeedsNewName:"\uB9E4\uD06C\uB85C\uB97C \uB9CC\uB4E4\uB824\uBA74 \uC0C8 \uB9E4\uD06C\uB85C \uC774\uB984\uC744 \uC785\uB825\uD558\uC138\uC694.",invalidMacroName:"\uB9E4\uD06C\uB85C \uC774\uB984\uC740 \uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uBB38\uC790, \uC22B\uC790, \uBC11\uC904\uB9CC \uC0AC\uC6A9\uD569\uB2C8\uB2E4(\uCD5C\uB300 255\uC790).",deleteTitle:"\uB9E4\uD06C\uB85C \uC0AD\uC81C",deleteMessage:"{name} \uB9E4\uD06C\uB85C\uB97C \uC0AD\uC81C\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?",optionsTitle:"\uB9E4\uD06C\uB85C \uC635\uC158",optionsMacro:"\uB9E4\uD06C\uB85C \uC774\uB984: {name}",shortcutKey:"\uBC14\uB85C \uAC00\uAE30 \uD0A4:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"\uBB38\uC790 \uD558\uB098\uB97C \uC785\uB825\uD558\uC138\uC694. \uB300\uBB38\uC790\uB97C \uC785\uB825\uD558\uBA74 Shift\uAC00 \uCD94\uAC00\uB429\uB2C8\uB2E4.",invalidShortcut:"\uBC14\uB85C \uAC00\uAE30 \uD0A4\uB294 \uBB38\uC790 \uD558\uB098\uC5EC\uC57C \uD569\uB2C8\uB2E4.",cannotDeleteMacro:"\uC774 \uB9E4\uD06C\uB85C\uC758 \uB05D\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. VBA \uD3B8\uC9D1\uAE30\uB97C \uC5F4\uC5B4 \uC0AD\uC81C\uD558\uC138\uC694.",shortcutInUse:"\uB2E4\uB978 \uB9E4\uD06C\uB85C\uC5D0\uC11C \uC774\uBBF8 \uC774 \uBC14\uB85C \uAC00\uAE30 \uD0A4\uB97C \uC0AC\uC6A9\uD558\uACE0 \uC788\uC2B5\uB2C8\uB2E4.",editorTitle:"Visual Basic \uD3B8\uC9D1\uAE30",editorTitleProject:"Visual Basic \uD3B8\uC9D1\uAE30 - {project}",toolbar:"\uD45C\uC900",projectExplorer:"\uD504\uB85C\uC81D\uD2B8 - {project}",projectTree:"\uD504\uB85C\uC81D\uD2B8 \uD0D0\uC0C9\uAE30",showExplorer:"\uD504\uB85C\uC81D\uD2B8 \uD0D0\uC0C9\uAE30",properties:"\uC18D\uC131 - {module}",nameProperty:"(\uC774\uB984)",invalidModuleName:"\uBAA8\uB4C8 \uC774\uB984\uC740 \uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uBB38\uC790, \uC22B\uC790, \uBC11\uC904\uB9CC \uC0AC\uC6A9\uD569\uB2C8\uB2E4(\uCD5C\uB300 31\uC790).",duplicateModuleName:"{name} \uC774\uB984\uC740 \uC774\uBBF8 \uC0AC\uC6A9 \uC911\uC785\uB2C8\uB2E4.",insert:"\uC0BD\uC785",insertModule:"\uBAA8\uB4C8",insertClassModule:"\uD074\uB798\uC2A4 \uBAA8\uB4C8",removeModule:"{module} \uC81C\uAC70...",removeTitle:"\uBAA8\uB4C8 \uC81C\uAC70",removeMessage:"{module}\uC744(\uB97C) \uC81C\uAC70\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C? \uCF54\uB4DC\uAC00 \uC0AD\uC81C\uB429\uB2C8\uB2E4.",removeConfirm:"\uC81C\uAC70",cannotRemoveDocument:"\uBB38\uC11C \uBAA8\uB4C8\uC740 \uC81C\uAC70\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",continueRun:"\uACC4\uC18D",stepOver:"\uD504\uB85C\uC2DC\uC800 \uB2E8\uC704 \uC2E4\uD589",stepOut:"\uD504\uB85C\uC2DC\uC800 \uB098\uAC00\uAE30",pauseRun:"\uC911\uB2E8",toggleBreakpoint:"\uC911\uB2E8\uC810 \uC124\uC815/\uD574\uC81C",clearBreakpoints:"\uBAA8\uB4E0 \uC911\uB2E8\uC810 \uC9C0\uC6B0\uAE30",pausedAt:"{procedure}\uC758 {line}\uD589\uC5D0\uC11C \uC77C\uC2DC \uC911\uC9C0\uB428",locals:"\uC9C0\uC5ED \uBCC0\uC218",watches:"\uC870\uC0AC\uC2DD",callStack:"\uD638\uCD9C \uC2A4\uD0DD",addWatch:"{name} \uC870\uC0AC\uC2DD \uCD94\uAC00",removeWatch:"{name} \uC870\uC0AC\uC2DD \uC81C\uAC70",localName:"\uC774\uB984",localType:"\uD615\uC2DD",localValue:"\uAC12",notAvailable:"\uBC94\uC704 \uBC16",pauseToInspect:"\uB9E4\uD06C\uB85C\uB97C \uC77C\uC2DC \uC911\uC9C0\uD558\uC5EC \uBCC0\uC218\uB97C \uD655\uC778\uD558\uC138\uC694.",noWatches:"\uC9C0\uC5ED \uBCC0\uC218\uC5D0\uC11C \uC870\uC0AC\uD560 \uBCC0\uC218\uB97C \uC120\uD0DD\uD558\uC138\uC694.",incompleteSnapshot:"\uD638\uCD9C \uC2A4\uD0DD \uB610\uB294 \uBCC0\uC218\uC758 \uC77C\uBD80\uB9CC \uD45C\uC2DC\uB429\uB2C8\uB2E4.",deferredAt:"{procedure}\uC758 {line}\uD589\uC5D0\uC11C \uC911\uB2E8\uC744 \uC694\uCCAD\uD588\uC2B5\uB2C8\uB2E4.",breakpointSet:"{module}\uC758 {line}\uD589\uC5D0 \uC911\uB2E8\uC810\uC744 \uC124\uC815\uD588\uC2B5\uB2C8\uB2E4.",breakpointRemoved:"{module}\uC758 {line}\uD589\uC5D0\uC11C \uC911\uB2E8\uC810\uC744 \uC81C\uAC70\uD588\uC2B5\uB2C8\uB2E4.",runSub:"Sub \uC2E4\uD589",runShortcut:"Sub \uC2E4\uD589 (F5)",reset:"\uC7AC\uC124\uC815",undo:"\uC2E4\uD589 \uCDE8\uC18C",redo:"\uB2E4\uC2DC \uC2E4\uD589",find:"\uCC3E\uAE30",replace:"\uBC14\uAFB8\uAE30",procedure:"\uD504\uB85C\uC2DC\uC800",declarations:"(\uC120\uC5B8)",object:"\uAC1C\uCCB4",general:"(\uC77C\uBC18)",codePane:"{module} (\uCF54\uB4DC)",codeHint:"\uCF54\uB4DC\uC5D0\uC11C \uB098\uAC00\uB824\uBA74 Esc \uD0A4\uB97C \uB204\uB978 \uB2E4\uC74C Tab \uD0A4\uB97C \uB204\uB974\uC138\uC694.",position:"\uC904 {line}, \uC5F4 {column}",noModule:"\uD504\uB85C\uC81D\uD2B8 \uD0D0\uC0C9\uAE30\uC5D0\uC11C \uBAA8\uB4C8\uC744 \uC120\uD0DD\uD558\uBA74 \uD574\uB2F9 \uCF54\uB4DC\uAC00 \uD45C\uC2DC\uB429\uB2C8\uB2E4.",lockedTitle:"\uD504\uB85C\uC81D\uD2B8\uB97C \uBCFC \uC218 \uC5C6\uC74C",lockedMessage:"\uC774 VBA \uD504\uB85C\uC81D\uD2B8\uB294 \uC7A0\uACA8 \uC788\uC2B5\uB2C8\uB2E4. \uBAA8\uB4C8\uC744 \uBCF4\uAC70\uB098 \uBCC0\uACBD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",readOnly:"\uC77D\uAE30 \uC804\uC6A9: \uCF54\uB4DC\uB97C \uBCC0\uACBD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",running:"\uC2E4\uD589 \uC911",kindStandard:"\uBAA8\uB4C8",kindClass:"\uD074\uB798\uC2A4 \uBAA8\uB4C8",kindDocument:"\uBB38\uC11C",kindForm:"\uC0AC\uC6A9\uC790 \uC815\uC758 \uD3FC",basicTitle:"Basic \uBAA8\uB4C8 \uC120\uD0DD",basicCopyTitle:"ODS \uC0AC\uBCF8 \uC800\uC7A5",basicCopyIntro:"\uC720\uC9C0\uD560 Basic \uBAA8\uB4C8\uC744 \uC120\uD0DD\uD558\uC138\uC694. \uC2E0\uB8B0\uD560 \uC218 \uC788\uB294 \uCF54\uB4DC\uB9CC \uD3EC\uD568\uD558\uC138\uC694. \uB2E4\uB978 \uC2A4\uD06C\uB9BD\uD2B8, \uC774\uBCA4\uD2B8 \uC5F0\uACB0 \uBC0F \uB300\uD654 \uC0C1\uC790\uB294 \uC0AC\uBCF8\uC5D0\uC11C \uC81C\uC678\uB429\uB2C8\uB2E4. \uD1B5\uD569 \uBB38\uC11C\uC758 \uC77C\uBD80 \uAE30\uB2A5\uC774 \uC190\uC2E4\uB420 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC6D0\uBCF8\uC740 \uC5F4\uB9B0 \uC0C1\uD0DC\uB85C \uC720\uC9C0\uB429\uB2C8\uB2E4.",basicCopyNone:"\uB9E4\uD06C\uB85C \uC5C6\uC774 \uC800\uC7A5",basicCopySelected:"\uC120\uD0DD\uD55C \uB9E4\uD06C\uB85C\uC640 \uD568\uAED8 \uC800\uC7A5",basicIntro:"\uBCF4\uC870 \uBAA8\uB4C8\uC744 \uD3EC\uD568\uD558\uC5EC \uBB38\uC11C\uC5D0 \uD544\uC694\uD55C \uBAA8\uB4C8\uC744 \uC120\uD0DD\uD558\uC138\uC694. \uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD558\uAE30 \uC804\uC5D0 \uCF54\uB4DC\uB97C \uD655\uC778\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",basicNext:"\uACC4\uC18D",basicEmpty:"\uC774 \uBB38\uC11C\uC5D0 \uC9C0\uC6D0\uB418\uB294 Basic \uBAA8\uB4C8\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.",basicUnavailable:"\uC120\uD0DD\uD55C Basic \uBAA8\uB4C8\uC744 \uC5F4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC774\uB984\uC774 \uC911\uBCF5\uB418\uC9C0 \uC54A\uB294 \uB85C\uCEEC \uBAA8\uB4C8\uB9CC \uC120\uD0DD\uD558\uC138\uC694.",basicReadOnly:"\uAC00\uC838\uC628 Basic \uCF54\uB4DC\uB294 \uC77D\uAE30 \uC804\uC6A9\uC785\uB2C8\uB2E4. \uBB38\uC11C\uB97C \uBCC0\uACBD\uD574\uB3C4 \uC6D0\uBCF8 \uB9E4\uD06C\uB85C\uB294 \uBC14\uB00C\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",basicTrust:"\uC120\uD0DD\uD55C \uBAA8\uB4C8({modules})\uC744 \uC2E0\uB8B0\uD558\uB294 \uACBD\uC6B0\uC5D0\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694.",findWhat:"\uCC3E\uC744 \uB0B4\uC6A9:",replaceWith:"\uBC14\uAFC0 \uB0B4\uC6A9:",findNext:"\uB2E4\uC74C \uCC3E\uAE30",findPrevious:"\uC774\uC804 \uCC3E\uAE30",replaceAll:"\uBAA8\uB450 \uBC14\uAFB8\uAE30",matchCase:"\uB300/\uC18C\uBB38\uC790 \uAD6C\uBD84",wholeWord:"\uB2E8\uC5B4 \uB2E8\uC704\uB85C",closeFind:"\uCC3E\uAE30 \uB2EB\uAE30",matchCount:"{current}/{total}",noMatches:"\uC77C\uCE58 \uD56D\uBAA9 \uC5C6\uC74C",replacedCount:"{count}\uAC1C \uBC14\uAFC8",immediate:"\uC9C1\uC811 \uC2E4\uD589",clearImmediate:"\uC9C1\uC811 \uC2E4\uD589 \uCC3D \uC9C0\uC6B0\uAE30",errorList:"\uC624\uB958",noProblems:"\uBB38\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",problemAt:"{line}\uC904, {column}\uC5F4",severityError:"\uC624\uB958",severityWarning:"\uACBD\uACE0",severityInfo:"\uC815\uBCF4",moreProblems:"{count}\uAC1C\uC758 \uBB38\uC81C\uAC00 \uB354 \uC788\uC9C0\uB9CC \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",immediateInput:"\uC9C1\uC811 \uC2E4\uD589 \uBB38",immediatePlaceholder:"\uBB38\uC744 \uC785\uB825\uD558\uAC70\uB098 ?\uC640 \uC2DD\uC744 \uC785\uB825\uD55C \uB2E4\uC74C Enter \uD0A4\uB97C \uB204\uB974\uC138\uC694",resizeExplorer:"\uD504\uB85C\uC81D\uD2B8 \uD0D0\uC0C9\uAE30 \uD06C\uAE30 \uC870\uC815",resizeBottom:"\uC544\uB798\uCABD \uCC3D \uD06C\uAE30 \uC870\uC815",hidePanel:"\uCC3D \uC228\uAE30\uAE30",showPanel:"\uCC3D \uD45C\uC2DC",securityWarning:"\uBCF4\uC548 \uACBD\uACE0",securityRisk:"\uBCF4\uC548 \uC704\uD5D8",trustDisabled:"\uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uB3C4\uB85D \uC124\uC815\uD588\uC2B5\uB2C8\uB2E4.",trustSigned:"\uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uB3C4\uB85D \uC124\uC815\uD588\uC2B5\uB2C8\uB2E4. \uC774 \uD504\uB85C\uC81D\uD2B8\uB294 {publisher}\uC774(\uAC00) \uC11C\uBA85\uD588\uC9C0\uB9CC \uC2E0\uB8B0\uD560 \uC218 \uC5C6\uB294 \uAC8C\uC2DC\uC790\uC785\uB2C8\uB2E4.",trustSignedUnknown:"\uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uB3C4\uB85D \uC124\uC815\uD588\uC2B5\uB2C8\uB2E4. \uC774 \uD504\uB85C\uC81D\uD2B8\uB294 \uC11C\uBA85\uB418\uC5C8\uC9C0\uB9CC \uAC8C\uC2DC\uC790\uB97C \uC2E0\uB8B0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",trustSuspicious:"\uC774 VBA \uD504\uB85C\uC81D\uD2B8\uB294 \uC548\uC804\uD558\uC9C0 \uC54A\uC740 \uAC83\uC73C\uB85C \uBCF4\uC5EC \uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD558\uB3C4\uB85D \uC124\uC815\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",trustInternet:"\uC774 \uD30C\uC77C\uC740 \uC2E0\uB8B0\uD560 \uC218 \uC5C6\uB294 \uC6D0\uBCF8\uC5D0\uC11C \uC654\uC73C\uBBC0\uB85C \uB9E4\uD06C\uB85C\uAC00 \uCC28\uB2E8\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",dismissMacroWarning:"\uB9E4\uD06C\uB85C \uACBD\uACE0 \uB2EB\uAE30",enableContent:"\uCF58\uD150\uCE20 \uC0AC\uC6A9",details:"\uC138\uBD80 \uC815\uBCF4",autoExecTitle:"\uC790\uB3D9\uC73C\uB85C \uC2E4\uD589\uB418\uB294 \uD56D\uBAA9",autoExecIntro:"\uCF58\uD150\uCE20\uB97C \uC0AC\uC6A9\uD558\uB3C4\uB85D \uC124\uC815\uD558\uBA74 \uB2E4\uC74C \uD504\uB85C\uC2DC\uC800\uAC00 \uBC14\uB85C \uC2E4\uD589\uB429\uB2C8\uB2E4.",autoExecNone:"\uCF58\uD150\uCE20\uB97C \uC0AC\uC6A9\uD558\uB3C4\uB85D \uC124\uC815\uD574\uB3C4 \uC790\uB3D9\uC73C\uB85C \uC2E4\uD589\uB418\uB294 \uD56D\uBAA9\uC740 \uC5C6\uC2B5\uB2C8\uB2E4.",sessionNote:"\uC774 \uD658\uACBD\uC5D0\uC11C\uB294 VBA\uC5D0 \uBB38\uC11C \uAC1C\uCCB4\uB97C \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",macrosOff:"\uC774 \uC571\uC5D0\uC11C\uB294 \uB9E4\uD06C\uB85C\uAC00 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4.",enableToRun:"\uB9E4\uD06C\uB85C\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC2E4\uD589\uD558\uB824\uBA74 \uBA54\uC2DC\uC9C0 \uD45C\uC2DC\uC904\uC5D0\uC11C [\uCF58\uD150\uCE20 \uC0AC\uC6A9]\uC744 \uC120\uD0DD\uD558\uC138\uC694.",projectLocked:"\uD504\uB85C\uC81D\uD2B8\uAC00 \uC7A0\uACA8 \uC788\uC2B5\uB2C8\uB2E4.",projectUntrusted:"\uC774 \uD30C\uC77C\uC5D0\uB294 \uD30C\uC77C \uD615\uC2DD\uC774 \uC120\uC5B8\uD558\uC9C0 \uC54A\uC740 VBA \uCF54\uB4DC\uAC00 \uC788\uC73C\uBBC0\uB85C \uC774 \uCF54\uB4DC\uB294 \uD45C\uC2DC\uB418\uAC70\uB098 \uC2E4\uD589\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",projectUnreadable:"VBA \uD504\uB85C\uC81D\uD2B8\uB97C \uC77D\uC744 \uC218 \uC5C6\uC73C\uBBC0\uB85C \uB9E4\uD06C\uB85C\uB97C \uD45C\uC2DC\uD558\uAC70\uB098 \uC2E4\uD589\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",errorTitle:"Microsoft Visual Basic",runtimeError:`\uB7F0\uD0C0\uC784 \uC624\uB958 '{number}':

{description}`,compileError:`\uCEF4\uD30C\uC77C \uC624\uB958:

{description}`,runStopped:"\uB9E4\uD06C\uB85C\uAC00 \uC911\uC9C0\uB418\uC5C8\uC2B5\uB2C8\uB2E4: {message}",editFailed:"\uBCC0\uACBD\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4: {message}",groupObjectsExcel:"Microsoft Excel \uAC1C\uCCB4",groupObjectsWord:"Microsoft Word \uAC1C\uCCB4",groupObjectsPowerPoint:"Microsoft PowerPoint \uAC1C\uCCB4",groupObjectsVisio:"Visio \uAC1C\uCCB4",groupForms:"\uD3FC",groupModules:"\uBAA8\uB4C8",groupClassModules:"\uD074\uB798\uC2A4 \uBAA8\uB4C8",saveMacrosTitle:"\uB9E4\uD06C\uB85C\uB97C \uC720\uC9C0\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?",saveMacrosMessage:"\uC774\uC81C \uC774 \uD30C\uC77C\uC5D0 VBA \uD504\uB85C\uC81D\uD2B8\uAC00 \uC788\uC9C0\uB9CC \uD604\uC7AC \uD30C\uC77C \uD615\uC2DD\uC73C\uB85C\uB294 \uC800\uC7A5\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uB9E4\uD06C\uB85C \uC0AC\uC6A9 \uD30C\uC77C(.{extension})\uB85C \uC800\uC7A5\uD558\uC2DC\uACA0\uC2B5\uB2C8\uAE4C?",noticeSignaturesRemoved:"VBA \uD504\uB85C\uC81D\uD2B8\uAC00 \uBCC0\uACBD\uB418\uC5B4 \uB514\uC9C0\uD138 \uC11C\uBA85\uC774 \uC81C\uAC70\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",noticeMacroEnabled:"\uD30C\uC77C\uC774 \uB9E4\uD06C\uB85C \uC0AC\uC6A9 \uD30C\uC77C(.{extension})\uB85C \uC800\uC7A5\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",noticeMacrosDropped:"\uD30C\uC77C\uC774 \uB9E4\uD06C\uB85C \uC5C6\uC774 \uC800\uC7A5\uB418\uC5C8\uC2B5\uB2C8\uB2E4.",saveCancelled:"\uC800\uC7A5\uC774 \uCDE8\uC18C\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC5F4\uB824 \uC788\uB294 \uBB38\uC11C\uC5D0 \uB9E4\uD06C\uB85C\uAC00 \uB0A8\uC544 \uC788\uC2B5\uB2C8\uB2E4.",...I.ko,iconCritical:"\uC624\uB958",iconQuestion:"\uC9C8\uBB38",iconExclamation:"\uACBD\uACE0",iconInformation:"\uC815\uBCF4",defaultTitle:"Visual Basic"},St={ok:"\u786E\u5B9A",cancel:"\u53D6\u6D88",close:"\u5173\u95ED",abort:"\u4E2D\u6B62",retry:"\u91CD\u8BD5",ignore:"\u5FFD\u7565",yes:"\u662F",no:"\u5426",macrosTitle:"\u5B8F",macroName:"\u5B8F\u540D:",macroList:"\u5B8F",macrosIn:"\u4F4D\u7F6E:",description:"\u8BF4\u660E",run:"\u6267\u884C",stepInto:"\u5355\u6B65\u6267\u884C",edit:"\u7F16\u8F91",create:"\u521B\u5EFA",delete:"\u5220\u9664",options:"\u9009\u9879...",noMacros:"\u6B64\u5904\u6CA1\u6709\u5B8F\u3002",noDescription:"\u6CA1\u6709\u8BF4\u660E\u3002",stepIntoUnavailable:"\u65E0\u6CD5\u5355\u6B65\u6267\u884C: \u6B64\u7F16\u8F91\u5668\u6CA1\u6709\u8C03\u8BD5\u5668\u3002",macrosDisabled:"\u6B64\u6587\u6863\u4E2D\u7684\u5B8F\u5DF2\u88AB\u7981\u7528\u3002",createNeedsNewName:"\u952E\u5165\u65B0\u7684\u5B8F\u540D\u4EE5\u521B\u5EFA\u5B8F\u3002",invalidMacroName:"\u5B8F\u540D\u5FC5\u987B\u4EE5\u5B57\u6BCD\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B\u5B57\u6BCD\u3001\u6570\u5B57\u548C\u4E0B\u5212\u7EBF (\u6700\u591A 255 \u4E2A\u5B57\u7B26)\u3002",deleteTitle:"\u5220\u9664\u5B8F",deleteMessage:"\u662F\u5426\u5220\u9664\u5B8F {name}?",optionsTitle:"\u5B8F\u9009\u9879",optionsMacro:"\u5B8F\u540D: {name}",shortcutKey:"\u5FEB\u6377\u952E:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"\u952E\u5165\u4E00\u4E2A\u5B57\u6BCD\u3002\u5927\u5199\u5B57\u6BCD\u4F1A\u52A0\u4E0A Shift\u3002",invalidShortcut:"\u5FEB\u6377\u952E\u5FC5\u987B\u662F\u5355\u4E2A\u5B57\u6BCD\u3002",cannotDeleteMacro:"\u65E0\u6CD5\u786E\u5B9A\u6B64\u5B8F\u7684\u7ED3\u675F\u4F4D\u7F6E\u3002\u8BF7\u6253\u5F00 VBA \u7F16\u8F91\u5668\u5C06\u5176\u5220\u9664\u3002",shortcutInUse:"\u5176\u4ED6\u5B8F\u5DF2\u4F7F\u7528\u6B64\u5FEB\u6377\u952E\u3002",editorTitle:"Visual Basic \u7F16\u8F91\u5668",editorTitleProject:"Visual Basic \u7F16\u8F91\u5668 - {project}",toolbar:"\u6807\u51C6",projectExplorer:"\u5DE5\u7A0B - {project}",projectTree:"\u5DE5\u7A0B\u8D44\u6E90\u7BA1\u7406\u5668",showExplorer:"\u5DE5\u7A0B\u8D44\u6E90\u7BA1\u7406\u5668",properties:"\u5C5E\u6027 - {module}",nameProperty:"(\u540D\u79F0)",invalidModuleName:"\u6A21\u5757\u540D\u5FC5\u987B\u4EE5\u5B57\u6BCD\u5F00\u5934\uFF0C\u53EA\u80FD\u5305\u542B\u5B57\u6BCD\u3001\u6570\u5B57\u548C\u4E0B\u5212\u7EBF (\u6700\u591A 31 \u4E2A\u5B57\u7B26)\u3002",duplicateModuleName:"\u540D\u79F0 {name} \u5DF2\u88AB\u4F7F\u7528\u3002",insert:"\u63D2\u5165",insertModule:"\u6A21\u5757",insertClassModule:"\u7C7B\u6A21\u5757",removeModule:"\u79FB\u9664 {module}...",removeTitle:"\u79FB\u9664\u6A21\u5757",removeMessage:"\u662F\u5426\u79FB\u9664 {module}? \u5176\u4EE3\u7801\u5C06\u88AB\u5220\u9664\u3002",removeConfirm:"\u79FB\u9664",cannotRemoveDocument:"\u65E0\u6CD5\u79FB\u9664\u6587\u6863\u6A21\u5757\u3002",continueRun:"\u7EE7\u7EED",stepOver:"\u9010\u8FC7\u7A0B",stepOut:"\u8DF3\u51FA",pauseRun:"\u4E2D\u65AD",toggleBreakpoint:"\u5207\u6362\u65AD\u70B9",clearBreakpoints:"\u6E05\u9664\u6240\u6709\u65AD\u70B9",pausedAt:"\u5728 {procedure} \u7B2C {line} \u884C\u6682\u505C",locals:"\u672C\u5730\u53D8\u91CF",watches:"\u76D1\u89C6",callStack:"\u8C03\u7528\u5806\u6808",addWatch:"\u76D1\u89C6 {name}",removeWatch:"\u79FB\u9664\u5BF9 {name} \u7684\u76D1\u89C6",localName:"\u540D\u79F0",localType:"\u7C7B\u578B",localValue:"\u503C",notAvailable:"\u8D85\u51FA\u8303\u56F4",pauseToInspect:"\u6682\u505C\u5B8F\u4EE5\u68C0\u67E5\u53D8\u91CF\u3002",noWatches:"\u4ECE\u672C\u5730\u53D8\u91CF\u4E2D\u9009\u62E9\u8981\u76D1\u89C6\u7684\u53D8\u91CF\u3002",incompleteSnapshot:"\u4EC5\u663E\u793A\u90E8\u5206\u8C03\u7528\u5806\u6808\u6216\u53D8\u91CF\u3002",deferredAt:"\u5DF2\u5728 {procedure} \u7B2C {line} \u884C\u8BF7\u6C42\u4E2D\u65AD\u3002",breakpointSet:"\u5DF2\u5728 {module} \u7B2C {line} \u884C\u8BBE\u7F6E\u65AD\u70B9\u3002",breakpointRemoved:"\u5DF2\u79FB\u9664 {module} \u7B2C {line} \u884C\u7684\u65AD\u70B9\u3002",runSub:"\u8FD0\u884C\u5B50\u8FC7\u7A0B",runShortcut:"\u8FD0\u884C\u5B50\u8FC7\u7A0B (F5)",reset:"\u91CD\u65B0\u8BBE\u7F6E",undo:"\u64A4\u6D88",redo:"\u91CD\u505A",find:"\u67E5\u627E",replace:"\u66FF\u6362",procedure:"\u8FC7\u7A0B",declarations:"(\u58F0\u660E)",object:"\u5BF9\u8C61",general:"(\u901A\u7528)",codePane:"{module} (\u4EE3\u7801)",codeHint:"\u6309 Esc \u952E\uFF0C\u7136\u540E\u6309 Tab \u952E\u79BB\u5F00\u4EE3\u7801\u3002",position:"\u884C {line}\uFF0C\u5217 {column}",noModule:"\u5728\u5DE5\u7A0B\u8D44\u6E90\u7BA1\u7406\u5668\u4E2D\u9009\u62E9\u4E00\u4E2A\u6A21\u5757\u4EE5\u67E5\u770B\u5176\u4EE3\u7801\u3002",lockedTitle:"\u5DE5\u7A0B\u4E0D\u53EF\u67E5\u770B",lockedMessage:"\u6B64 VBA \u5DE5\u7A0B\u5DF2\u9501\u5B9A\u3002\u65E0\u6CD5\u67E5\u770B\u6216\u66F4\u6539\u5176\u6A21\u5757\u3002",readOnly:"\u53EA\u8BFB: \u65E0\u6CD5\u66F4\u6539\u4EE3\u7801\u3002",running:"\u6B63\u5728\u8FD0\u884C",kindStandard:"\u6A21\u5757",kindClass:"\u7C7B\u6A21\u5757",kindDocument:"\u6587\u6863",kindForm:"\u7528\u6237\u7A97\u4F53",basicTitle:"\u9009\u62E9 Basic \u6A21\u5757",basicCopyTitle:"\u4FDD\u5B58 ODS \u526F\u672C",basicCopyIntro:"\u8BF7\u9009\u62E9\u8981\u4FDD\u7559\u7684 Basic \u6A21\u5757\u3002\u8BF7\u4EC5\u5305\u542B\u4F60\u4FE1\u4EFB\u7684\u4EE3\u7801\u3002\u526F\u672C\u5C06\u7701\u7565\u5176\u4ED6\u811A\u672C\u3001\u4E8B\u4EF6\u7ED1\u5B9A\u548C\u5BF9\u8BDD\u6846\u3002\u5DE5\u4F5C\u7C3F\u7684\u90E8\u5206\u529F\u80FD\u53EF\u80FD\u4F1A\u4E22\u5931\u3002\u539F\u6587\u4EF6\u5C06\u4FDD\u6301\u6253\u5F00\u72B6\u6001\u3002",basicCopyNone:"\u4FDD\u5B58\u65F6\u4E0D\u5305\u542B\u5B8F",basicCopySelected:"\u4FDD\u5B58\u5E76\u5305\u542B\u6240\u9009\u5B8F",basicIntro:"\u8BF7\u9009\u62E9\u6587\u6863\u6240\u9700\u7684\u6A21\u5757\uFF0C\u5305\u62EC\u8F85\u52A9\u6A21\u5757\u3002\u542F\u7528\u5B8F\u4E4B\u524D\u53EF\u4EE5\u67E5\u770B\u4EE3\u7801\u3002",basicNext:"\u7EE7\u7EED",basicEmpty:"\u6B64\u6587\u6863\u4E2D\u6CA1\u6709\u53D7\u652F\u6301\u7684 Basic \u6A21\u5757\u3002",basicUnavailable:"\u65E0\u6CD5\u6253\u5F00\u9009\u5B9A\u7684 Basic \u6A21\u5757\u3002\u8BF7\u53EA\u9009\u62E9\u540D\u79F0\u4E0D\u91CD\u590D\u7684\u672C\u5730\u6A21\u5757\u3002",basicReadOnly:"\u5BFC\u5165\u7684 Basic \u6E90\u4EE3\u7801\u4E3A\u53EA\u8BFB\u3002\u66F4\u6539\u6587\u6863\u4E0D\u4F1A\u4FEE\u6539\u539F\u59CB\u5B8F\u3002",basicTrust:"\u4EC5\u5728\u4FE1\u4EFB\u9009\u5B9A\u6A21\u5757 ({modules}) \u65F6\u542F\u7528\u5B8F\u3002",findWhat:"\u67E5\u627E\u5185\u5BB9:",replaceWith:"\u66FF\u6362\u4E3A:",findNext:"\u67E5\u627E\u4E0B\u4E00\u4E2A",findPrevious:"\u67E5\u627E\u4E0A\u4E00\u4E2A",replaceAll:"\u5168\u90E8\u66FF\u6362",matchCase:"\u533A\u5206\u5927\u5C0F\u5199",wholeWord:"\u5168\u5B57\u5339\u914D",closeFind:"\u5173\u95ED\u67E5\u627E",matchCount:"\u7B2C {current} \u4E2A\uFF0C\u5171 {total} \u4E2A",noMatches:"\u65E0\u5339\u914D\u9879",replacedCount:"\u5DF2\u66FF\u6362 {count} \u5904",immediate:"\u7ACB\u5373\u7A97\u53E3",clearImmediate:"\u6E05\u9664\u7ACB\u5373\u7A97\u53E3",errorList:"\u9519\u8BEF",noProblems:"\u672A\u53D1\u73B0\u95EE\u9898\u3002",problemAt:"\u7B2C {line} \u884C\uFF0C\u7B2C {column} \u5217",severityError:"\u9519\u8BEF",severityWarning:"\u8B66\u544A",severityInfo:"\u4FE1\u606F",moreProblems:"\u8FD8\u6709 {count} \u4E2A\u95EE\u9898\u672A\u5217\u51FA\u3002",immediateInput:"\u7ACB\u5373\u8BED\u53E5",immediatePlaceholder:"\u952E\u5165\u8BED\u53E5\uFF0C\u6216\u952E\u5165 ? \u548C\u8868\u8FBE\u5F0F\uFF0C\u7136\u540E\u6309 Enter",resizeExplorer:"\u8C03\u6574\u5DE5\u7A0B\u8D44\u6E90\u7BA1\u7406\u5668\u7684\u5927\u5C0F",resizeBottom:"\u8C03\u6574\u5E95\u90E8\u7A97\u683C\u7684\u5927\u5C0F",hidePanel:"\u9690\u85CF\u7A97\u683C",showPanel:"\u663E\u793A\u7A97\u683C",securityWarning:"\u5B89\u5168\u8B66\u544A",securityRisk:"\u5B89\u5168\u98CE\u9669",trustDisabled:"\u5B8F\u5DF2\u88AB\u7981\u7528\u3002",trustSigned:"\u5B8F\u5DF2\u88AB\u7981\u7528\u3002\u6B64\u5DE5\u7A0B\u7531 {publisher} \u7B7E\u540D\uFF0C\u4F46\u8BE5\u53D1\u5E03\u8005\u4E0D\u53D7\u4FE1\u4EFB\u3002",trustSignedUnknown:"\u5B8F\u5DF2\u88AB\u7981\u7528\u3002\u6B64\u5DE5\u7A0B\u5DF2\u7B7E\u540D\uFF0C\u4F46\u5176\u53D1\u5E03\u8005\u4E0D\u53D7\u4FE1\u4EFB\u3002",trustSuspicious:"\u6B64 VBA \u5DE5\u7A0B\u770B\u8D77\u6765\u4E0D\u5B89\u5168\uFF0C\u56E0\u6B64\u65E0\u6CD5\u542F\u7528\u5176\u5B8F\u3002",trustInternet:"\u7531\u4E8E\u6B64\u6587\u4EF6\u6765\u81EA\u4E0D\u53D7\u4FE1\u4EFB\u7684\u6765\u6E90\uFF0C\u5B8F\u5DF2\u88AB\u963B\u6B62\u3002",dismissMacroWarning:"\u5173\u95ED\u5B8F\u8B66\u544A",enableContent:"\u542F\u7528\u5185\u5BB9",details:"\u8BE6\u7EC6\u4FE1\u606F",autoExecTitle:"\u81EA\u52A8\u8FD0\u884C\u7684\u5185\u5BB9",autoExecIntro:"\u542F\u7528\u5185\u5BB9\u4F1A\u7ACB\u5373\u8FD0\u884C\u4EE5\u4E0B\u8FC7\u7A0B:",autoExecNone:"\u542F\u7528\u5185\u5BB9\u65F6\u4E0D\u4F1A\u81EA\u52A8\u8FD0\u884C\u4EFB\u4F55\u5185\u5BB9\u3002",sessionNote:"\u6B64\u73AF\u5883\u4E0D\u5411 VBA \u63D0\u4F9B\u6587\u6863\u5BF9\u8C61\u3002",macrosOff:"\u6B64\u5E94\u7528\u5DF2\u5173\u95ED\u5B8F\u3002",enableToRun:"\u5B8F\u5DF2\u88AB\u7981\u7528\u3002\u8BF7\u5728\u6D88\u606F\u680F\u4E2D\u9009\u62E9\u201C\u542F\u7528\u5185\u5BB9\u201D\u4EE5\u8FD0\u884C\u5B8F\u3002",projectLocked:"\u5DE5\u7A0B\u5DF2\u9501\u5B9A\u3002",projectUntrusted:"\u6B64\u6587\u4EF6\u5305\u542B\u5176\u6587\u4EF6\u7C7B\u578B\u672A\u58F0\u660E\u7684 VBA \u4EE3\u7801,\u56E0\u6B64\u8BE5\u4EE3\u7801\u6C38\u8FDC\u4E0D\u4F1A\u663E\u793A\u6216\u8FD0\u884C\u3002",projectUnreadable:"\u65E0\u6CD5\u8BFB\u53D6 VBA \u5DE5\u7A0B,\u56E0\u6B64\u65E0\u6CD5\u663E\u793A\u6216\u8FD0\u884C\u5176\u4E2D\u7684\u5B8F\u3002",errorTitle:"Microsoft Visual Basic",runtimeError:`\u8FD0\u884C\u65F6\u9519\u8BEF '{number}':

{description}`,compileError:`\u7F16\u8BD1\u9519\u8BEF:

{description}`,runStopped:"\u5B8F\u5DF2\u505C\u6B62:{message}",editFailed:"\u65E0\u6CD5\u8FDB\u884C\u6B64\u66F4\u6539:{message}",groupObjectsExcel:"Microsoft Excel \u5BF9\u8C61",groupObjectsWord:"Microsoft Word \u5BF9\u8C61",groupObjectsPowerPoint:"Microsoft PowerPoint \u5BF9\u8C61",groupObjectsVisio:"Visio \u5BF9\u8C61",groupForms:"\u7A97\u4F53",groupModules:"\u6A21\u5757",groupClassModules:"\u7C7B\u6A21\u5757",saveMacrosTitle:"\u4FDD\u7559\u5B8F?",saveMacrosMessage:"\u6B64\u6587\u4EF6\u73B0\u5728\u5305\u542B VBA \u5DE5\u7A0B,\u800C\u5176\u5F53\u524D\u6587\u4EF6\u7C7B\u578B\u65E0\u6CD5\u4FDD\u5B58\u5B83\u3002\u662F\u5426\u53E6\u5B58\u4E3A\u542F\u7528\u5B8F\u7684\u6587\u4EF6(.{extension})?",noticeSignaturesRemoved:"VBA \u5DE5\u7A0B\u5DF2\u66F4\u6539,\u56E0\u6B64\u5DF2\u5220\u9664\u5176\u6570\u5B57\u7B7E\u540D\u3002",noticeMacroEnabled:"\u6587\u4EF6\u5DF2\u4FDD\u5B58\u4E3A\u542F\u7528\u5B8F\u7684\u6587\u4EF6(.{extension})\u3002",noticeMacrosDropped:"\u6587\u4EF6\u5DF2\u4FDD\u5B58,\u4F46\u672A\u5305\u542B\u5176\u4E2D\u7684\u5B8F\u3002",saveCancelled:"\u5DF2\u53D6\u6D88\u4FDD\u5B58\u3002\u5B8F\u4ECD\u4FDD\u7559\u5728\u6253\u5F00\u7684\u6587\u6863\u4E2D\u3002",...I["zh-CN"],iconCritical:"\u9519\u8BEF",iconQuestion:"\u95EE\u9898",iconExclamation:"\u8B66\u544A",iconInformation:"\u4FE1\u606F",defaultTitle:"Visual Basic"},Tt={en:yt,fr:kt,de:Ft,es:wt,"zh-CN":St,ja:Mt,ko:$t};function A(e,t){let u=Tt[xe(e)];return t?{...u,...t}:u}function Ot(e,t){return e.replace(/\{(\w+)\}/g,(u,o)=>o in t?String(t[o]):u)}function V(e){return(t,u)=>u?Ot(e[t],u):e[t]}function jt(e){let t=new Set;for(let o of e)o.object&&t.add(o.object);let u=new Intl.Collator(void 0,{sensitivity:"base"});return[...t].sort((o,i)=>u.compare(o,i))}function Se(e,t){return e.filter(u=>(u.object??"")===t)}function It(e){let t=e.object?`${e.object}_`:"",u=t&&e.name.toLowerCase().startsWith(t.toLowerCase())?e.name.slice(t.length):e.name;return e.kind?`${u} (${e.kind})`:u}function Lt(e){let{procedures:t,current:u,t:o}=e,i=u?.object??"",r=jt(t),s=Se(t,i),a=n=>{let c=n.target.value;e.reveal(c?Se(t,c)[0]?.line??1:1)};return d`<div class="bar"
		><select class="object" aria-label=${o("object")} @change=${a}
			><option value="" ?selected=${!i}>${o("general")}</option
			>${r.map(n=>d`<option value=${n} ?selected=${n===i}>${n}</option>`)}</select
		><select
			class="procedure"
			aria-label=${o("procedure")}
			@change=${n=>e.reveal(Number(n.target.value)||1)}
			>${i?f:d`<option value="0" ?selected=${!u}>${o("declarations")}</option>`}${s.map(n=>d`<option value=${n.line} ?selected=${n===u}
						>${It(n)}</option
					>`)}</select
		><span class="position">${o("position",e.caret)}</span>${e.readOnly?d`<span class="read-only">${o("readOnly")}</span>`:f}</div
	>`}function Rt(e){let t=[0],u=e.indexOf(`
`);for(;u!==-1;)t.push(u+1),u=e.indexOf(`
`,u+1);return t}function O(e,t){let u=0,o=e.length-1;for(;u<o;){let i=u+o+1>>1;(e[i]??0)<=t?u=i:o=i-1}return u}function ne(e,t){let u=O(e,t);return{line:u+1,column:t-(e[u]??0)+1}}function Nt(e,t,u,o=1){let i=Math.min(Math.max(0,Math.trunc(u)-1),e.length-1),r=e[i]??0,s=i+1<e.length?(e[i+1]??t.length)-1:t.length;return Math.min(r+Math.max(0,Math.trunc(o)-1),s)}function Pt(e){return e.split(`
`).map(t=>t.endsWith("\r")?t.slice(0,-1):t)}function de(e){return/[ \t]_[ \t]*$/.test(e)}function Vt(e,t,u=64){let o=t;for(;o>0&&t-o<u&&de(e[o-1]??"");)o--;return o}function Ze(e){return/^[ \t]*/.exec(e)?.[0]??""}function Te(e,t){let u=null;for(let o of e)o.line<=t&&(!u||o.line>=u.line)&&(u=o);return u}function zt(e,t){let u=t;for(;u<e.length&&/[\p{L}\p{N}_]/u.test(e[u]??"");)u++;return Math.max(u,Math.min(t+1,e.length))}function Je(e,t,u,o=1e4){if(!t)return[];let i=u.matchCase?e:e.toLocaleLowerCase(),r=u.matchCase?t:t.toLocaleLowerCase(),s=i.length===e.length&&r.length===t.length,a=s?i:e,n=s?r:t,c=/[\p{L}\p{N}_]/u,h=[],l=a.indexOf(n);for(;l!==-1&&h.length<o;){let m=l+n.length;(!u.wholeWord||!c.test(e[l-1]??"")&&!c.test(e[m]??""))&&h.push(l),l=a.indexOf(n,l+Math.max(1,n.length))}return h}var Wt={open:!1,replace:!1,query:"",replacement:"",matchCase:!1,wholeWord:!1,matches:[],current:-1,note:""};function ee(e,t,u){let o=e.open?Je(t,e.query,e):[],i=o.length?Math.max(0,o.findIndex(r=>r>=u)):-1;return{...e,matches:o,current:i}}function qt(e,t){let u=Je(e,t.query,t,Number.POSITIVE_INFINITY),o=u[0];if(o===void 0)return null;let i=(u.at(-1)??o)+t.query.length,r="",s=o;for(let a of u)r+=e.slice(s,a)+t.replacement,s=a+t.query.length;return{at:o,removed:e.slice(o,i),inserted:r,count:u.length}}function Oe(e,t,u){let{matches:o}=e;if(!o.length)return{...e,current:-1};let i;if(u){i=-1;for(let r=o.length-1;r>=0;r--)if((o[r]??0)<t){i=r;break}i<0&&(i=o.length-1)}else i=o.findIndex(r=>r>=t),i<0&&(i=0);return{...e,current:i}}function Ut(e,t){return e.note?e.note:e.query?e.matches.length?t("matchCount",{current:e.current+1,total:e.matches.length}):t("noMatches"):""}function Ht(e,t,u,o){if(!e.open)return f;let i=s=>{s.isComposing||(s.key==="Enter"||s.key==="F3"?(s.preventDefault(),o.step(s.shiftKey)):s.key==="Escape"&&(s.preventDefault(),s.stopPropagation(),o.close()))},r=!e.matches.length||u;return d`<div class="find" role="search" aria-label=${t("find")} @keydown=${i}
		><label
			><span>${t("findWhat")}</span
			><input
				class="find-query"
				type="text"
				autocomplete="off"
				spellcheck="false"
				aria-describedby="find-status"
				.value=${x(e.query)}
				@input=${s=>o.change({query:s.target.value,note:""})} /></label
		>${e.replace?d`<label
						><span>${t("replaceWith")}</span
						><input
							class="find-replacement"
							type="text"
							autocomplete="off"
							spellcheck="false"
							.value=${x(e.replacement)}
							@input=${s=>o.change({replacement:s.target.value})}
					/></label>`:f}<label class="check"
			><input
				type="checkbox"
				.checked=${x(e.matchCase)}
				@change=${s=>o.change({matchCase:s.target.checked,note:""})}
			/><span>${t("matchCase")}</span></label
		><label class="check"
			><input
				type="checkbox"
				.checked=${x(e.wholeWord)}
				@change=${s=>o.change({wholeWord:s.target.checked,note:""})}
			/><span>${t("wholeWord")}</span></label
		><button
			type="button"
			data-action="find-previous"
			?disabled=${!e.matches.length}
			@click=${()=>o.step(!0)}
			>${t("findPrevious")}</button
		><button
			type="button"
			data-action="find-next"
			?disabled=${!e.matches.length}
			@click=${()=>o.step(!1)}
			>${t("findNext")}</button
		>${e.replace?d`<button
							type="button"
							data-action="replace"
							?disabled=${r}
							@click=${o.replaceOne}
							>${t("replace")}</button
						><button
							type="button"
							data-action="replace-all"
							?disabled=${r}
							@click=${o.replaceAll}
							>${t("replaceAll")}</button
						>`:f}<span id="find-status" class="find-status" role="status" aria-live="polite"
			>${Ut(e,t)}</span
		><button
			type="button"
			class="find-close"
			aria-label=${t("closeFind")}
			title=${t("closeFind")}
			@click=${o.close}
			>×</button
		></div
	>`}var _t=class{constructor(e){this.host=e}host;open(e){let{area:t,code:u}=this.host,o=t?u.slice(t.selectionStart,t.selectionEnd):"",i=o&&!o.includes(`
`)?o:this.host.find.query;this.host.find=ee({...this.host.find,open:!0,replace:e,query:i,note:""},u,this.host.anchor);let r=this.host.renderRoot.querySelector(".find-query");r?.select(),r?.focus()}step(e){let t=this.host.area,u=e?t?.selectionStart??0:t?.selectionEnd??0;if(!this.host.find.open||!this.host.find.query)return this.open(!1);this.host.find=Oe(this.host.find,u,e),this.selectMatch()}selectMatch(){let{find:e}=this.host,t=e.matches[e.current];t!==void 0&&this.host.select(t,t+e.query.length)}replaceOne(){let{find:e}=this.host,t=e.matches[e.current];t!==void 0&&(this.host.replace(t,t+e.query.length,e.replacement),this.host.find=Oe(this.host.find,t+e.replacement.length,!1),this.selectMatch())}replaceAll(){let e=this.host.readOnly?null:qt(this.host.code,this.host.find);e&&(this.host.replace(e.at,e.at+e.removed.length,e.inserted,[e.at,e.at]),this.host.find={...this.host.find,note:this.host.t("replacedCount",{count:e.count})})}get actions(){return{change:e=>{this.host.find=ee({...this.host.find,...e},this.host.code,this.host.anchor),e.query!==void 0&&this.selectMatch()},step:e=>this.step(e),replaceOne:()=>this.replaceOne(),replaceAll:()=>this.replaceAll(),close:()=>{this.host.find={...this.host.find,open:!1,matches:[],current:-1},this.host.focusCode()}}}},_=4;function Kt(e,t,u,o){let i=O(t,u),r=O(t,Math.max(u,o-(o>u?1:0))),s=o-u>=Yt(e,t,i)&&o>u;if(i===r&&!s){let a=u-(t[i]??0),n=" ".repeat(_-a%_);return{start:u,end:o,insert:n,select:[u+n.length,u+n.length]}}return et(e,t,i,r,1)}function Gt(e,t,u,o){let i=O(t,u),r=O(t,Math.max(u,o-(o>u?1:0)));return et(e,t,i,r,-1)}function Yt(e,t,u){let o=t[u]??0;return(u+1<t.length?(t[u+1]??e.length)-1:e.length)-o}function et(e,t,u,o,i){let r=t[u]??0,s=o+1<t.length?(t[o+1]??e.length)-1:e.length,a=e.slice(r,s).split(`
`).map(n=>{if(i>0)return n.trim()?" ".repeat(_)+n:n;let c=Ze(n),h=0,l=0;for(;h<c.length&&l<_;)l+=c[h]==="	"?_:1,h++;return n.slice(h)}).join(`
`);return{start:r,end:s,insert:a,select:[r,r+a.length]}}function Qt(e,t,u,o){let i=O(t,u),r=`
${Ze(e.slice(t[i]??0,u))}`;return{start:u,end:o,insert:r,select:[u+r.length,u+r.length]}}var Xt=class{constructor(e){this.host=e}host;leaving=!1;apply(e,t){let u=e(this.host.code,this.host.offsets,t.selectionStart,t.selectionEnd);this.host.replace(u.start,u.end,u.insert,u.select)}keydown(e){let t=this.host.area;if(!t||e.isComposing)return;this.host.noteSelection();let u=this.leaving;this.leaving=!1;let o=e.ctrlKey||e.metaKey,i=e.key.length===1?e.key.toLowerCase():e.key;if(i==="Escape")e.preventDefault(),e.stopPropagation(),this.leaving=!0;else if(i==="Tab"&&!o&&!e.altKey){if(u||this.host.readOnly)return;e.preventDefault(),this.apply(e.shiftKey?Gt:Kt,t)}else if(i==="Enter"&&!o&&!e.altKey&&!e.shiftKey){if(this.host.readOnly)return;e.preventDefault(),this.apply(Qt,t)}else o&&!e.altKey&&(i==="z"||i==="y")?(e.preventDefault(),i==="y"||e.shiftKey?this.host.redo():this.host.undo()):o&&!e.altKey&&(i==="f"||i==="h")?(e.preventDefault(),this.host.openFind(i==="h"&&!this.host.readOnly)):i==="F3"&&(e.preventDefault(),this.host.findStep(e.shiftKey))}beforeInput(e){if(e.inputType==="historyUndo"||e.inputType==="historyRedo"){e.preventDefault(),e.inputType==="historyUndo"?this.host.undo():this.host.redo();return}this.host.noteSelection()}},fe=2e3,tt=2e3,Zt=500,Jt=4e3,eu=class{cache=new Map;lastMs=0;lastLines=0;reset(){this.cache.clear()}tokens(e,t,u,o){if(this.lastMs=0,!o)return e.slice(t,u).map(()=>[]);let i=s=>{let a=this.cache.get(s);return!!a&&a.text===e[s]&&a.continued===de(e[s-1]??"")},r=!1;for(let s=t;s<u&&!r;s++)r=!i(s);return r&&this.fill(e,t,u,o),e.slice(t,u).map((s,a)=>this.cache.get(t+a)?.tokens??[])}fill(e,t,u,o){this.cache.size>Jt&&this.cache.clear();let i=Vt(e,t),r=e.slice(i,u).map(p=>p.length>fe?"":p),s=[],a=0;for(let p of r)s.push(a),a+=p.length+1;let n=performance.now(),c=[];try{c=o(r.join(`
`))}catch{c=[]}this.lastMs=performance.now()-n,this.lastLines=r.length;let h=r.map(()=>[]),l=0,m=Array.isArray(c)?[...c].sort((p,C)=>p.start-C.start):[];for(let p of m)if(p.end>p.start){for(;l+1<s.length&&(s[l+1]??0)<=p.start;)l++;for(let C=l;C<r.length;C++){let E=s[C]??0,w=r[C]?.length??0;if(p.start>=E+w+1)continue;if(p.end<=E)break;let b=Math.max(0,p.start-E),B=Math.min(w,p.end-E),D=h[C];B>b&&D&&D.length<tt&&D.push({kind:p.kind,start:b,end:B})}}e.slice(i,u).forEach((p,C)=>{let E=i+C;this.cache.set(E,{text:p,continued:de(e[E-1]??""),tokens:h[C]??[]})})}},Q=(e,t,u)=>Math.min(Math.max(e,t),u);function tu(e,t,u,o=0,i=e.length){let r=Q(o,0,e.length),s=Q(i,r,e.length);if(s<=r)return[];let a=[...t].sort((b,B)=>b.start-B.start),n=[],c=r;for(let b of a){if(n.length>=tt)break;let B=Math.max(b.start,c),D=Math.min(b.end,s);D<=B||(n.push({kind:b.kind,start:B,end:D}),c=D)}let h=[];for(let b of u){if(h.length>=2*Zt)break;let B=Q(b.start,r,s),D=Q(b.end,r,s);D<=B||(h.push({at:B,className:b.className,delta:1}),h.push({at:D,className:b.className,delta:-1}))}h.sort((b,B)=>b.at-B.at||b.delta-B.delta);let l=new Set([r,s]);for(let b of n)l.add(b.start).add(b.end);for(let b of h)l.add(b.at);let m=[...l].sort((b,B)=>b-B),p=[],C=[],E=0,w=0;for(let b=0;b+1<m.length;b++){let B=m[b],D=m[b+1];for(;w<h.length&&h[w].at<=B;){let{className:me,delta:gt}=h[w++];gt>0?p.push(me):p.splice(p.indexOf(me),1)}for(;E<n.length&&n[E].end<=B;)E++;let L=n[E],R=[L&&L.start<=B?`t-${L.kind}`:"",...p].filter(Boolean).join(" "),te=C.at(-1);te&&te.className===R?te.text+=e.slice(B,D):C.push({text:e.slice(B,D),className:R})}return C}var W=19,je=40,uu=40;function Ie(e,t,u){let o=Math.floor(Math.max(0,e)/W),i=t>0?Math.ceil(t/W)+1:uu;return{from:Math.max(0,o-je),to:Math.min(u,o+i+je)}}var ou={error:"sq-error",warning:"sq-warning",info:"sq-info"};function iu(e,t,u){let o=new Map;for(let i of t){let r=Math.trunc(i.line)-1;if(r<u.from||r>=u.to)continue;let s=e[r]??"",a=Math.min(Math.max(0,Math.trunc(i.column)-1),Math.max(0,s.length-1)),n=i.length?Math.min(s.length,a+i.length):zt(s,a),c=o.get(r)??[];c.push({start:a,end:Math.max(n,a+1),className:ou[i.severity]??"sq-error"}),o.set(r,c)}return o}function ru(e,t,u,o){if(!t.open||!t.query)return;let i=e[u.from]??0,r=e[u.to]??Number.POSITIVE_INFINITY,s=0,a=t.matches.length;for(;s<a;){let n=s+a>>1;(t.matches[n]??0)<i?s=n+1:a=n}for(let n=s;n<t.matches.length;n++){let c=t.matches[n];if(c>=r)break;let h=O(e,c),l=c-(e[h]??0),m=o.get(h)??[],p=n===t.current?" find-current":"";m.push({start:l,end:l+t.query.length,className:`find-match${p}`}),o.set(h,m)}}function su(e,t,u){let o=u>0?u:8,i=Math.floor(Math.max(0,e)/o),r=Math.ceil((t>0?t:1200)/o);return{from:Math.max(0,i-200),to:i+r+200,width:o}}var H=4;function au(e,t){let u=0,o=0;for(;o<e.length&&!(u>=t.from&&u%H===0);o++){let s=e.charCodeAt(o);if(s===9)u+=H-u%H;else if(s>=32&&s<=126)u++;else return null}let i=u,r=o;for(;r<e.length&&u<t.to;r++)u+=e.charCodeAt(r)===9?H-u%H:1;return{from:o,to:r,column:i}}function nu(e,t){for(let u=t.from;u<t.to;u++)if((e[u]?.length??0)>fe)return!0;return!1}function lu(e){let{lines:t,window:u,columns:o}=e,i=e.tokens.tokens(t,u.from,u.to,e.highlighter),r=iu(t,e.diagnostics,u);ru(e.starts,e.find,u,r);let s=[],a=[];for(let n=u.from;n<u.to;n++){let c=`top: ${n*W}px`,h=t[n]??"",l=h.length>fe?au(h,o):null,{from:m,to:p,column:C}=l??{from:0,to:h.length,column:0},E=tu(h,i[n-u.from]??[],r.get(n)??[],m,p),w=C?`${c}; margin-left: ${C*o.width}px`:c,b=n+1,B=e.debugLines?.current===b,D=e.debugLines?.points.has(b),L=e.debugLines?.toggle;s.push(d`<div
				class="number"
				style=${c}
				data-line=${b}
				?data-breakpoint=${D}
				?data-next=${B}
				?data-toggle=${!!L}
				@click=${L?()=>L(b):void 0}
				>${b}</div
			>`),a.push(d`<div class="line" style=${w} ?data-next=${B} ?data-breakpoint=${D}
				>${E.map(R=>R.className?d`<span class=${R.className}>${R.text}</span>`:R.text)}</div
			>`)}return{numbers:s,lines:a}}var cu=64,du=class{constructor(e){this.host=e,e.addController(this)}host;charWidth=0;observer;observed=null;connected=!1;columns(e){return su(e?.scrollLeft??0,e?.clientWidth??0,this.charWidth)}hostConnected(){this.connected=!0,this.host.ownerDocument.fonts?.ready.then(()=>{this.connected&&this.refresh()})}hostDisconnected(){this.connected=!1,this.observer?.disconnect(),this.observer=void 0,this.observed=null}hostUpdated(){this.observe(),!this.charWidth&&this.measure()&&this.host.requestUpdate()}refresh(){this.measure(),this.host.requestUpdate()}measure(){let e=(this.host.renderRoot.querySelector(".measure")?.getBoundingClientRect().width??0)/cu;return!(e>0)||e===this.charWidth?!1:(this.charWidth=e,!0)}observe(){let e=this.host.renderRoot.querySelector(".view");!e||e===this.observed||(this.observer??=this.makeObserver(),this.observed&&this.observer?.unobserve(this.observed),this.observed=e,this.observer?.observe(e))}makeObserver(){let e=this.host.ownerDocument.defaultView?.ResizeObserver;return e?new e(()=>{this.connected&&this.refresh()}):void 0}},hu=`/* The code window: a toolbar row, an optional find row, and the gutter beside a textarea that
   sits over the drawn lines. The textarea's text is transparent: what shows is the overlay, line
   for line on the same metrics. Hosts may set --office-vba-* colours. */
:host {
	--_line: 19px;
	--_pad: 4px;
	--_mono: ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace;
	--_keyword: var(--office-vba-keyword, light-dark(#00007f, #6cb0f5));
	--_type: var(--office-vba-type, light-dark(#00607f, #4ec9b0));
	--_comment: var(--office-vba-comment, light-dark(#007a00, #74b45f));
	--_string: var(--office-vba-string, light-dark(#a31515, #e3a27f));
	--_number: var(--office-vba-number, light-dark(#09644c, #b5cea8));
	--_directive: var(--office-vba-directive, light-dark(#7a1fa2, #d19ae0));
	--_header: var(--office-vba-header, var(--office-muted-foreground));
	--_invalid: var(--office-vba-invalid, var(--office-danger));
	display: flex;
	flex-direction: column;
	min-height: 0;
	min-width: 0;
	background: var(--office-background);
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
.bar,
.find {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.object,
.procedure {
	min-width: 10rem;
	max-width: 100%;
	min-height: var(--office-control-height);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.position {
	margin-inline-start: auto;
	color: var(--office-foreground);
	font-variant-numeric: tabular-nums;
}
.read-only {
	padding: 0 var(--office-space-2);
	border-radius: var(--office-radius);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.find label {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-2);
}
.find label.check {
	gap: var(--office-space-1);
}
.find input[type='text'] {
	width: 12rem;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.find button {
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
	cursor: pointer;
}
.find button:hover:not(:disabled) {
	background: var(--office-selected);
}
.find button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
.find-status {
	color: var(--office-foreground);
}
.find-close {
	margin-inline-start: auto;
	min-width: var(--office-control-height);
}
.procedure:focus-visible,
.find input:focus-visible,
.find button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.view {
	position: relative;
	display: flex;
	flex: 1 1 auto;
	min-height: 0;
	font: 13px / var(--_line) var(--_mono);
	font-variant-ligatures: none;
	tab-size: 4;
}
.gutter {
	position: relative;
	flex: none;
	width: 4.5em;
	overflow: hidden;
	border-inline-end: var(--office-border-width) solid var(--office-border);
	background: var(--office-background);
	color: var(--office-muted-foreground);
	text-align: end;
	user-select: none;
}
.gutter-layer,
.layer {
	position: absolute;
	inset: 0;
	padding-top: var(--_pad);
	will-change: transform;
}
.number,
.line {
	position: absolute;
	height: var(--_line);
	white-space: pre;
}
.number {
	inset-inline: 0;
	margin-top: var(--_pad);
	padding-inline-end: var(--office-space-2);
}
.line {
	left: 0;
	margin-top: var(--_pad);
	padding-left: var(--office-space-2);
}
.number[data-toggle] {
	cursor: pointer;
}
.number[data-toggle]:hover {
	background: var(--office-selected);
}
.number[data-breakpoint]::before,
.number[data-next]::after {
	content: '';
	position: absolute;
	inset-inline-start: var(--office-space-1);
	top: 50%;
	transform: translateY(-50%);
	width: 10px;
	height: 10px;
	border-radius: 50%;
	background: var(--office-danger);
}
.number[data-next]::after {
	width: 14px;
	height: 14px;
	border-radius: 0;
	background: var(--office-accent-ink);
	clip-path: polygon(0 34%, 50% 34%, 50% 0, 100% 50%, 50% 100%, 50% 66%, 0 66%);
}
.number[data-next][data-breakpoint]::before {
	inset-inline-start: calc(var(--office-space-1) + 15px);
}
.line[data-breakpoint] {
	background: color-mix(in srgb, var(--office-danger) 12%, transparent);
}
.line[data-next] {
	min-width: 100%;
	background: color-mix(in srgb, var(--office-warning) 23%, transparent);
	box-shadow: inset 3px 0 var(--office-warning);
}
@media (forced-colors: active) {
	.number[data-next]::after,
	.number[data-breakpoint]::before {
		forced-color-adjust: none;
		background: CanvasText;
	}
	.line[data-next] {
		outline: 1px solid Highlight;
	}
}
.code {
	position: relative;
	flex: 1 1 auto;
	min-width: 0;
}
.overlay {
	position: absolute;
	inset: 0;
	overflow: hidden;
	pointer-events: none;
}
.layer {
	padding-top: 0;
}
textarea {
	position: absolute;
	inset: 0;
	box-sizing: border-box;
	width: 100%;
	height: 100%;
	margin: 0;
	padding: var(--_pad) var(--office-space-2);
	border: 0;
	outline: none;
	resize: none;
	overflow: auto;
	background: transparent;
	color: transparent;
	caret-color: var(--office-foreground);
	font: inherit;
	font-variant-ligatures: none;
	white-space: pre;
	tab-size: 4;
}
.code:focus-within {
	box-shadow: inset 0 0 0 var(--office-focus-width) var(--office-ring);
}
textarea::selection {
	background: color-mix(in srgb, var(--office-accent) 30%, transparent);
	color: transparent;
}
.t-keyword {
	color: var(--_keyword);
}
.t-type {
	color: var(--_type);
}
.t-comment {
	color: var(--_comment);
}
.t-string,
.t-date {
	color: var(--_string);
}
.t-number {
	color: var(--_number);
}
.t-directive {
	color: var(--_directive);
}
.t-header {
	color: var(--_header);
}
.t-invalid {
	color: var(--_invalid);
}
.sq-error,
.sq-warning,
.sq-info {
	text-decoration: underline wavy;
	text-decoration-skip-ink: none;
	text-underline-offset: 3px;
}
.sq-error {
	text-decoration-color: var(--office-danger);
}
.sq-warning {
	text-decoration-color: var(--office-warning);
}
.sq-info {
	text-decoration-color: var(--office-accent);
}
.find-match {
	background: color-mix(in srgb, var(--office-warning) 30%, transparent);
	border-radius: 2px;
}
.find-match.find-current {
	outline: 1px solid var(--office-warning);
}
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	margin: 0;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
/* One run of 64 digits in the code font: its width gives the column width long lines use. */
.measure {
	position: absolute;
	visibility: hidden;
	white-space: pre;
	font: inherit;
}
@media (pointer: coarse) {
	.object,
	.procedure,
	.find input[type='text'],
	.find button {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	/* System colours replace the highlighting: show the textarea's own text, hide the overlay. */
	.overlay {
		display: none;
	}
	textarea {
		color: CanvasText;
		caret-color: CanvasText;
	}
	.code:focus-within {
		box-shadow: none;
		outline: 2px solid Highlight;
	}
	.gutter,
	.bar,
	.find {
		border-color: CanvasText;
	}
	.find button:disabled {
		color: GrayText;
	}
}
`,X=64,pu=class{text="";lines=[""];starts=[0];crlf=!1;source="";load(e){if(e===this.source)return!1;let t=String(e??""),u=t.replace(/\r\n?/g,`
`);return this.crlf=t.includes(`\r
`),this.source=t,u===this.text?!1:(this.text=u,this.lines=Pt(u),this.starts=Rt(u),!0)}get value(){return this.source??=this.crlf?this.text.replace(/\n/g,`\r
`):this.text,this.source}apply(e,t){let{at:u,removed:o,inserted:i}=e,r=O(this.starts,u),s=O(this.starts,u+o.length),a=this.starts[r]??0,n=this.starts[s+1];this.text=t??this.text.slice(0,u)+i+this.text.slice(u+o.length);let c=i.length-o.length,h=n===void 0?this.text.length:n+c-1,l=this.text.slice(a,h).split(`
`);if(l.length===s-r+1){let m=a;for(let p=0;p<l.length;p++){let C=l[p];this.lines[r+p]=C,this.starts[r+p]=m,m+=C.length+1}if(c)for(let p=s+1;p<this.starts.length;p++)this.starts[p]=this.starts[p]+c}else{let m=[],p=a;for(let E of l)m.push(p),p+=E.length+1;this.lines=this.lines.slice(0,r).concat(l,this.lines.slice(s+1));let C=this.starts.slice(s+1);for(let E=0;E<C.length;E++)C[E]=C[E]+c;this.starts=this.starts.slice(0,r).concat(m,C)}this.source=null}};function Le(e,t,u,o){let i=t.length-e.length,r=Math.max(0,Math.min(u[0],o[0],e.length,t.length)),s=Math.min(t.length,Math.max(u[1]+i,o[1],r)),a=s-i;for(a>=r&&a<=e.length&&e.slice(Math.max(0,r-X),r)===t.slice(Math.max(0,r-X),r)&&e.slice(a,a+X)===t.slice(s,s+X)||(r=0,s=t.length,a=e.length);r<a&&r<s&&e.charCodeAt(r)===t.charCodeAt(r);)r++;for(;a>r&&s>r&&e.charCodeAt(a-1)===t.charCodeAt(s-1);)a--,s--;return r===a&&r===s?null:{at:r,removed:e.slice(r,a),inserted:t.slice(r,s),before:u,after:o}}var fu=class{constructor(e=100,t=()=>Date.now()){this.depth=e,this.now=t}depth;now;done=[];undone=[];lastTime=0;sealed=!0;get canUndo(){return this.done.length>0}get canRedo(){return this.undone.length>0}push(e,t=!1){this.undone.length=0;let u=this.now(),o=this.done.at(-1);t&&!this.sealed&&o&&u-this.lastTime<1e3&&mu(o,e)?this.done[this.done.length-1]={at:o.at,removed:o.removed,inserted:o.inserted+e.inserted,before:o.before,after:e.after}:(this.done.push(e),this.done.length>this.depth&&this.done.shift()),this.lastTime=u,this.sealed=!t||/\n/.test(e.inserted)}seal(){this.sealed=!0}undo(){let e=this.done.pop()??null;return e&&this.undone.push(e),this.sealed=!0,e}redo(){let e=this.undone.pop()??null;return e&&this.done.push(e),this.sealed=!0,e}clear(){this.done.length=0,this.undone.length=0,this.sealed=!0}};function mu(e,t){return!e.removed&&!t.removed&&t.at===e.at+e.inserted.length&&!/\n/.test(e.inserted)}var Cu="office-vba-code-change";function bu(e){return e.length===1||e.length===2&&(e.codePointAt(0)??0)>65535}var gu=class{constructor(e){this.host=e}host;buffer=new pu;history=new fu;tokens=new WeakMap;composing=null;reset(){this.history.clear(),this.composing=null}replace(e,t,u,o){let i=this.host.area;if(!i||this.host.readOnly)return;let r=this.buffer.text.slice(e,t);if(!r&&!u)return;let s={at:e,removed:r,inserted:u,before:[i.selectionStart,i.selectionEnd],after:o??[e+u.length,e+u.length]};this.write(s),this.history.push(s,!1),this.changed(s)}changed(e,t=!1){if(!e.removed&&!this.composing)return this.host.changed();let u=this.composing?.token??this.tokens.get(e)??{};this.tokens.set(e,u),this.host.changed({token:u,undo:t})}undo(){!this.host.area||this.host.readOnly||this.travel(this.history.undo(),!0)}redo(){!this.host.area||this.host.readOnly||this.travel(this.history.redo(),!1)}travel(e,t){!e||!this.host.area||this.host.readOnly||(this.write({at:e.at,removed:t?e.inserted:e.removed,inserted:t?e.removed:e.inserted,before:e.after,after:t?e.before:e.after}),this.changed(e,t))}write(e){let t=this.host.area;if(!t)return;let u=t.scrollTop;t.setRangeText(e.inserted,e.at,e.at+e.removed.length),t.scrollTop=u,t.setSelectionRange(e.after[0],e.after[1]),this.buffer.apply(e),this.composing&&(this.composing={text:this.buffer.text,before:e.after,token:{}})}input(e,t){let u=this.take(t);return u?(this.composing||this.history.push(u,e.inputType==="insertText"&&bu(u.inserted)),this.changed(u),!0):!1}compose(e,t){let u=this.host.area;if(!u)return;if(e.type==="compositionstart"){this.history.seal(),this.composing={text:this.buffer.text,before:[u.selectionStart,u.selectionEnd],token:{}};return}let o=this.composing;if(this.composing=null,!o)return;this.take(t)&&this.host.changed({token:o.token,undo:!1});let i=[u.selectionStart,u.selectionEnd],r=Le(o.text,this.buffer.text,o.before,i);r&&(this.tokens.set(r,o.token),this.history.push(r,!1))}take(e){let t=this.host.area;if(!t)return null;let u=t.value,o=[t.selectionStart,t.selectionEnd],i=Le(this.buffer.text,u,e,o);return i&&this.buffer.apply(i,u),i}};function Eu(e){let{on:t}=e,u=`translate(${-e.scrollLeft}px, ${-e.scrollTop}px)`;return d`<div class="view"
		><div class="gutter" aria-hidden="true"
			><div class="gutter-layer" style="transform: translateY(${-e.scrollTop}px)"
				>${e.numbers}</div
			></div
		><div class="code"
			><div class="overlay" aria-hidden="true"
				><span class="measure">${"0".repeat(64)}</span
				><div class="layer" style="transform: ${u}">${e.lines}</div></div
			><textarea
				wrap="off"
				spellcheck="false"
				autocapitalize="off"
				autocomplete="off"
				aria-label=${e.label}
				aria-describedby="hint"
				?readonly=${e.readOnly}
				@input=${t.input}
				@beforeinput=${t.beforeInput}
				@compositionstart=${t.compose}
				@compositionend=${t.compose}
				@keydown=${t.keydown}
				@scroll=${t.scroll}
				@keyup=${t.moved}
				@pointerup=${()=>{t.seal(),t.moved()}}
				@blur=${t.seal}
			></textarea></div
	></div>`}var Bu=class extends j{static styles=S(hu);static properties={readOnly:{attribute:"read-only",...U},label:{type:String},highlighter:{attribute:!1},diagnostics:{attribute:!1},debugLines:{attribute:!1},procedures:{attribute:!1},locale:{type:String},strings:{attribute:!1},find:{state:!0}};session=new gu(this);tokens=new eu;keys=new Xt(this);finder=new _t(this);window={from:0,to:0};columns={from:0,to:0,width:8};measure=new du(this);selection=[0,0];last={inputMs:0,highlightMs:0,highlightLines:0};constructor(){super(),this.readOnly=!1,this.label="",this.highlighter=null,this.diagnostics=[],this.debugLines=null,this.procedures=[],this.locale="",this.strings=null,this.find=Wt}get value(){return this.buffer.value}set value(e){if(!this.buffer.load(e))return;this.session.reset(),this.selection=[0,0];let t=this.area;t&&(t.value=this.buffer.text,t.setSelectionRange(0,0),t.scrollTop=0,t.scrollLeft=0),this.find.open&&(this.find=ee(this.find,this.buffer.text,0)),this.requestUpdate()}get metrics(){return{...this.last}}get canUndo(){return this.session.history.canUndo}get canRedo(){return this.session.history.canRedo}get buffer(){return this.session.buffer}get caret(){return ne(this.buffer.starts,this.area?.selectionStart??this.selection[0])}get currentProcedure(){return Te(this.procedures,this.caret.line)}get t(){return V(A(this.locale,this.strings))}get area(){return this.renderRoot.querySelector("textarea")}get code(){return this.buffer.text}get offsets(){return this.buffer.starts}focusCode(){this.area?.focus()}reveal(e,t=1,u=0){let o=this.area;if(!o)return;let i=Nt(this.buffer.starts,this.buffer.text,e,t),r=Math.min(i+Math.max(0,u),this.buffer.text.length);o.focus(),o.setSelectionRange(i,r),this.selection=[i,r],this.scrollToLine(Math.max(0,Math.trunc(e)-1)),this.session.history.seal(),this.requestUpdate()}scrollToLine(e){let t=this.area;if(!t)return;let u=e*W,o=t.clientHeight||W*20;(u<t.scrollTop||u+W>t.scrollTop+o)&&(t.scrollTop=Math.max(0,u-Math.floor(o/3))),this.onScroll()}replace(e,t,u,o){this.session.replace(e,t,u,o)}undo(){this.session.undo()}redo(){this.session.redo()}changed(e){let t=performance.now(),u=this.area;this.selection=[u?.selectionStart??0,u?.selectionEnd??0],this.find.open?this.find=ee(this.find,this.buffer.text,this.selection[0]):this.requestUpdate(),this.last.inputMs=performance.now()-t;let o=this;this.fire(Cu,{...e&&{history:e},get source(){return o.value}})}noteSelection(){let e=this.area;e&&(this.selection=[e.selectionStart,e.selectionEnd])}onScroll(){let e=this.area;if(!e)return;let t=this.renderRoot.querySelector(".layer"),u=this.renderRoot.querySelector(".gutter-layer");t&&(t.style.transform=`translate(${-e.scrollLeft}px, ${-e.scrollTop}px)`),u&&(u.style.transform=`translateY(${-e.scrollTop}px)`);let o=Ie(e.scrollTop,e.clientHeight,this.buffer.lines.length),i=this.measure.columns(e),r=Math.abs(i.from-this.columns.from)>100&&nu(this.buffer.lines,this.window);(o.from<this.window.from||o.to>this.window.to||r)&&this.requestUpdate()}openFind(e){this.finder.open(e)}findStep(e){this.finder.step(e)}get anchor(){return this.selection[0]}select(e,t){let u=this.area;u&&(u.setSelectionRange(e,t),this.selection=[e,t],this.scrollToLine(ne(this.buffer.starts,e).line-1))}firstUpdated(){let e=this.area;e&&(e.value=this.buffer.text,e.setSelectionRange(0,0),e.scrollTop=0)}willUpdate(e){e.has("highlighter")&&this.tokens.reset()}render(){let e=this.t,t=this.area,{lines:u,starts:o}=this.buffer;this.window=Ie(t?.scrollTop??0,t?.clientHeight??0,u.length),this.columns=this.measure.columns(t);let i=lu({lines:u,starts:o,window:this.window,columns:this.columns,tokens:this.tokens,highlighter:this.highlighter,diagnostics:this.diagnostics,debugLines:this.debugLines,find:this.find});this.last.highlightMs=this.tokens.lastMs,this.last.highlightLines=this.tokens.lastLines;let r=ne(o,t?.selectionStart??this.selection[0]);return d`${Lt({procedures:this.procedures,current:Te(this.procedures,r.line),caret:r,readOnly:this.readOnly,t:e,reveal:s=>this.reveal(s)})}${Ht(this.find,e,this.readOnly,this.finder.actions)}${Eu({numbers:i.numbers,lines:i.lines,scrollTop:t?.scrollTop??0,scrollLeft:t?.scrollLeft??0,label:this.label?e("codePane",{module:this.label}):e("editorTitle"),readOnly:this.readOnly,on:{input:s=>this.session.input(s,this.selection),beforeInput:s=>this.keys.beforeInput(s),compose:s=>this.session.compose(s,this.selection),keydown:s=>this.keys.keydown(s),scroll:()=>this.onScroll(),moved:()=>this.requestUpdate(),seal:()=>this.session.history.seal()}})}<p id="hint" class="sr-only">${e("codeHint")}</p>`}},ut=k("office-ui-vba-code-pane",()=>Bu),vu=class{constructor(e){this.update=e}update;#e=[];lastPoint;#u;#r;#o=new Map;#i;#t=0;get running(){return!!this.#r}get snapshot(){return this.#i}get frame(){return this.#t}get current(){return this.#i?.stack[this.#t]}get breakpoints(){return this.#e}get watches(){return this.#o}toggle(e,t){if(this.running||!e||t<1||!Number.isSafeInteger(t))return;let u=this.#e,o=u.findIndex(i=>i.module===e&&i.line===t);if(o>=0)this.#e=u.filter((i,r)=>r!==o);else if(u.length<1024&&e.length<=128)this.#e=[...u,{module:e,line:t}];else return;this.lastPoint={module:e,line:t,added:o<0},this.update()}clearBreakpoints(e){this.running||(this.lastPoint=void 0,this.#e=e?this.#e.filter(t=>t.module!==e):[],this.update())}watch(e){let t=e.toLowerCase();!this.#o.delete(t)&&this.#o.size<64&&this.current?.locals.some(u=>u.name===e)&&this.#o.set(t,e),this.update()}select(e){let t=this.#i?.stack[e];t&&(this.#t=e,this.update(t))}start(e,t){return this.lastPoint=void 0,this.#r=e,this.update(),{breakOnEntry:t,breakpoints:this.#e.flatMap(({module:u,line:o})=>{let i=e.get(u.toLowerCase());return i===void 0?[]:[{module:u,line:o+i}]})}}hold(e,t){let u=this.#r;if(this.#u||!u||t.aborted)return Promise.resolve("stop");let o=i=>({...i,line:Math.max(1,i.line-(u.get(i.module.toLowerCase())??0))});return e.stack.some(i=>!u.has(i.module.toLowerCase()))?Promise.resolve("stop"):(this.#i={...e,stack:e.stack.map(o),...e.deferredFrom?{deferredFrom:o(e.deferredFrom)}:{}},this.#t=0,new Promise(i=>{let r=()=>this.resume("stop");t.addEventListener("abort",r,{once:!0}),this.#u=s=>{t.removeEventListener("abort",r),this.#u=void 0,this.#i=void 0,i(s),this.update()},this.update(this.current)}))}resume(e){this.#u?.(e)}end(){this.resume("stop"),this.#r=void 0,this.update()}reset(){this.lastPoint=void 0,this.#e=[],this.#o.clear(),this.end()}};function Du(e){if(e.defaultPrevented||e.altKey||e.metaKey)return;let{key:t,ctrlKey:u,shiftKey:o}=e;if(t==="F8"){if(!u)return o?"stepOver":"stepInto";if(o)return"stepOut"}if(t==="F9"&&u===o)return u?"clear":"toggle";if((t==="Pause"||t==="Cancel")&&u&&!o)return"pause"}var xu={stepInto:g`<path d="M10 2v9 M6 7l4 4 4-4"></path><circle class="fill" cx="10" cy="16" r="2"></circle>`,stepOver:g`<path d="M2 10a8 8 0 0116 0 M14 7l4 4V6"></path><circle class="fill" cx="10" cy="15" r="2"></circle>`,stepOut:g`<path d="M10 12V3 M6 7l4-4 4 4"></path><circle class="fill" cx="10" cy="16" r="2"></circle>`,pause:g`<path class="fill" d="M5 4h3v12H5z M12 4h3v12h-3z"></path>`,breakpoint:g`<circle class="fill" cx="10" cy="10" r="6"></circle>`,clearBreakpoints:g`<circle cx="8" cy="8" r="5"></circle><path d="M12 12l6 6 M12 18l6-6"></path>`,run:g`<path class="fill" d="M6 4l10 6-10 6z"></path>`,reset:g`<rect class="fill" x="5" y="5" width="10" height="10" rx="1"></rect>`,module:g`<path d="M5 3h7l3 3v11H5z M12 3v3h3 M7.5 9.5h5 M7.5 12h5 M7.5 14.5h3"></path>`,class:g`<path d="M5 3h7l3 3v11H5z M12 3v3h3"></path><circle cx="10" cy="12" r="2.5"></circle>`,document:g`<path d="M3 4h14v12H3z M3 8h14 M8 8v8"></path>`,form:g`<path d="M3 4h14v12H3z M3 7h14 M6 10h8v2H6z"></path>`,folder:g`<path d="M2.5 5.5h5l1.5 1.5h8.5v8.5h-15z"></path>`,project:g`<path d="M3 3h6v6H3z M11 11h6v6h-6z M6 9v5h5"></path>`,find:g`<circle cx="8.5" cy="8.5" r="4.5"></circle><path d="M12 12l5 5"></path>`,undo:g`<path d="M7 5L3 9l4 4 M3 9h9a4 4 0 010 8H9"></path>`,redo:g`<path d="M13 5l4 4-4 4 M17 9H8a4 4 0 000 8h3"></path>`,remove:g`<path d="M4 6h12 M8 6V4h4v2 M6 6l1 11h6l1-11"></path>`,explorer:g`<path d="M3 4h4v4H3z M9 6h8 M5 8v8h4 M9 12h8 M9 16h8"></path>`,close:g`<path d="M5 5l10 10 M15 5L5 15"></path>`,collapse:g`<path d="M5 8l5 5 5-5"></path>`,expand:g`<path d="M5 12l5-5 5 5"></path>`};function P(e,t="glyph"){return d`<svg class=${t} viewBox="0 0 20 20" aria-hidden="true">${xu[e]}</svg>`}function Au(e){return P(e==="standard"?"module":e,`glyph kind-${e}`)}var Fu={critical:g`<circle class="disc" cx="16" cy="16" r="14"></circle><path class="mark" d="M11 11l10 10 M21 11L11 21"></path>`,question:g`<circle class="disc" cx="16" cy="16" r="14"></circle><path class="mark" d="M12 12.5a4 4 0 117 2.6c-1.6 1.4-3 2-3 4.4"></path><circle class="dot" cx="16" cy="23.5" r="1.6"></circle>`,exclamation:g`<path class="disc" d="M16 3l14 25H2z"></path><path class="mark" d="M16 11v9"></path><circle class="dot" cx="16" cy="24" r="1.6"></circle>`,information:g`<circle class="disc" cx="16" cy="16" r="14"></circle><circle class="dot" cx="16" cy="9.5" r="1.8"></circle><path class="mark" d="M16 14v10"></path>`};function yu(e,t){return d`<svg class="msgbox-icon icon-${e}" viewBox="0 0 32 32" role="img" aria-label=${t}>${Fu[e]}</svg>`}var Re=200,Ne=1024,wu=e=>e.length>Ne?`${e.slice(0,Ne)}\u2026`:e,ku=class{constructor(e){this.root=e}root;kept=[];recalled=[];recall=-1;get lines(){return this.kept.map(e=>e.text)}get log(){return this.root()?.querySelector(".immediate-log")??null}append(e,t=!1){let u=String(e).replace(/\r\n?/g,`
`).split(`
`);u.length>1&&u.at(-1)===""&&u.pop();let o=u.slice(-Re).map(s=>({text:wu(s),echo:t}));this.kept.push(...o);let i=Math.max(0,this.kept.length-Re);this.kept.splice(0,i);let r=this.log;if(r){if(r.childElementCount!==this.kept.length-o.length+i)return this.sync();for(let s=0;s<i;s++)r.firstElementChild?.remove();r.append(...o.map(s=>this.node(s))),r.scrollTop=r.scrollHeight}}clear(){this.kept=[],this.log?.replaceChildren()}sync(){let e=this.log;!e||e.childElementCount===this.kept.length||(e.replaceChildren(...this.kept.map(t=>this.node(t))),e.scrollTop=e.scrollHeight)}node(e){let t=document.createElement("div");return t.className=e.echo?"line echo":"line",t.textContent=e.text,t}onKey(e,t){let u=e.target;if(!e.isComposing){if(e.key==="Enter"){e.preventDefault();let o=u.value;if(!o.trim()||u.readOnly)return;this.recalled.push(o),this.recall=-1,u.value="",this.append(o,!0),t(o)}else if((e.key==="ArrowUp"||e.key==="ArrowDown")&&this.recalled.length){e.preventDefault();let o=this.recalled.length-1;e.key==="ArrowUp"?this.recall=this.recall<0?o:Math.max(0,this.recall-1):this.recall=this.recall<0||this.recall>=o?-1:this.recall+1,u.value=this.recall<0?"":this.recalled[this.recall]??""}}}};function Mu(e,t,u){return d`<div
			class="immediate-log"
			role="log"
			aria-live="polite"
			aria-labelledby="tab-immediate"
			tabindex="0"
		></div
		><div class="immediate-input"
			><span class="prompt" aria-hidden="true">&gt;</span
			><input
				type="text"
				autocomplete="off"
				spellcheck="false"
				aria-label=${e("immediateInput")}
				aria-describedby=${t?"immediate-reason":f}
				placeholder=${t?f:e("immediatePlaceholder")}
				?readonly=${!!t}
				aria-disabled=${t?"true":f}
				@keydown=${u}
			/>${t?d`<span id="immediate-reason" class="reason">${t}</span>`:f}</div
		>`}var ot={0:"Empty",1:"Null",2:"Integer",3:"Long",4:"Single",5:"Double",6:"Currency",7:"Date",8:"String",10:"Error",11:"Boolean",14:"Decimal",17:"Byte",20:"LongLong"};function $u(e){if(e.vt===8){let t=e.tailByte===void 0?"":` + &H${e.tailByte.toString(16).toUpperCase().padStart(2,"0")}`;return JSON.stringify(e.value)+(e.truncated?"\u2026":t)}return e.vt===11?e.value?"True":"False":String(e.value??ot[e.vt])}function Su(e,t,u){let o=e.current,i=u?[...e.watches.values()]:o?.locals.map(s=>s.name)??[];if(u&&!i.length)return d`<p>${t("noWatches")}</p>`;let r=new Map(o?.locals.map(s=>[s.name.toLowerCase(),s]));return d`<table aria-label=${t(u?"watches":"locals")}>
		<thead
			><tr
				><th scope="col">${t("localName")}</th><th scope="col">${t("localValue")}</th>
				<th scope="col">${t("localType")}</th></tr
			></thead
		>
		<tbody
			>${i.map(s=>{let a=s.toLowerCase(),n=r.get(a),c=e.watches.has(a),h=t(c?"removeWatch":"addWatch",{name:s});return d`<tr
					><th scope="row"
						><button
							type="button"
							class="watch-toggle"
							aria-label=${h}
							title=${h}
							?disabled=${!c&&e.watches.size>=64}
							aria-pressed=${String(c)}
							@click=${()=>e.watch(s)}
							>${c?P("close"):d`<span aria-hidden="true">+</span>`}</button
						><bdi>${s}</bdi></th
					>
					<td><bdi>${n?$u(n):t("notAvailable")}</bdi></td>
					<td>${n?ot[n.vt]:""}</td></tr
				>`})}</tbody
		>
	</table>`}function Tu(e,t,u){let o=e.snapshot,i=e.current;if(!o||!i)return d`<p>${t("pauseToInspect")}</p>`;let r=o.deferredFrom;return d`<div class="debug-stack">
			<label
				>${t("callStack")}<select
					.value=${x(String(e.frame))}
					@change=${s=>e.select(s.currentTarget.selectedIndex)}
				>
					${o.stack.map((s,a)=>d`<option value=${String(a)} ?selected=${e.frame===a}
								>${s.module}.${s.procedure} ·
								${t("position",{line:s.line,column:s.column})}</option
							>`)}
				</select></label
			>
			${o.reason==="assert"||o.reason==="stop"?d`<code>${o.reason==="assert"?"Debug.Assert":"Stop"}</code>`:f}
			${r?t("deferredAt",{procedure:r.procedure,line:r.line}):f}
			${o.stackTruncated||i.localsTruncated?t("incompleteSnapshot"):f} </div
		>${Su(e,t,u)}`}function F(e,t,u,o,i){return d`<button
		type="button"
		class=${i.text?"tool with-text":"tool"}
		data-tool=${i.id}
		aria-label=${i.text?f:t}
		aria-pressed=${i.pressed===void 0?f:String(i.pressed)}
		title=${i.title??t}
		tabindex="-1"
		?disabled=${!u}
		@click=${o}
		>${P(e,`glyph tool-${e}`)}${i.text?d`<span>${t}</span>`:f}</button
	>`}function Ou(e,t,u){let o=e.debug;if(!o)return f;let i=!!o.snapshot,r=o.lastPoint,s=(a,n,c,h,l)=>F(a,t(n),l,()=>u.debugAction(c),{id:a,title:`${t(n)} (${h})`});return d`${s("pause","pauseRun","pause","Ctrl+Break",o.running&&!i)}
		${s("stepInto","stepInto","stepInto","F8",i||!e.running&&e.hasCode)}
		${s("stepOver","stepOver","stepOver","Shift+F8",i)}
		${s("stepOut","stepOut","stepOut","Ctrl+Shift+F8",i)}
		<span class="separator" role="separator" aria-orientation="vertical"></span>
		${s("breakpoint","toggleBreakpoint","toggle","F9",!e.running&&e.hasCode)}
		${s("clearBreakpoints","clearBreakpoints","clear","Ctrl+Shift+F9",!e.running&&!!o.breakpoints.length)}
		<span role="status" class="breakpoint-note"
			>${r?t(r.added?"breakpointSet":"breakpointRemoved",{module:r.module,line:r.line}):""}</span
		>`}function ju(e,t,u){let o=e.debug?.snapshot?.stack[0],i=e.editable&&!!e.module&&!e.module.readOnly&&e.module.kind!=="document",r=e.module?.kind==="document"?t("cannotRemoveDocument"):t("removeModule",{module:e.module?.name??""});return d`<div class="toolbar" role="toolbar" aria-label=${t("toolbar")}
		>${F("explorer",t("showExplorer"),!0,u.toggleExplorer,{id:"explorer",pressed:e.explorerOpen})}<span class="separator" role="separator" aria-orientation="vertical"></span>${F("module",`${t("insert")}: ${t("insertModule")}`,e.editable,()=>u.insert("standard"),{id:"insert-module"})}${F("class",`${t("insert")}: ${t("insertClassModule")}`,e.editable,()=>u.insert("class"),{id:"insert-class"})}${F("remove",t("removeModule",{module:e.module?.name??""}),i,u.remove,{id:"remove",title:r})}<span class="separator" role="separator" aria-orientation="vertical"></span
		>${F("undo",t("undo"),e.editable&&e.canUndo,u.undo,{id:"undo"})}${F("redo",t("redo"),e.editable&&e.canRedo,u.redo,{id:"redo"})}${F("find",t("find"),e.hasCode,()=>u.find(!1),{id:"find"})}${F("find",t("replace"),e.hasCode&&e.editable,()=>u.find(!0),{id:"replace",text:!0})}<span class="separator" role="separator" aria-orientation="vertical"></span>${F("run",t(o?"continueRun":"runSub"),!!o||e.hasCode&&!e.running,u.run,{id:"run",text:!0,title:o?`${t("continueRun")} (F5)`:t("runShortcut")})}${Ou(e,t,u)}${F("reset",t("reset"),e.running,u.reset,{id:"reset"})}${e.running?d`<span class="running" role="status"
						>${o?t("pausedAt",{procedure:o.procedure,line:o.line}):t("running")}</span
					>`:f}</div
	>`}var Iu={standard:"kindStandard",class:"kindClass",document:"kindDocument",form:"kindForm"};function Lu(e,t,u){let{module:o}=e;return d`<section class="properties" aria-labelledby="properties-title"
		><h3 id="properties-title">${t("properties",{module:o.name})}</h3
		><div class="property"
			><label for="module-name">${t("nameProperty")}</label
			><input
				id="module-name"
				type="text"
				autocomplete="off"
				spellcheck="false"
				maxlength="31"
				?readonly=${!e.editable||o.readOnly||o.kind==="document"}
				aria-invalid=${e.error?"true":"false"}
				aria-describedby=${e.error?"module-name-error":f}
				.value=${x(e.draft)}
				@input=${i=>u.input(i.target.value)}
				@change=${()=>u.commit()}
				@keydown=${i=>{i.key==="Enter"?(i.preventDefault(),u.commit()):i.key==="Escape"&&e.draft!==o.name&&(i.preventDefault(),i.stopPropagation(),u.revert())}} /></div
		>${e.error?d`<p id="module-name-error" class="error" role="alert">${e.error}</p>`:f}<p
			class="kind"
			>${t(Iu[o.kind]??"kindStandard")}</p
		></section
	>`}function Ru(e,t,u){let{module:o}=e,i=e.project?.name??"";return d`<div class="side" id="side" ?hidden=${!e.open}
		><section class="explorer" aria-labelledby="explorer-title"
			><h3 id="explorer-title">${t("projectExplorer",{project:i})}</h3
			><office-ui-vba-project-tree
				.project=${e.project}
				.selected=${e.selected}
				.locale=${e.locale}
				.strings=${e.strings}
				@office-vba-module-select=${r=>u.select(r.detail.module)}
				@office-vba-module-open=${r=>u.open(r.detail.module)}
			></office-ui-vba-project-tree></section
		>${o?Lu({module:o,draft:e.draft??o.name,error:e.error,editable:e.editable},t,u):f}</div
	>`}var it={error:"severityError",warning:"severityWarning",info:"severityInfo"},Nu=(e,t)=>`${e.module.name}: ${t("problemAt",{line:e.line,column:e.column})}`,Pe=200,Pu=(e,t)=>t(it[e]??"severityError");function Vu(e,t,u){if(!e.length)return d`<p class="empty">${t("noProblems")}</p>`;let o=e.length-Pe;return d`<ul class="problems"
		>${e.slice(0,Pe).map(i=>d`<li
					><button
						type="button"
						class=${`problem ${Object.hasOwn(it,i.severity)?i.severity:"error"}`}
						@click=${()=>u(i)}
						><span class="severity">${Pu(i.severity,t)}</span
						><span class="where">${Nu(i,t)}</span
						><span class="message">${i.message}</span></button
					></li
				>`)}${o>0?d`<li class="more">${t("moreProblems",{count:o})}</li>`:""}</ul
	>`}function zu(e,t,u){let o=e.problems.filter(a=>a.severity==="error").length,i=(a,n)=>d`<button
			type="button"
			role="tab"
			id=${`tab-${a}`}
			aria-selected=${String(e.tab===a)}
			aria-controls=${`panel-${a}`}
			tabindex=${e.tab===a?"0":"-1"}
			@click=${()=>u.select(a)}
			>${n}</button
		>`,r=a=>e.open&&e.tab===a,s=a=>d`<div
			id=${`panel-${a}`}
			class="inspector"
			role="tabpanel"
			aria-labelledby=${`tab-${a}`}
			?hidden=${!r(a)}
		>
			${r(a)&&e.debug?Tu(e.debug,t,a==="watches"):null}
		</div>`;return d`<div class=${e.open?"bottom":"bottom closed"} id="bottom"
		><div class="tab-row"
			><div class="tabs" role="tablist"
				>${i("immediate",t("immediate"))}${i("errors",o?`${t("errorList")} (${o})`:t("errorList"))}${e.debug?[i("locals",t("locals")),i("watches",t("watches"))]:null}</div
			><button type="button" class="clear" ?hidden=${!r("immediate")} @click=${u.clear}
				>${t("clearImmediate")}</button
			><button
				type="button"
				class="collapse"
				aria-expanded=${String(e.open)}
				aria-controls=${e.debug?"panel-immediate panel-errors panel-locals panel-watches":"panel-immediate panel-errors"}
				aria-label=${e.open?t("hidePanel"):t("showPanel")}
				title=${e.open?t("hidePanel"):t("showPanel")}
				@click=${u.toggle}
				>${P(e.open?"collapse":"expand")}</button
			></div
		><div
			id="panel-immediate"
			class="immediate"
			role="tabpanel"
			aria-labelledby="tab-immediate"
			?hidden=${!r("immediate")}
			>${Mu(t,e.immediateReason,u.immediateKey)}</div
		><div id="panel-errors" role="tabpanel" aria-labelledby="tab-errors" ?hidden=${!r("errors")}
			>${Vu(e.problems,t,u.open)}</div
		>${e.debug?[s("locals"),s("watches")]:null}</div
	>`}var Wu=new Set(`Call Case Close Const Declare DefBool DefByte DefCur DefDate DefDbl DefDec DefInt DefLng
	DefLngLng DefLngPtr DefObj DefSng DefStr DefVar Dim Do Else ElseIf End EndIf Enum Erase Event Exit
	For Friend Function Get Global GoSub GoTo If Implements Input Let Lock Loop LSet Next On Open
	Option Print Private Public Put RaiseEvent ReDim Resume Return RSet Seek Select Set Static Stop
	Sub Type Unlock Wend While With Write Any As ByRef ByVal Each In New Shared Until WithEvents
	Optional ParamArray Preserve Spc Tab Then To AddressOf And Eqv Imp Is Like Mod Not Or TypeOf Xor
	Array Circle InputB LBound Scale UBound Boolean Byte Currency Date Decimal Double Integer Long
	LongLong LongPtr Single String Variant True False Nothing Empty Null Abs CBool CByte CCur CDate
	CDbl CDec CInt CLng CLngLng CLngPtr CSng CStr CVar CVErr Debug DoEvents Fix Int Len LenB Me PSet
	Sgn Attribute CDecl LineInput Rem`.toLowerCase().split(/\s+/));function rt(e){return Wu.has(e.toLowerCase())}var st=new RegExp("^\\p{L}[\\p{L}\\p{Nd}_]*$","u");function at(e){return e.length<=255&&st.test(e)&&!rt(e)}function qu(e,t=""){return e.length<=31&&st.test(e)&&!rt(e)&&e.toLowerCase()!==t.toLowerCase()}function Uu(e){return e===""||new RegExp("^\\p{L}$","u").test(e)}var $=e=>e.toLocaleLowerCase();function Hu(e){let t=new Intl.Collator(void 0,{sensitivity:"base",numeric:!0});return[...e].sort((u,o)=>t.compare(u.name,o.name)||t.compare(u.qualifiedName,o.qualifiedName))}function J(e,t){let u=$(e.name);return t.some(o=>o!==e&&$(o.name)===u)?e.qualifiedName:e.name}function Ve(e,t){let u=$(t.trim());return u?e.filter(o=>$(o.name).startsWith(u)||$(o.qualifiedName).startsWith(u)):e}function he(e,t,u=null){let o=$(t.trim());return o?u&&e.includes(u)&&($(u.name)===o||$(u.qualifiedName)===o)?u:e.find(i=>$(i.qualifiedName)===o)??e.find(i=>$(i.name)===o)??null:null}var Z={enabled:!0},M=e=>e?{enabled:!1,reason:e}:{enabled:!1};function ze(e,t,u,o=null){let i=he(e.macros,t,o),r=t.trim(),s=e.disabledReason??u("macrosDisabled"),a=e.editDisabledReason??e.disabledReason??u("macrosDisabled"),n=h=>e.canEdit?i?.readOnly||!i?M():Z:M(a),c;return e.canEdit?!r||i?c=M(i?u("createNeedsNewName"):void 0):at(r)?c=Z:c=M(u("invalidMacroName")):c=M(a),{run:e.canRun?i?Z:M():M(s),stepInto:e.canDebug?e.canRun?i?Z:M():M(s):M(e.editDisabledReason??u("stepIntoUnavailable")),edit:n(),create:c,delete:n(),options:n()}}function _u(e,t,u=!1){let o=t.filter(c=>!c.disabled);if(!o.length)return!1;let i=o[0].getRootNode(),r=o.indexOf(T(i)),s=u?"ArrowDown":"ArrowRight",a=u?"ArrowUp":"ArrowLeft",n;return e.key===s?n=o[(r+1)%o.length]:e.key===a?n=o[(r-1+o.length)%o.length]:e.key==="Home"?n=o[0]:e.key==="End"&&(n=o.at(-1)),n?(e.preventDefault(),nt(t,n),n.focus(),!0):!1}function nt(e,t){let u=e.filter(i=>!i.disabled),o=t&&u.includes(t)?t:u[0];for(let i of e)i.tabIndex=i===o?0:-1}function Ku(e,t){return[e.querySelector("office-ui-vba-project-tree"),t,e.querySelector(".bottom"),e.querySelector(".toolbar"),e.querySelector('slot[name="macro-trust"]')?.assignedElements().find(u=>u.localName==="office-ui-vba-trust-bar")].filter(u=>!!u&&!u.closest("[hidden]"))}function Gu(e){e&&(e.localName==="office-ui-vba-code-pane"?e.focusCode():e.localName==="office-ui-vba-project-tree"?e.shadowRoot?.querySelector('[tabindex="0"]')?.focus():e.localName==="office-ui-vba-trust-bar"?e.focusConsent():e.querySelector('[tabindex="0"], button:not([disabled])')?.focus())}function Yu(e,t){let u=e.ownerDocument??document,o=T(u);for(let[i,r]of[[".toolbar",".toolbar .tool"],[".tabs",'.tabs [role="tab"]']]){let s=e.querySelector(i);if(!s||!o||!oe(s,o))continue;let a=_u(t,[...e.querySelectorAll(r)]);return a&&i===".tabs"&&T(u)?.click(),a}return!1}function Qu(e,t){return e.findIndex(u=>!!u&&oe(u,t))}function Xu(e,t){if(e.key!=="Tab"||e.defaultPrevented)return;let u=ue(t);if(!u.length)return;let o=T(t.getRootNode()),i=u[0],r=u.at(-1);e.shiftKey&&(o===i||o===t)?(e.preventDefault(),r.focus()):!e.shiftKey&&o===r&&(e.preventDefault(),i.focus())}function Zu(e,t){for(let u of e.composedPath()){if(u===t)return!1;if(u instanceof Element&&(u.localName==="office-ui-message-dialog"||u.matches('dialog[open], [aria-modal="true"], [role="alertdialog"]')))return!0}return!1}var Ju=16,eo=64,lt=(e,t,u)=>Math.round(Math.min(Math.max(e,t),Math.max(t,u)));function to(e,t){let u=t.shiftKey?eo:Ju,o=e.inverted?-u:u,i=e.orientation==="vertical"?{ArrowRight:o,ArrowLeft:-o}:{ArrowDown:o,ArrowUp:-o};if(t.key==="Home")return e.min;if(t.key==="End")return e.max;let r=i[t.key];return r===void 0?null:lt(e.value+r,e.min,e.max)}function We(e){let t=o=>{let i=to(e,o);i!==null&&(o.preventDefault(),e.change(i))},u=o=>{if(o.button!==0)return;let i=o.currentTarget;o.preventDefault(),i.focus(),i.setPointerCapture?.(o.pointerId);let r=e.orientation==="vertical"?o.clientX:o.clientY,s=e.value,a=c=>{let h=e.orientation==="vertical"?c.clientX:c.clientY,l=e.inverted?r-h:h-r;e.change(lt(s+l,e.min,e.max))},n=()=>{i.removeEventListener("pointermove",a),i.removeEventListener("pointerup",n),i.removeEventListener("pointercancel",n)};i.addEventListener("pointermove",a),i.addEventListener("pointerup",n),i.addEventListener("pointercancel",n)};return d`<div
		class=${`splitter ${e.orientation}`}
		role="separator"
		tabindex="0"
		aria-orientation=${e.orientation}
		aria-label=${e.label}
		aria-controls=${e.controls}
		aria-valuenow=${e.value}
		aria-valuemin=${e.min}
		aria-valuemax=${e.max}
		@keydown=${t}
		@pointerdown=${u}
	></div>`}var ct={min:160,max:640,initial:256},dt={min:64,max:640,initial:144};function uo(e){let{t}=e,u=e.modules.some(o=>o.id===e.active);return d`${e.locked?d`<div class="notice" role="note"
					><strong>${t("lockedTitle")}</strong><p>${t("lockedMessage")}</p></div
				>`:u?f:d`<p class="notice" role="note">${t("noModule")}</p>`}${ve(e.modules,o=>o.id,o=>d`<office-ui-vba-code-pane
				data-module=${o.id}
				?hidden=${o.id!==e.active}
				?read-only=${!e.editable||o.readOnly}
				label=${o.name}
				locale=${e.locale}
				.strings=${e.strings}
				.value=${o.source}
				.highlighter=${e.highlighter}
				.procedures=${o.procedures??[]}
				.diagnostics=${o.diagnostics??[]}
				.debugLines=${e.debug?{points:new Set(e.debug.breakpoints.filter(i=>i.module===o.name).map(i=>i.line)),current:e.debug.current?.module.toLowerCase()===o.name.toLowerCase()?e.debug.current.line:0,...!e.running&&{toggle:i=>e.debug?.toggle(o.name,i)}}:null}
			></office-ui-vba-code-pane>`)}`}function oo(e){let{t}=e,u=`--_side: ${e.sideWidth}px; --_bottom: ${e.bottomHeight}px`;return d`<div
		class="window"
		role=${e.modal?"dialog":"region"}
		aria-modal=${e.modal?"true":f}
		aria-labelledby="title"
		style=${u}
		><header class="title"
			><h2 id="title">${e.title}</h2>${e.modal?d`<button
							type="button"
							class="close"
							aria-label=${t("close")}
							title=${t("close")}
							@click=${e.close}
							>${P("close")}</button
						>`:f}</header
		>${e.toolbar}<slot name="macro-trust"></slot>${e.banner?d`<p class="banner" role="note">${e.banner}</p>`:f}<div class="body"
			>${e.side}${e.explorerOpen?We({orientation:"vertical",value:e.sideWidth,...ct,label:t("resizeExplorer"),controls:"side",change:e.resizeSide}):f}<div class="panes" @office-vba-code-change=${e.codeChange}>${e.panes}</div></div
		>${e.bottomOpen?We({orientation:"horizontal",value:e.bottomHeight,...dt,label:t("resizeBottom"),controls:"bottom",inverted:!0,change:e.resizeBottom}):f}${e.bottom}</div
	>`}var io=`/* The VBA editor window: title, toolbar, explorer and properties beside the code panes, the
   Immediate window and the error list below. The host sizes it; \`modal\` fills the viewport. */
:host {
	display: block;
	height: 100%;
	min-height: 24rem;
	container-type: inline-size;
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
:host([modal]) {
	position: fixed;
	inset: 0;
	z-index: calc(var(--office-z-popover) + 100);
	height: auto;
	padding: var(--office-space-4);
	background: var(--office-overlay);
}
.window {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	border: var(--office-border-width) solid var(--office-border);
	background: var(--office-background);
}
:host([modal]) .window {
	border-radius: var(--office-radius-lg);
	box-shadow: var(--office-shadow-lg);
	overflow: hidden;
}
.title {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-1) var(--office-space-3);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.title h2 {
	flex: 1 1 auto;
	margin: 0;
	overflow: hidden;
	font-size: var(--office-font-size);
	font-weight: 600;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-0-5, 2px);
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.separator {
	align-self: stretch;
	width: var(--office-border-width);
	margin: var(--office-space-1) var(--office-space-1);
	background: var(--office-border);
}
button {
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1);
	min-width: var(--office-control-height);
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
	touch-action: manipulation;
}
button:hover:not(:disabled) {
	background: var(--office-surface);
}
button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
button[aria-pressed='true'] {
	background: var(--office-selected);
}
button:focus-visible,
[tabindex='0']:focus-visible,
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.glyph {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.glyph .fill {
	fill: currentColor;
	stroke: none;
}
.tool-run {
	color: var(--office-vba-run, light-dark(#107c10, #6ccb5f));
}
.tool-breakpoint,
.tool-clearBreakpoints {
	color: var(--office-danger);
}
.breakpoint-note {
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
}
.tool-stepInto,
.tool-stepOver,
.tool-stepOut,
.tool-reset {
	color: var(--office-accent-ink);
}
button:disabled .glyph {
	color: var(--office-muted-foreground);
}
.running {
	margin-inline-start: var(--office-space-2);
	color: var(--office-muted-foreground);
}
.banner {
	margin: 0;
	padding: var(--office-space-1-5) var(--office-space-3);
	border-bottom: var(--office-border-width) solid var(--office-notice-border);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.body {
	display: flex;
	flex: 1 1 auto;
	min-height: 0;
}
.side {
	display: flex;
	flex: none;
	flex-direction: column;
	/* The splitter sets the width; the code keeps at least half the window (at 200% zoom too). */
	width: var(--_side, 16rem);
	max-width: 50%;
	min-height: 0;
}
.side[hidden] {
	display: none;
}
.explorer {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-height: 0;
}
h3 {
	margin: 0;
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
	font-size: var(--office-font-size-sm);
	font-weight: 600;
}
office-ui-vba-project-tree {
	flex: 1 1 auto;
}
.properties {
	flex: none;
	border-top: var(--office-border-width) solid var(--office-border);
}
.property {
	display: grid;
	grid-template-columns: auto 1fr;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-2);
}
.property input {
	box-sizing: border-box;
	min-width: 0;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.properties .error,
.properties .kind {
	margin: 0;
	padding: 0 var(--office-space-2) var(--office-space-2);
}
.properties .error {
	color: var(--office-danger);
}
.properties .kind {
	color: var(--office-muted-foreground);
}
.panes {
	position: relative;
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-width: 0;
	min-height: 0;
}
office-ui-vba-code-pane {
	flex: 1 1 auto;
}
.notice {
	margin: auto;
	padding: var(--office-space-4);
	max-width: 28rem;
	color: var(--office-muted-foreground);
	text-align: center;
}
.notice p {
	margin: var(--office-space-2) 0 0;
}
.bottom {
	display: flex;
	flex: none;
	flex-direction: column;
	height: var(--_bottom, 9rem);
	max-height: 45%;
	min-height: 0;
}
.bottom.closed {
	height: auto;
	border-top: var(--office-border-width) solid var(--office-border);
}
/* The splitters: a thin line with a wider grip, focusable and draggable. */
.splitter {
	position: relative;
	flex: none;
	background: var(--office-border);
	touch-action: none;
}
.splitter.vertical {
	width: var(--office-border-width);
	cursor: col-resize;
}
.splitter.horizontal {
	height: var(--office-border-width);
	cursor: row-resize;
}
.splitter::before {
	content: '';
	position: absolute;
	inset: -3px;
}
.splitter:hover,
.splitter:focus-visible {
	background: var(--office-accent);
	outline: none;
	box-shadow: 0 0 0 2px var(--office-accent);
}
.collapse {
	margin-inline-start: var(--office-space-1);
}
.immediate:not([hidden]) {
	display: flex;
	flex-direction: column;
	overflow: hidden;
}
.immediate-input {
	display: flex;
	flex: none;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-1);
	padding: var(--office-space-0-5, 2px) var(--office-space-2);
	border-top: var(--office-border-width) solid var(--office-border);
	font:
		13px / 19px ui-monospace,
		'Cascadia Mono',
		Consolas,
		'Courier New',
		monospace;
}
.immediate-input .prompt {
	color: var(--office-muted-foreground);
}
.immediate-input input {
	flex: 1 1 12rem;
	min-width: 0;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
}
.immediate-input input:focus-visible {
	border-color: var(--office-control-border);
}
.immediate-input input[aria-disabled='true'] {
	cursor: not-allowed;
}
.immediate-input .reason {
	flex: 1 1 100%;
	color: var(--office-muted-foreground);
	font: var(--office-font-size-sm) / 1.3 var(--office-font);
}
.tab-row {
	display: flex;
	align-items: center;
	padding: 0 var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.tab-row .clear[hidden] {
	display: none;
}
.tabs {
	display: flex;
	flex: 1 1 auto;
	overflow-x: auto;
	white-space: nowrap;
}
.inspector p,
.debug-stack {
	margin: 0;
	padding: var(--office-space-1) var(--office-space-2);
}
.debug-stack,
.debug-stack label {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-2);
}
.debug-stack label {
	min-width: 0;
}
.debug-stack select {
	min-width: 0;
	max-width: 100%;
	color: var(--office-foreground);
	background: var(--office-background);
	font: inherit;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	padding: var(--office-space-1);
}
.inspector table {
	border-collapse: collapse;
	table-layout: fixed;
	width: 100%;
}
.inspector th,
.inspector td {
	text-align: start;
	padding: 0 var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	overflow-wrap: anywhere;
}
.inspector thead th {
	position: sticky;
	top: 0;
	padding-block: var(--office-space-1);
	background: var(--office-surface);
}
.inspector thead th:nth-child(2) {
	width: 50%;
}
.inspector tbody {
	font-family: ui-monospace, Consolas, monospace;
}
.inspector tbody th {
	font-weight: 400;
}
.inspector td {
	white-space: pre-wrap;
}
.watch-toggle {
	justify-content: center;
	margin-inline-end: var(--office-space-1);
	color: var(--office-accent-ink);
}
[role='tab'] {
	border-radius: 0;
	border-bottom: 2px solid transparent;
}
[role='tab'][aria-selected='true'] {
	border-bottom-color: var(--office-accent);
	font-weight: 600;
}
[role='tabpanel'] {
	flex: 1 1 auto;
	min-height: 0;
	overflow: auto;
}
[role='tabpanel'][hidden] {
	display: none;
}
.immediate-log {
	box-sizing: border-box;
	flex: 1 1 auto;
	min-height: 0;
	overflow: auto;
	margin: 0;
	padding: var(--office-space-1) var(--office-space-2);
	font:
		13px / 19px ui-monospace,
		'Cascadia Mono',
		Consolas,
		'Courier New',
		monospace;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.problems {
	margin: 0;
	padding: 0;
	list-style: none;
}
.problem {
	display: flex;
	width: 100%;
	justify-content: flex-start;
	gap: var(--office-space-2);
	border-radius: 0;
	text-align: start;
}
.problem .severity {
	flex: none;
	width: 6rem;
	font-weight: 600;
}
.problem.error .severity {
	color: var(--office-danger);
}
.problem .where {
	flex: none;
	color: var(--office-muted-foreground);
}
.immediate-log .echo {
	color: var(--office-muted-foreground);
}
.problems .more {
	padding: var(--office-space-1) var(--office-space-2);
	color: var(--office-muted-foreground);
}
.empty {
	margin: 0;
	padding: var(--office-space-2);
	color: var(--office-muted-foreground);
}
@container (max-width: 40rem) {
	.body {
		flex-direction: column;
	}
	.side {
		width: auto;
		max-width: none;
		max-height: 40%;
		border-bottom: var(--office-border-width) solid var(--office-border);
	}
	/* Stacked: the side has no width to drag. */
	.splitter.vertical {
		display: none;
	}
	.properties {
		display: none;
	}
	.bottom:not(.closed) {
		height: min(var(--_bottom, 7rem), 7rem);
	}
}
@media (max-width: 40rem) {
	:host([modal]) {
		padding: 0;
	}
	:host([modal]) .window {
		border-radius: 0;
	}
}
@media (pointer: coarse) {
	button,
	.property input,
	.immediate-input input {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.window,
	.title,
	.toolbar,
	.side,
	.bottom,
	.tab-row,
	h3,
	.immediate-input {
		border-color: CanvasText;
	}
	.splitter {
		background: CanvasText;
	}
	.splitter:hover,
	.splitter:focus-visible {
		forced-color-adjust: none;
		background: Highlight;
		box-shadow: 0 0 0 2px Highlight;
	}
	button[aria-pressed='true'],
	[role='tab'][aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		border-bottom-color: HighlightText;
	}
	button:disabled,
	button:disabled .glyph {
		color: GrayText;
	}
	.tool-run,
	.tool-reset {
		color: ButtonText;
	}
	.banner {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
}
`,v={sourceChange:"office-vba-source-change",insert:"office-vba-module-insert",remove:"office-vba-module-remove",rename:"office-vba-module-rename",run:"office-vba-run",stepInto:"office-vba-step-into",pause:"office-vba-pause",reset:"office-vba-reset",immediate:"office-vba-immediate",close:"office-vba-editor-close"},ro=class extends j{static styles=S(io);static properties={project:{attribute:!1},active:{type:String},highlighter:{attribute:!1},running:U,modal:U,immediateDisabledReason:{type:String,attribute:"immediate-disabled-reason"},note:{type:String},locale:{type:String},strings:{attribute:!1},explorerOpen:{state:!0},tab:{state:!0},selected:{state:!0},nameDraft:{state:!0},nameError:{state:!0},sideWidth:{state:!0},bottomHeight:{state:!0},bottomOpen:{state:!0}};opened=[];returnFocus=null;immediateLog=new ku(()=>this.renderRoot);history="";constructor(){super(),this.project=null,this.active="",this.highlighter=null,this.running=!1,this.modal=!1,this.immediateDisabledReason="",this.note="",this.locale="",this.strings=null,this.explorerOpen=!0,this.tab="immediate",this.selected="",this.nameDraft=null,this.nameError="",this.sideWidth=ct.initial,this.bottomHeight=dt.initial,this.bottomOpen=!0,this.addEventListener("keydown",e=>this.onKey(e))}get t(){return V(A(this.locale,this.strings))}get modules(){return this.project&&!this.project.locked?this.project.modules:[]}module(e){return this.modules.find(t=>t.id===e)??null}get editable(){return!!this.project&&!this.project.locked&&!this.project.readOnly}get codePane(){return this.renderRoot.querySelector(`office-ui-vba-code-pane[data-module="${CSS.escape(this.active)}"]`)}get immediateLines(){return this.immediateLog.lines}appendImmediate(e){this.immediateLog.append(e)}clearImmediate(){this.immediateLog.clear()}openModule(e,t,u){this.module(e)&&(this.active=e,this.selected=e,t!==void 0?this.codePane?.reveal(t,u):this.codePane?.focusCode())}willUpdate(e){let t=new Set(this.modules.map(u=>u.id));if(this.active&&this.project&&!t.has(this.active)&&(this.active=""),!this.active&&e.has("project")&&(this.active=this.modules.find(u=>u.kind!=="document")?.id??this.modules[0]?.id??""),this.opened=this.opened.filter(u=>t.has(u)),this.active&&!this.opened.includes(this.active)&&(this.opened=[...this.opened,this.active]),(!this.selected||!t.has(this.selected))&&(this.selected=this.active),e.has("selected")&&(this.nameDraft=null,this.nameError=""),e.has("modal")&&this.modal){let u=T(this.ownerDocument);this.returnFocus=u instanceof HTMLElement&&!this.contains(u)?u:null}}updated(e){let t=[...this.renderRoot.querySelectorAll(".toolbar .tool")];nt(t,t.find(o=>o.tabIndex===0)),this.immediateLog.sync();let u=this.codePane;this.history=`${!!u?.canUndo}${!!u?.canRedo}`,e.has("modal")&&this.modal?this.codePane?.focusCode():e.has("modal")&&e.get("modal")&&this.restoreFocus()}disconnectedCallback(){super.disconnectedCallback(),this.modal&&this.restoreFocus()}restoreFocus(){let e=this.returnFocus;this.returnFocus=null,e?.isConnected&&e.focus()}run(){if(!this.active||this.running||this.project?.locked)return;let e=this.codePane?.currentProcedure?.name??null;this.fire(v.run,{module:this.active,procedure:e})}async confirmRemove(){let e=this.module(this.selected);!e||e.readOnly||!this.editable||e.kind==="document"||await Y({title:this.t("removeTitle"),message:this.t("removeMessage",{module:e.name}),confirmLabel:this.t("removeConfirm"),cancelLabel:this.t("cancel"),tone:"danger",host:this})&&this.editable&&this.module(e.id)===e&&this.fire(v.remove,{module:e.id})}commitName(){let e=this.module(this.selected),t=(this.nameDraft??"").trim();if(!e||!this.editable||e.readOnly||e.kind==="document"||this.nameDraft===null||t===e.name)return;let u=this.modules.some(i=>i.id!==e.id&&i.name.toLowerCase()===t.toLowerCase()),o=this.project?.name??"";o&&t.toLowerCase()===o.toLowerCase()?this.nameError=this.t("duplicateModuleName",{name:t}):qu(t,o)?u?this.nameError=this.t("duplicateModuleName",{name:t}):(this.nameError="",this.nameDraft=null,this.fire(v.rename,{module:e.id,name:t})):this.nameError=this.t("invalidModuleName")}onKey(e){let t=this.renderRoot,u=t.querySelector(".window");if(!Zu(e,u)&&!this.debugShortcut(e))if(e.key==="F5"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey)e.preventDefault(),e.stopPropagation(),this.run();else if(e.key==="F6"){e.preventDefault();let o=Ku(t,this.codePane),i=Qu(o,T(this.ownerDocument)),r=e.shiftKey?-1:1;Gu(o[(i+r+o.length)%o.length])}else{if(Yu(t,e))return;this.modal&&e.key==="Escape"&&!e.defaultPrevented?(e.preventDefault(),this.fire(v.close,{})):this.modal&&u&&Xu(e,u)}}debugShortcut(e){return!1}onCodeChange(e){e.stopPropagation();let t=e.target,u=e.detail;this.fire(v.sourceChange,{module:t.dataset.module??"",...u.history&&{history:u.history},get source(){return u.source}}),`${t.canUndo}${t.canRedo}`!==this.history&&this.requestUpdate()}selectTab(e){this.tab=e,this.bottomOpen=!0}},so=`:host {
	display: block;
	min-height: 0;
	overflow: auto;
	background: var(--office-background);
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
[role='tree'] {
	position: relative;
	padding: var(--office-space-1) 0;
}
/* The Tab stop when it is scrolled out of the drawn rows: drawn in its place, out of the flow. */
.away {
	position: absolute;
	inset-inline: 0;
}
.item {
	outline: none;
}
.row {
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	min-height: var(--office-control-height);
	padding-inline-end: var(--office-space-2);
	white-space: nowrap;
	cursor: default;
	user-select: none;
}
.row:hover {
	background: var(--office-surface);
}
.item[aria-selected='true'] {
	background: var(--office-selected);
	box-shadow: inset 3px 0 0 var(--office-accent);
}
.item:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.twisty {
	display: inline-block;
	width: 1em;
	flex: none;
	color: var(--office-muted-foreground);
	text-align: center;
}
.glyph {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.locked {
	margin-inline-start: var(--office-space-2);
	color: var(--office-muted-foreground);
	font-style: italic;
}
@media (pointer: coarse) {
	.row {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.item[aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		box-shadow: none;
	}
	.item:focus-visible {
		outline-color: CanvasText;
	}
}
`,q="project";function ao(e,t){if(!e)return[];let u=[{id:q,parent:null,expandable:!e.locked}];if(e.locked||t.has(q))return u;let o=new Map;for(let i of e.modules){let r=o.get(i.kind);r?r.push(i):o.set(i.kind,[i])}for(let i of e.groups){let r=o.get(i.kind);if(!r?.length)continue;let s=`group-${i.kind}`;if(u.push({id:s,parent:q,expandable:!0}),!t.has(s))for(let a of r)u.push({id:`module-${a.id}`,parent:s,expandable:!1,module:a})}return u}function no(e){let t=new Map;for(let o of e)t.set(o.parent,(t.get(o.parent)??0)+1);let u=new Map;return e.map(o=>{let i=(u.get(o.parent)??0)+1;u.set(o.parent,i);let r=o.parent===null?1:o.module?3:2;return{row:o,level:r,size:t.get(o.parent)??1,position:i}})}var lo=300,qe=30;function Ue(e,t,u,o){if(o<=lo)return{from:0,to:o};let i=u>0?u:24,r=Math.floor(Math.max(0,e)/i),s=Math.ceil((t>0?t:600)/i);return{from:Math.max(0,r-qe),to:Math.min(o,r+s+qe)}}var He={select:"office-vba-module-select",open:"office-vba-module-open"},co=24,ho=class extends j{static styles=S(so);static properties={project:{attribute:!1},selected:{type:String},locale:{type:String},strings:{attribute:!1},collapsed:{state:!0},focusId:{state:!0}};rowHeight=co;drawn={from:0,to:0};constructor(){super(),this.project=null,this.selected="",this.locale="",this.strings=null,this.collapsed=new Set,this.focusId="",this.addEventListener("scroll",()=>this.onScroll())}rows(){return ao(this.project,this.collapsed)}toggle(e,t){let u=new Set(this.collapsed);t?u.delete(e):u.add(e),this.collapsed=u}moveTo(e,t){if(!e)return;let u=t.indexOf(e)*this.rowHeight;u<this.scrollTop?this.scrollTop=u:u+this.rowHeight>this.scrollTop+this.clientHeight&&(this.scrollTop=u+this.rowHeight-this.clientHeight),this.focusId=e.id,this.requestUpdate(),this.rowElement(e.id)?.focus(),e.module&&e.module.id!==this.selected&&(this.selected=e.module.id,this.fire(He.select,{module:e.module.id}))}rowElement(e){return[...this.renderRoot.querySelectorAll("[data-row]")].find(t=>t.dataset.row===e)}activate(e,t){e.module?this.fire(He.open,{module:e.module.id}):e.expandable&&this.toggle(e.id,!t)}onKey(e){let t=this.rows(),u=this.current(t),o=Math.max(0,t.findIndex(n=>n.id===u)),i=t[o];if(!i)return;let r=i.expandable&&!this.collapsed.has(i.id),s=Math.max(1,Math.floor(this.clientHeight/this.rowHeight)-1),a={ArrowDown:t[o+1],ArrowUp:t[o-1],PageDown:t[Math.min(t.length-1,o+s)],PageUp:t[Math.max(0,o-s)],Home:t[0],End:t.at(-1)};if(Object.hasOwn(a,e.key))this.moveTo(a[e.key],t);else if(e.key==="ArrowRight")i.expandable&&!r?this.toggle(i.id,!0):r&&this.moveTo(t[o+1],t);else if(e.key==="ArrowLeft")r?this.toggle(i.id,!1):this.moveTo(t.find(n=>n.id===i.parent),t);else if(e.key==="Enter")this.activate(i,r);else return;e.preventDefault()}onScroll(){let e=this.rows().length,t=Ue(this.scrollTop,this.clientHeight,this.rowHeight,e);(t.from<this.drawn.from||t.to>this.drawn.to)&&this.requestUpdate()}current(e){if(e.some(u=>u.id===this.focusId))return this.focusId;let t=`module-${this.selected}`;return e.some(u=>u.id===t)?t:q}label(e){let t=this.project;if(e.module)return{text:e.module.name,icon:Au(e.module.kind)};if(e.id===q)return{text:t.document?`${t.name} (${t.document})`:t.name,icon:P("project")};let u=e.id.slice(6);return{text:t.groups.find(o=>o.kind===u)?.label??u,icon:P("folder")}}updated(e){if(e.has("selected")&&this.selected){let u=this.rows().findIndex(i=>i.module?.id===this.selected),o=u*this.rowHeight;u>=0&&(o<this.scrollTop||o+this.rowHeight>this.scrollTop+this.clientHeight)&&(this.scrollTop=Math.max(0,o-Math.floor(this.clientHeight/3)))}let t=this.renderRoot.querySelector('[role="treeitem"]')?.getBoundingClientRect().height??0;t>0&&Math.abs(t-this.rowHeight)>.5&&(this.rowHeight=t,this.requestUpdate())}render(){let e=V(A(this.locale,this.strings)),t=this.rows(),u=this.current(t),o=no(t),i=t.findIndex(l=>l.id===u),{from:r,to:s}=Ue(this.scrollTop,this.clientHeight,this.rowHeight,t.length);this.drawn={from:r,to:s};let a=r*this.rowHeight,n=(t.length-s)*this.rowHeight,c=o.slice(r,s),h=i>=0&&(i<r||i>=s)?o[i]:null;return h&&c.push(h),d`<div
			role="tree"
			aria-label=${e("projectTree")}
			style=${`padding-block: calc(${a}px + var(--office-space-1)) calc(${n}px + var(--office-space-1))`}
			@keydown=${this.onKey}
			>${c.map(({row:l,level:m,size:p,position:C})=>{let E=l.expandable&&!this.collapsed.has(l.id),{text:w,icon:b}=this.label(l);return d`<div
					role="treeitem"
					data-row=${l.id}
					aria-level=${m}
					aria-setsize=${p}
					aria-posinset=${C}
					aria-expanded=${l.expandable?String(E):f}
					aria-selected=${l.module?String(l.module.id===this.selected):f}
					tabindex=${l.id===u?"0":"-1"}
					class=${l===h?.row?"item row away":"item row"}
					style=${`padding-inline-start: calc(${m-1} * 1.25rem + 0.25rem)${l===h?.row?`; top: calc(${i*this.rowHeight}px + var(--office-space-1))`:""}`}
					@focus=${()=>this.focusId=l.id}
					@click=${()=>this.moveTo(l,t)}
					@dblclick=${()=>this.activate(l,E)}
					><span
						class="twisty"
						aria-hidden="true"
						@click=${B=>{l.expandable&&(B.stopPropagation(),this.toggle(l.id,!E),this.moveTo(l,this.rows()))}}
						>${l.expandable?E?"\u25BE":"\u25B8":""}</span
					>${b}<span class="label">${w}</span>${l.id===q&&this.project?.locked?d`<span class="locked">${e("lockedTitle")}</span>`:f}</div
				>`})}</div
		>`}},ht=k("office-ui-vba-project-tree",()=>ho),po=class extends ro{debug=new vu(e=>{if(e){this.selectTab(this.tab==="watches"?"watches":"locals");let t=this.modules.find(u=>u.name.toLowerCase()===e.module.toLowerCase())?.id;t&&(this.openModule(t),this.updateComplete.then(async()=>{let u=this.codePane;await u?.updateComplete,this.isConnected&&this.active===t&&this.debug.current===e&&u?.reveal(e.line,e.column)}))}this.requestUpdate()});get debuggerEnabled(){return!!this.project?.canDebug&&!this.project.locked}willUpdate(e){if(super.willUpdate(e),!!e.has("project")){if(!this.debuggerEnabled){this.debug.reset(),(this.tab==="locals"||this.tab==="watches")&&(this.tab="immediate");return}if(this.debug.breakpoints.length)for(let t of e.get("project")?.modules??[]){let u=this.module(t.id);(t.name!==u?.name||t.source!==u.source)&&this.debug.clearBreakpoints(t.name)}}}disconnectedCallback(){this.debug.end(),super.disconnectedCallback()}run(){this.debug.snapshot?this.debug.resume("continue"):super.run()}debugAction(e){if(this.debuggerEnabled)if(e==="pause")this.debug.running&&!this.debug.snapshot&&this.fire(v.pause,{});else if(e==="toggle"||e==="clear"){if(this.running)return;let t=this.module(this.active);e==="clear"?this.debug.clearBreakpoints():t&&this.codePane&&this.debug.toggle(t.name,this.codePane.caret.line)}else this.debug.snapshot?this.debug.resume(e):e==="stepInto"&&!this.running&&this.active&&this.fire(v.stepInto,{module:this.active,procedure:this.codePane?.currentProcedure?.name??null})}debugShortcut(e){let t=Du(e);return!t||!this.debuggerEnabled?!1:(e.preventDefault(),e.stopPropagation(),e.repeat||this.debugAction(t),!0)}render(){let e=this.t,t=this.project,u=!!t?.locked,o=this.editable&&!this.running,i=this.debuggerEnabled?this.debug:null,r=this.module(this.selected),s=this.codePane,a=this.modules.flatMap(l=>(l.diagnostics??[]).map(m=>({...m,module:l}))),n=ju({editable:o,running:this.running,canUndo:!!s?.canUndo,canRedo:!!s?.canRedo,hasCode:!!this.module(this.active),module:r,explorerOpen:this.explorerOpen,debug:i},e,{insert:l=>this.fire(v.insert,{kind:l}),remove:()=>{this.confirmRemove()},undo:()=>{s?.undo(),this.requestUpdate()},redo:()=>{s?.redo(),this.requestUpdate()},find:l=>s?.openFind(l),run:()=>this.run(),debugAction:l=>this.debugAction(l),reset:()=>this.fire(v.reset,{}),toggleExplorer:()=>this.explorerOpen=!this.explorerOpen}),c=Ru({project:t,selected:this.selected,module:r,open:this.explorerOpen,locale:this.locale,strings:this.strings,draft:this.nameDraft,error:this.nameError,editable:o},e,{select:l=>this.selected=l,open:l=>this.openModule(l),input:l=>{this.nameDraft=l,this.nameError=""},commit:()=>this.commitName(),revert:()=>{this.nameDraft=null,this.nameError=""}}),h=zu({tab:this.tab,debug:i,open:this.bottomOpen,problems:a,immediateReason:this.immediateDisabledReason},e,{select:l=>this.selectTab(l),toggle:()=>this.bottomOpen=!this.bottomOpen,clear:()=>this.clearImmediate(),open:l=>this.openModule(l.module.id,l.line,l.column),immediateKey:l=>this.immediateLog.onKey(l,m=>this.fire(v.immediate,{text:m}))});return oo({t:e,modal:this.modal,title:t?e("editorTitleProject",{project:t.name}):e("editorTitle"),toolbar:n,banner:t?.readOnly&&!u?t.readOnlyReason??e("readOnly"):this.note,side:c,explorerOpen:this.explorerOpen,sideWidth:this.sideWidth,bottomHeight:this.bottomHeight,bottomOpen:this.bottomOpen,panes:uo({t:e,locked:u,debug:i,running:this.running,active:this.active,modules:this.opened.map(l=>this.module(l)).filter(l=>!!l),editable:o,locale:this.locale,strings:this.strings,highlighter:this.highlighter}),bottom:h,close:()=>this.fire(v.close,{}),resizeSide:l=>this.sideWidth=l,resizeBottom:l=>this.bottomHeight=l,codeChange:l=>this.onCodeChange(l)})}},fo=k("office-ui-vba-editor",()=>po,[ht,ut]),mo=class extends z{static resultEvent="office-vba-inputbox-result";static properties={...z.properties,locale:{type:String},strings:{attribute:!1}};constructor(){super(),this.kind="prompt",this.locale="",this.strings=null}get confirmFirst(){return!0}willUpdate(e){super.willUpdate(e);let t=A(this.locale,this.strings);this.confirmLabel=t.ok,this.cancelLabel=t.cancel,this.heading||(this.heading=t.defaultTitle)}},pt=k("office-ui-vba-inputbox",()=>mo);function N(e,t,u,o,i=""){let r=u.reason?`${t}-reason`:void 0;return d`<button
			type="button"
			class=${i||f}
			data-command=${t}
			?disabled=${!u.enabled&&!r}
			aria-disabled=${!u.enabled&&r?"true":f}
			aria-describedby=${r??f}
			title=${u.reason??f}
			@click=${o}
			>${e}</button
		>${r?d`<span id=${r} class="sr-only">${u.reason}</span>`:f}`}function Co(e,t,u,o){let i=(r,s)=>()=>{s.enabled&&o(r)};return d`<div class="commands"
		>${N(u("run"),"run",e.run,i("run",e.run))}${N(u("stepInto"),"step-into",e.stepInto,i("stepInto",e.stepInto))}${N(u("edit"),"edit",e.edit,i("edit",e.edit))}${N(u("create"),"create",e.create,i("create",e.create))}${N(u("delete"),"delete",e.delete,i("delete",e.delete))}${t?N(u("options"),"options",e.options,i("options",e.options)):f}${N(u("cancel"),"cancel",{enabled:!0},()=>o("cancel"),"cancel")}</div
	>`}function bo(e,t,u,o,i,r){return e.length?d`${e.map((s,a)=>d`<div
				id=${`macro-${a}`}
				role="option"
				class="option"
				aria-selected=${s===u||!u&&a===o?"true":"false"}
				?data-active=${a===o}
				@click=${()=>r.pick(s,a)}
				@dblclick=${()=>{r.pick(s,a),r.run()}}
				>${J(s,t)}</div
			>`)}`:d`<p class="empty">${i("noMacros")}</p>`}function go(e,t){return e&&e!==e.toLocaleLowerCase()?t("shortcutCtrlShift"):t("shortcutCtrl")}function Eo(e,t,u){return d`<office-ui-dialog
		?open=${e!==null}
		class="options-dialog"
		heading=${t("optionsTitle")}
		close-label=${t("close")}
		@office-dialog-close=${o=>{o.target===o.currentTarget&&(o.preventDefault(),u.cancel())}}
		>${e?Bo(e,t,u):f}</office-ui-dialog
	>`}function Bo(e,t,u){let o=()=>{if(!Uu(e.shortcut))return u.change({...e,error:t("invalidShortcut")});u.save(e)};return d`<div class="options"
			><p class="options-macro">${t("optionsMacro",{name:e.macro.name})}</p>${u.hasShortcuts===!1?f:d`<label for="shortcut">${t("shortcutKey")}</label
							><div class="shortcut"
								><span id="shortcut-prefix">${go(e.shortcut,t)}</span
								><input
									id="shortcut"
									type="text"
									maxlength="1"
									autocomplete="off"
									spellcheck="false"
									aria-describedby=${e.error?"shortcut-prefix shortcut-hint shortcut-error":"shortcut-prefix shortcut-hint"}
									aria-invalid=${e.error?"true":"false"}
									.value=${x(e.shortcut)}
									@input=${i=>u.change({...e,shortcut:i.target.value,error:""})}
									@keydown=${i=>{i.key==="Enter"&&!i.isComposing&&(i.preventDefault(),o())}} /></div
							><p id="shortcut-hint" class="hint">${t("shortcutHint")}</p>${e.error?d`<p id="shortcut-error" class="error" role="alert">${e.error}</p>`:f}`}<label for="options-description">${t("description")}</label
			><input
				id="options-description"
				type="text"
				@keydown=${i=>{i.key==="Enter"&&!i.isComposing&&(i.preventDefault(),o())}}
				.value=${x(e.description)}
				@input=${i=>u.change({...e,description:i.target.value})} /></div
		><button slot="footer" type="button" class="primary" data-command="options-ok" @click=${o}
			>${t("ok")}</button
		><button
			slot="footer"
			type="button"
			data-command="options-cancel"
			@click=${()=>u.cancel()}
			>${t("cancel")}</button
		>`}var vo=`:host {
	display: contents;
}
office-ui-dialog {
	/* A dark page leaves the shared scrim too faint: darken it there. */
	--office-overlay: light-dark(rgb(0 0 0 / 40%), rgb(0 0 0 / 65%));
}
office-ui-dialog::part(box) {
	width: min(34rem, calc(100vw - 2 * var(--office-space-4)));
	border-color: light-dark(
		var(--office-border),
		color-mix(in srgb, var(--office-foreground) 35%, var(--office-background))
	);
	box-shadow: var(--office-shadow-lg);
}
office-ui-dialog.options-dialog::part(box) {
	width: min(24rem, calc(100vw - 2 * var(--office-space-4)));
}
.layout {
	display: flex;
	gap: var(--office-space-4);
	align-items: stretch;
}
.main {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	gap: var(--office-space-1);
	min-width: 0;
}
.main label {
	margin-top: var(--office-space-2);
}
.main label:first-child {
	margin-top: 0;
}
input,
select {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
input:focus-visible,
select:focus-visible,
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.list {
	box-sizing: border-box;
	height: 11rem;
	overflow: auto;
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
}
.option {
	padding: var(--office-space-1) var(--office-space-2);
	cursor: default;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.option:hover {
	background: var(--office-surface);
}
.option[aria-selected='true'] {
	background: var(--office-selected);
	box-shadow: inset 3px 0 0 var(--office-accent);
}
.option[data-active] {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.empty {
	margin: 0;
	padding: var(--office-space-2);
	color: var(--office-muted-foreground);
}
.description {
	margin-top: var(--office-space-2);
}
.description p {
	min-height: 2.8em;
	margin: var(--office-space-1) 0 0;
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.notice {
	margin: var(--office-space-2) 0 0;
	padding: var(--office-space-1-5) var(--office-space-2);
	border-radius: var(--office-radius-md);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.commands {
	display: flex;
	flex: none;
	flex-direction: column;
	gap: var(--office-space-2);
	width: 8rem;
}
button {
	box-sizing: border-box;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1) var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: 500 var(--office-font-size) / 1.2 var(--office-font);
	cursor: pointer;
	touch-action: manipulation;
}
button:hover:not(:disabled, [aria-disabled='true']) {
	background: var(--office-selected);
}
/* Unavailable commands stay readable (a reason is announced for most): softer, not faint. */
button:disabled,
button[aria-disabled='true'] {
	border-style: dashed;
	background: transparent;
	color: color-mix(in srgb, var(--office-foreground) 72%, var(--office-background));
	cursor: not-allowed;
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
.commands .cancel {
	margin-top: auto;
}
.options {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
}
.options-macro {
	margin: 0 0 var(--office-space-2);
	overflow-wrap: anywhere;
}
.shortcut {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
}
.shortcut input {
	width: 3rem;
	text-align: center;
}
.hint {
	margin: 0 0 var(--office-space-2);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
}
.error {
	margin: 0 0 var(--office-space-2);
	color: var(--office-danger);
}
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
@media (max-width: 30rem) {
	.layout {
		flex-direction: column;
	}
	.commands {
		flex-direction: row;
		flex-wrap: wrap;
		width: auto;
	}
	.commands button {
		flex: 1 1 6rem;
	}
	.commands .cancel {
		margin-top: 0;
	}
}
@media (pointer: coarse) {
	button,
	input,
	select {
		min-height: var(--office-target-size-touch);
	}
	input,
	select {
		font-size: var(--office-font-size-touch);
	}
	.option {
		padding-block: var(--office-space-2);
	}
}
@media (forced-colors: active) {
	.option[aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		box-shadow: none;
	}
	.option[data-active] {
		outline-color: CanvasText;
	}
	button:disabled,
	button[aria-disabled='true'] {
		color: GrayText;
		border-color: GrayText;
	}
	button.primary {
		border-color: ButtonText;
		background: ButtonFace;
		color: ButtonText;
	}
	.notice,
	.description p {
		border: 1px solid CanvasText;
		background: Canvas;
		color: CanvasText;
	}
}
`,y={run:"office-vba-macro-run",stepInto:"office-vba-macro-step-into",edit:"office-vba-macro-edit",create:"office-vba-macro-create",delete:"office-vba-macro-delete",optionsChange:"office-vba-macro-options-change",scopeChange:"office-vba-macro-scope-change",close:"office-vba-macros-close"},Do={macros:[],scopes:[],canRun:!1,canEdit:!1},xo=class extends j{static styles=S(vo);static properties={open:U,model:{attribute:!1},locale:{type:String},strings:{attribute:!1},typed:{state:!0},query:{state:!0},active:{state:!0},picked:{state:!0},draft:{state:!0}};soft=!1;constructor(){super(),this.open=!1,this.model=Do,this.locale="",this.strings=null,this.typed="",this.query="",this.active=-1,this.picked=null,this.draft=null}get t(){return V(A(this.locale,this.strings))}get scope(){return this.model.scope??this.model.scopes[0]?.id??""}get sorted(){return Hu(this.model.macros)}get named(){return he(this.model.macros,this.typed,this.picked)}detail(e){return{macro:e,name:this.typed.trim(),scope:this.scope}}willUpdate(e){if(e.has("open")&&this.open||e.has("model")&&!this.typed){let t=this.model.selected??this.sorted[0]?.name??"";this.picked=he(this.model.macros,t),this.typed=this.picked?J(this.picked,this.model.macros):t,this.query="",this.active=-1,this.draft=null}e.has("model")&&this.picked&&!this.model.macros.includes(this.picked)&&(this.picked=null)}updated(e){let t=e.has("draft")&&this.draft&&!e.get("draft")?this.model.hasShortcuts===!1?"#options-description":"#shortcut":e.has("open")&&this.open?"#name":"";t&&this.renderRoot.querySelector(t)?.focus(),(e.has("active")||e.has("open"))&&this.renderRoot.querySelector(this.active>=0?`#macro-${this.active}`:'.option[aria-selected="true"]')?.scrollIntoView?.({block:"nearest"})}focusName(){this.renderRoot.querySelector("#name")?.focus()}close(){this.open=!1,this.draft=null,this.fire(y.close,this.detail(null))}async command(e){let t=this.named;if(e==="cancel")return this.close();if(e==="options"){t&&(this.draft={macro:t,shortcut:t.shortcut??"",description:t.description??"",error:""});return}if(e==="delete"){if(!t)return;await Y({title:this.t("deleteTitle"),message:this.t("deleteMessage",{name:J(t,this.model.macros)}),confirmLabel:this.t("yes"),cancelLabel:this.t("no"),tone:"danger",host:this.renderRoot.querySelector("office-ui-dialog")})&&this.fire(y.delete,this.detail(t));return}this.fire(y[e],this.detail(e==="create"?null:t)),this.open=!1}pick(e,t){this.picked=e,this.typed=J(e,this.model.macros),this.active=t,this.soft=!1}onInput(e,t){this.typed=e,this.query=e,this.picked=null,this.active=e.trim()&&t(e).length?0:-1,this.soft=this.active===0}onNameKey(e,t){if(e.key==="ArrowDown"||e.key==="ArrowUp"){if(e.preventDefault(),!t.length)return;let u=e.key==="ArrowDown"?this.soft?0:1:-1,o=Math.min(t.length-1,Math.max(0,this.active+u));this.pick(t[o],o)}else e.key==="Enter"&&!e.isComposing&&(e.preventDefault(),ze(this.model,this.typed,this.t,this.picked).run.enabled&&this.command("run"))}saveOptions(e){if(e.shortcut&&e.shortcut!==e.macro.shortcut&&this.model.macros.some(t=>t.shortcut===e.shortcut)){this.draft={...e,error:this.t("shortcutInUse")};return}this.draft=null,this.fire(y.optionsChange,{...this.detail(e.macro),shortcut:e.shortcut,description:e.description})}render(){let e=this.t,t=this.model,u=this.sorted,o=Ve(u,this.query),i=this.named,r=ze(t,this.typed,e,this.picked),s=this.active>=0&&this.active<o.length?`macro-${this.active}`:"",a=t.canRun?"":t.disabledReason??e("macrosDisabled");return d`<office-ui-dialog
				?open=${this.open}
				heading=${e("macrosTitle")}
				close-label=${e("close")}
				@office-dialog-close=${n=>{n.target===n.currentTarget&&(n.preventDefault(),this.close())}}
				><div class="layout"
					><div class="main"
						><label for="name">${e("macroName")}</label
						><input
							id="name"
							type="text"
							role="combobox"
							autocomplete="off"
							spellcheck="false"
							aria-autocomplete="list"
							aria-expanded="true"
							aria-controls="list"
							aria-activedescendant=${s||f}
							.value=${x(this.typed)}
							@input=${n=>this.onInput(n.target.value,c=>Ve(u,c))}
							@keydown=${n=>this.onNameKey(n,o)}
						/><div id="list" class="list" role="listbox" aria-label=${e("macroList")}
							>${bo(o,t.macros,i,this.active,e,{pick:(n,c)=>this.pick(n,c),run:()=>t.canRun&&void this.command("run")})}</div
						><label for="scope">${e("macrosIn")}</label
						><select
							id="scope"
							.value=${x(this.scope)}
							@change=${n=>this.fire(y.scopeChange,{...this.detail(null),scope:n.target.value})}
							>${t.scopes.map(n=>d`<option value=${n.id} ?selected=${n.id===this.scope}
										>${n.label}</option
									>`)}</select
						><div class="description" role="group" aria-labelledby="description-label"
							><span id="description-label">${e("description")}</span
							><p>${i?.description||(i?e("noDescription"):"")}</p></div
						><slot name="macro-trust"
							>${a?d`<p class="notice" role="note">${a}</p>`:f}</slot
						></div
					>${Co(r,t.hasOptions!==!1,e,n=>{this.command(n)})}</div
				></office-ui-dialog
			>${Eo(this.draft,e,{hasShortcuts:t.hasShortcuts!==!1,change:n=>this.draft=n,save:n=>this.saveOptions(n),cancel:()=>this.draft=null})}`}},Ao=k("office-ui-vba-macros-dialog",()=>xo,[ie]),Fo=`/* VBA MsgBox on top of the message dialog's sheet: icon beside the prompt, buttons in a row. */
.message-row {
	display: flex;
	align-items: flex-start;
	gap: var(--office-space-3);
}
.message-row.end {
	justify-content: flex-end;
	text-align: end;
}
.message-row .message {
	flex: 1 1 auto;
	min-width: 0;
	max-height: 50vh;
}
.msgbox-icon {
	flex: none;
	width: 32px;
	height: 32px;
}
.msgbox-icon .disc {
	stroke: none;
}
.msgbox-icon .mark {
	fill: none;
	stroke-width: 3;
	stroke-linecap: round;
	stroke-linejoin: round;
}
.icon-critical .disc {
	fill: var(--office-danger);
}
.icon-critical .mark {
	stroke: var(--office-danger-foreground);
}
.icon-question .disc,
.icon-information .disc {
	fill: var(--office-accent);
}
.icon-question .mark,
.icon-information .mark {
	stroke: var(--office-accent-foreground);
}
.icon-question .dot,
.icon-information .dot {
	fill: var(--office-accent-foreground);
}
.icon-exclamation .disc {
	fill: var(--office-warning);
}
.icon-exclamation .mark {
	stroke: var(--office-foreground);
}
.icon-exclamation .dot {
	fill: var(--office-foreground);
}
.actions {
	justify-content: flex-end;
}
/* The default button is outlined, as the Windows message box draws it, not filled. */
button.default {
	border-color: var(--office-accent);
	box-shadow: inset 0 0 0 1px var(--office-accent);
}
@media (forced-colors: active) {
	button.default {
		border-color: Highlight;
		box-shadow: inset 0 0 0 1px Highlight;
	}
	.msgbox-icon .disc {
		fill: Canvas;
		stroke: CanvasText;
		stroke-width: 1.5;
	}
	.msgbox-icon .mark {
		stroke: CanvasText;
	}
	.msgbox-icon .dot {
		fill: CanvasText;
	}
}
`,le={vbMsgBoxHelpButton:16384,vbMsgBoxRight:524288,vbMsgBoxRtlReading:1048576},yo={vbOK:1,vbCancel:2,vbAbort:3,vbRetry:4,vbIgnore:5,vbYes:6,vbNo:7},{vbOK:ft,vbCancel:pe,vbAbort:wo,vbRetry:ko,vbIgnore:Mo,vbYes:$o,vbNo:So}=yo,_e={label:"ok",result:ft},ce={label:"cancel",result:pe},Ke={label:"yes",result:$o},Ge={label:"no",result:So},Ye={label:"retry",result:ko},Qe=[[_e],[_e,ce],[{label:"abort",result:wo},Ye,{label:"ignore",result:Mo}],[Ke,Ge,ce],[Ke,Ge],[Ye,ce]],To=[null,"critical","question","exclamation","information"];function Oo(e=0){let t=Number.isFinite(e)?Math.trunc(e)>>>0:0,u=Qe[t&15]??Qe[0],o=To[t>>4&15]??null,i=t>>8&15,r=i<u.length?i:0,s=u.find(a=>a.result===pe)?pe:u.length===1?ft:null;return{buttons:u,icon:o,defaultIndex:r,escapeResult:s,alignEnd:(t&le.vbMsgBoxRight)!==0,rtl:(t&le.vbMsgBoxRtlReading)!==0,helpRequested:(t&le.vbMsgBoxHelpButton)!==0}}var jo={critical:"iconCritical",question:"iconQuestion",exclamation:"iconExclamation",information:"iconInformation"},Io=class extends z{static resultEvent="office-vba-msgbox-result";static styles=[...z.styles,...S(Fo).slice(1)];static properties={...z.properties,buttons:{type:Number},locale:{type:String},strings:{attribute:!1}};answer=0;constructor(){super(),this.kind="alert",this.buttons=0,this.locale="",this.strings=null}get layout(){return Oo(this.buttons)}choose(e){this.layout.buttons.some(t=>t.result===e)&&(this.answer=e,this.finish(!0))}resultDetail(e){return{confirmed:e,value:String(this.answer),button:this.answer}}dismiss(e){let t=this.layout.escapeResult;e==="escape"&&t!==null&&this.choose(t)}accept(){let{buttons:e,defaultIndex:t}=this.layout,u=e[t];u&&this.choose(u.result)}initialFocus(){return this.renderRoot.querySelector("button[data-default]")}renderContent(e,t){let u=V(A(this.locale,this.strings)),o=this.layout,i=this.heading||u("defaultTitle");return d`<h2 id=${e}>${i}</h2>
			<div
				id=${t}
				class=${o.alignEnd?"message-row end":"message-row"}
				dir=${o.rtl?"rtl":"auto"}
				>${o.icon?yu(o.icon,u(jo[o.icon])):""}<p class="message"
					>${this.message}</p
				></div
			>
			<div class="actions" dir=${o.rtl?"rtl":"ltr"}
				>${o.buttons.map((r,s)=>d`<button
							type="button"
							class=${s===o.defaultIndex?"default":""}
							?data-default=${s===o.defaultIndex}
							data-result=${r.result}
							@click=${()=>this.choose(r.result)}
							>${u(r.label)}</button
						>`)}</div
			>`}},mt=k("office-ui-vba-msgbox",()=>Io),Lo=`:host {
	position: relative;
	display: block;
	flex: none;
}
:host([hidden]) {
	display: none !important;
}
button.details {
	box-sizing: border-box;
	flex: none;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	text-decoration: underline;
	cursor: pointer;
	touch-action: manipulation;
}
button.details:hover {
	background: color-mix(in srgb, currentColor 10%, transparent);
}
button.details:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
.details-panel {
	position: absolute;
	inset-inline-end: var(--office-space-4);
	top: 100%;
	z-index: var(--office-z-popover);
	box-sizing: border-box;
	width: min(24rem, calc(100% - 2 * var(--office-space-4)));
	padding: var(--office-space-3) var(--office-space-4);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
	font: var(--office-font-size-sm) / 1.4 var(--office-font);
}
.details-panel[hidden] {
	display: none;
}
.details-panel h3 {
	margin: 0 0 var(--office-space-2);
	font-size: var(--office-font-size);
	font-weight: 600;
}
.details-panel p,
.details-panel ul {
	margin: 0 0 var(--office-space-2);
}
.details-panel ul {
	padding-inline-start: var(--office-space-5);
}
.details-panel code {
	font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
}
.publisher {
	color: var(--office-muted-foreground);
}
@media (pointer: coarse) {
	button.details {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	button.details {
		color: ButtonText;
	}
	.details-panel {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	button.details:focus-visible {
		outline-color: Highlight;
	}
}
`,K={enable:"office-vba-trust-enable",dismiss:"office-vba-trust-dismiss",details:"office-vba-trust-details"};function Ro(e,t){let u=t("dismissMacroWarning");switch(e.kind){case"signed-untrusted":return{kind:"security",title:t("securityWarning"),message:e.message??(e.publisher?t("trustSigned",{publisher:e.publisher}):t("trustSignedUnknown")),actionLabel:t("enableContent"),closeLabel:u};case"suspicious":return{kind:"risk",title:t("securityRisk"),message:e.message??t("trustSuspicious"),closeLabel:u};case"internet":return{kind:"risk",title:t("securityRisk"),message:e.message??t("trustInternet"),closeLabel:u};default:return{kind:"security",title:t("securityWarning"),message:e.message??t("trustDisabled"),actionLabel:t("enableContent"),closeLabel:u}}}var No=class extends j{static styles=S(Lo);static properties={model:{attribute:!1},locale:{type:String},strings:{attribute:!1},detailsOpen:{attribute:!1}};constructor(){super(),this.model={kind:"disabled"},this.locale="",this.strings=null,this.detailsOpen=!1}focusConsent(){(this.renderRoot.querySelector("office-ui-message-bar")?.shadowRoot?.querySelector("button.action")??this.renderRoot.querySelector("button.details"))?.focus()}toggleDetails(e=!this.detailsOpen){e!==this.detailsOpen&&(this.detailsOpen=e,this.fire(K.details,{open:e}),e||this.renderRoot.querySelector("button.details")?.focus())}onRequest(e){e.stopPropagation();let{id:t}=e.detail;t==="action"&&this.model.kind!=="suspicious"&&this.model.kind!=="internet"?this.fire(K.enable,{model:this.model}):t==="close"&&this.fire(K.dismiss,{model:this.model})}onKey(e){e.key==="Escape"&&this.detailsOpen&&(e.preventDefault(),e.stopPropagation(),this.toggleDetails(!1))}willUpdate(e){this.setAttribute("data-kind",this.model.kind),e.has("model")&&e.get("model")!==void 0&&(this.detailsOpen=!1)}render(){let e=V(A(this.locale,this.strings)),t=this.model.autoExec??[];return d`<office-ui-message-bar
				.state=${Ro(this.model,e)}
				@office-message-bar-request=${this.onRequest}
				@keydown=${this.onKey}
				><button
					type="button"
					class="details"
					aria-expanded=${this.detailsOpen?"true":"false"}
					aria-controls="details"
					@click=${()=>this.toggleDetails()}
					>${e("details")}</button
				></office-ui-message-bar
			><section
				@keydown=${this.onKey}
				id="details"
				class="details-panel"
				aria-labelledby="details-title"
				?hidden=${!this.detailsOpen}
				><h3 id="details-title">${e("autoExecTitle")}</h3>${t.length?d`<p>${e("autoExecIntro")}</p
								><ul
									>${t.map(u=>d`<li><code>${u}</code></li>`)}</ul
								>`:d`<p>${e("autoExecNone")}</p>`}${this.model.publisher?d`<p class="publisher">${this.model.publisher}</p>`:f}</section
			>`}},Po=k("office-ui-vba-trust-bar",()=>No,[De]),Vo=`:host {
	display: contents;
}
dialog {
	position: fixed;
	inset: 0;
	z-index: calc(var(--office-z-popover) + 150);
	width: max-content;
	min-width: min(14rem, calc(100vw - var(--office-space-6)));
	max-width: calc(100vw - var(--office-space-6));
	max-height: var(--office-dialog-max-height);
	box-sizing: border-box;
	padding: 0;
	margin: auto;
	overflow: hidden;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-lg);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
dialog[open] {
	display: flex;
	flex-direction: column;
}
dialog::backdrop {
	background: var(--office-overlay);
}
header {
	display: flex;
	gap: var(--office-space-4);
	align-items: center;
	justify-content: space-between;
	padding: var(--office-space-3) var(--office-space-3) var(--office-space-3) var(--office-space-5);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
header div {
	min-width: 0;
}
#kind {
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
}
h2 {
	margin: 0;
	font-weight: 600;
	font-size: var(--office-font-size-lg);
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
	max-width: min(22rem, 55vw);
}
.viewport {
	overflow: auto;
}
.body {
	position: relative;
	overflow: hidden;
}
.body > * {
	position: absolute;
	box-sizing: border-box;
	overflow: hidden;
}
button,
input {
	box-sizing: border-box;
	margin: 0;
	font: inherit;
	color: var(--office-foreground);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
}
input[type='text'] {
	background: var(--office-background);
	padding-inline: var(--office-space-2);
}
label {
	display: flex;
	gap: var(--office-space-2);
	align-items: center;
}
input[type='checkbox'] {
	accent-color: var(--office-accent);
}
button {
	background: var(--office-surface);
	cursor: pointer;
}
button:hover:enabled {
	background: var(--office-selected);
}
.close {
	flex: none;
	width: var(--office-control-height-lg);
	height: var(--office-control-height-lg);
	font-size: var(--office-font-size-lg);
	border-color: transparent;
	background: transparent;
}
:disabled,
[aria-disabled='true'] {
	opacity: 0.65;
	cursor: default;
}
:is(button, input):focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
`,zo=class extends j{static styles=S(Vo);static properties={design:{attribute:!1},model:{attribute:!1},locale:{type:String},action:{attribute:!1}};#e=null;#u=new Map;constructor(){super(),this.design=null,this.model=null,this.locale="",this.action=null}connectedCallback(){let e=T(this.ownerDocument);this.#e=e instanceof HTMLElement?e:null,super.connectedCallback()}disconnectedCallback(){this.#u.clear(),super.disconnectedCallback(),this.#e?.isConnected&&this.#e.focus(),this.#e=null}updated(){let e=this.renderRoot.querySelector("dialog");!e||e.open||(this.model?.modal&&e.showModal?e.showModal():e.show?e.show():e.open=!0,(e.querySelector(".body :is(input,button):enabled")??e.querySelector("button"))?.focus())}#r(e){e.preventDefault(),e.stopPropagation(),this.action?.({kind:"hide"})}#o(e){if(e.stopPropagation(),e.key==="Escape"&&!e.isComposing&&this.#r(e),e.key!=="Tab"||!this.model?.modal)return;let t=ue(e.currentTarget);T(this.ownerDocument)===(e.shiftKey?t[0]:t.at(-1))&&(e.preventDefault(),(e.shiftKey?t.at(-1):t[0])?.focus())}async#i(e,t){let u=t.currentTarget.value,o={kind:"input",name:e,value:u};this.#u.set(e,o);try{await this.action?.(o)}finally{this.#u.get(e)===o&&(this.#u.delete(e),this.isConnected&&this.requestUpdate())}}#t(e,t){if(!t.visible)return f;let{name:u}=e,o=!this.model?.enabled||!t.enabled,i=ae({left:e.left+"pt",top:e.top+"pt",width:e.width+"pt",height:e.height+"pt"}),r=()=>{this.action?.({kind:"click",name:u})};switch(e.kind){case"Label":return d`<span class="label" style=${i} aria-disabled=${String(o)}
					>${t.caption}</span
				>`;case"TextBox":return d`<input
					type="text"
					aria-label=${u}
					style=${i}
					?disabled=${o}
					maxlength="32767"
					autocomplete="off"
					spellcheck="false"
					.value=${x(this.#u.get(u)?.value??String(t.value))}
					@input=${s=>{this.#i(u,s)}}
				/>`;case"CommandButton":return d`<button
					type="button"
					style=${i}
					?disabled=${o}
					aria-label=${t.caption||u}
					@click=${r}
					>${t.caption}</button
				>`;case"CheckBox":return d`<label style=${i}
					><input
						type="checkbox"
						aria-label=${t.caption||u}
						?disabled=${o}
						.checked=${x(t.value===!0)}
						@change=${r}
					/>${t.caption}</label
				>`}}render(){let{design:e,model:t}=this;if(!e||!t?.visible)return f;let u=A(this.locale),o=e.controls.map((i,r)=>({site:i,index:r}));return o.sort((i,r)=>(i.site.tabIndex??32768)-(r.site.tabIndex??32768)),d`<dialog
			aria-labelledby="kind caption"
			aria-modal=${String(t.modal)}
			@cancel=${this.#r}
			@keydown=${this.#o}
		>
			<header>
				<div>
					<span id="kind">VBA · ${u.kindForm}</span>
					<h2 id="caption"><bdi>${t.caption||t.name}</bdi></h2>
				</div>
				<button
					type="button"
					class="close"
					aria-label=${u.close}
					title=${u.close}
					@click=${this.#r}
					>×</button
				>
			</header>
			<div class="viewport">
				<div
					class="body"
					style=${ae({width:e.width+"pt",height:e.height+"pt"})}
				>
					${o.map(({site:i,index:r})=>this.#t(i,t.controls[r]))}
				</div>
			</div>
		</dialog>`}},Wo=k("office-ui-vba-user-form",()=>zo),qo=`:host {
	display: contents;
}
office-ui-dialog::part(box) {
	width: min(28rem, calc(100vw - var(--office-space-6)));
}
p {
	margin: 0 0 var(--office-space-3);
	line-height: 1.45;
}
.entries {
	display: grid;
	gap: var(--office-space-1);
	max-height: 45vh;
	overflow: auto;
	padding: var(--office-space-1);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
}
label {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-2);
	cursor: pointer;
	border-radius: var(--office-radius-sm);
}
bdi {
	overflow-wrap: anywhere;
}
label:hover {
	background: var(--office-selected);
}
input {
	margin: 0;
	accent-color: var(--office-accent);
}
.actions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--office-space-2);
	justify-content: flex-end;
}
button {
	min-height: var(--office-control-height-lg);
	min-width: var(--office-dialog-button-min-width);
	padding: var(--office-space-1) var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: inherit;
	cursor: pointer;
}
button.primary {
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	border-color: var(--office-accent);
}
button:disabled {
	opacity: 0.6;
	cursor: default;
}
:is(input, button):focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
[role='alert'] {
	margin-top: var(--office-space-2);
	color: var(--office-danger);
}
`,Uo=class extends j{static styles=S(qo);static properties={entries:{attribute:!1},selection:{attribute:!1},locale:{type:String},busy:{type:Boolean},forCopy:{attribute:!1},unavailable:{type:Boolean}};choose;cancel;constructor(){super(),this.entries=[],this.selection=new Set,this.locale="",this.busy=!1,this.forCopy=!1,this.unavailable=!1}connectedCallback(){ie(this.ownerDocument.defaultView?.customElements),super.connectedCallback()}#e(e){if(this.busy)return;let t=new Set(this.selection);t.delete(e)||t.add(e),this.selection=t,this.unavailable=!1}render(){let e=A(this.locale),t=this.forCopy?e.basicCopyTitle:e.basicTitle,u=this.forCopy?this.selection.size?e.basicCopySelected:e.basicCopyNone:e.basicNext;return d`<office-ui-dialog
			open
			.heading=${t}
			.closeLabel=${e.close}
			@office-dialog-close=${()=>this.cancel?.()}
		>
			<p>${this.forCopy?e.basicCopyIntro:e.basicIntro}</p>
			<div class="entries" role="group" aria-label=${t}>
				${this.entries.map(o=>d`<label>
							<input
								type="checkbox"
								.checked=${this.selection.has(o)}
								?disabled=${this.busy}
								@change=${()=>this.#e(o)}
							/>
							<bdi>${o.library}.${o.name}</bdi>
						</label>`)}
			</div>
			${this.unavailable?d`<p role="alert">${e.basicUnavailable}</p>`:f}
			<div slot="footer" class="actions">
				<button type="button" @click=${()=>this.cancel?.()}>${e.cancel}</button>
				<button
					type="button"
					class="primary"
					?disabled=${!this.forCopy&&!this.selection.size||this.busy}
					@click=${()=>this.choose?.(this.entries.filter(o=>this.selection.has(o)))}
					>${u}</button
				>
			</div>
		</office-ui-dialog>`}},Ho=k("office-ui-vba-basic-picker",()=>Uo);function _o(e,t){return re({tag:"office-ui-vba-msgbox",define:mt,host:e,...t.signal?{signal:t.signal}:{},fallback:0,result:u=>u.button??0,configure:u=>{let o=u;o.buttons=t.buttons??0,o.locale=t.locale??"",o.strings=t.strings??null,o.heading=t.title??"",o.message=t.prompt}})}function Ko(e,t){return re({tag:"office-ui-vba-inputbox",define:pt,host:e,...t.signal?{signal:t.signal}:{},fallback:{cancelled:!0,value:""},result:u=>({cancelled:!u.confirmed,value:u.value}),configure:u=>{let o=u;o.locale=t.locale??"",o.strings=t.strings??null,o.heading=t.title||A(t.locale,t.strings).defaultTitle,o.message=t.prompt,o.value=t.defaultValue??""}})}function Go(e){Ao(e),Po(e),Wo(e),Ho(e),mt(e),pt(e),ht(e),ut(e),fo(e)}function Yo(e,t){let u=e.replace(/(\r\n)+$/,""),o=u?`${u}\r
\r
`:"";return{code:`${o}Sub ${t}()\r
\r
End Sub\r
`,line:o.split(`\r
`).length+1}}var Qo=/^\s*End\s+Sub\s*(?:'.*)?$/i,Xo=/^\s*(?:(?:Public|Private|Friend)\s+)?(?:Static\s+)?(?:Sub|Function|Property)\s+/i;function Zo(e,t,u){let o=e.split(`\r
`),i=t-1;if(i<0||i>=o.length)return e;let r=Math.min(o.length,u??o.length),s=i+1;for(;s<r&&!Qo.test(o[s]??"");){if(Xo.test(o[s]??""))return e;s++}return s>=r||u!==void 0&&s+1!==u?e:(s+1<o.length&&(o[s+1]??"").trim()===""&&s+2<o.length&&s++,o.splice(i,s-i+1),o.join(`\r
`))}var Jo={"0{00020819-0000-0000-c000-000000000046}":"Workbook","0{00020820-0000-0000-c000-000000000046}":"Worksheet","0{00020821-0000-0000-c000-000000000046}":"Chart"};function Ct(e,t){if(t.kind==="document"){if(e==="excel"){let u=G(t.source).attributes.find(i=>i.name.toLowerCase()==="vb_base");return u&&Jo[u.value.toLowerCase()]||(t.name.toLowerCase()==="thisworkbook"?"Workbook":"Worksheet")}if(e==="word"||e==="visio")return"Document"}}var ei={excel:{cls:"Workbook",event:"Open"},word:{cls:"Document",event:"Open"},visio:{cls:"Document",event:"DocumentOpened"},powerpoint:void 0},ti={excel:["auto_open"],word:["autoopen"],visio:[],powerpoint:[]};function bt(e,t){let u=ei[e],o=new Map(t.runnableModules().map(s=>[s.name,s])),i=[],r=[];for(let{module:s,procedure:a}of t.autoExecProcedures()){let n=a.autoExec,c=o.get(s);if(!n||!c)continue;let h=`${s}.${a.name}`;if(n.kind==="document-event"&&u)Ct(e,c)===u.cls&&n.object.toLowerCase()===u.cls.toLowerCase()&&n.event.toLowerCase()===u.event.toLowerCase()&&i.push({kind:"event",module:s,event:u.event,label:h});else if(n.kind==="auto-macro"&&c.kind==="standard"){let l=n.event.toLowerCase();(ti[e].includes(l)||e==="word"&&l==="main"&&n.object.toLowerCase()==="autoopen")&&r.push({kind:"macro",name:h,label:h})}}return[...i,...r]}function ui(e,t,u){switch(e.status){case"none":return null;case"untrusted":return{kind:"suspicious",message:u("projectUntrusted")};case"unreadable":return{kind:"suspicious",message:u("projectUnreadable")};default:{let o=bt(t,e.project).map(i=>i.label);return{kind:e.project.signature.signed?"signed-untrusted":"disabled",autoExec:o}}}}var oi=class{constructor(e,t,u,o){this.host=e,this.design=t,this.locale=u,this.run=o}host;design;locale;run;#e;binding;show(e){if(!e.visible){this.#e?.remove(),this.#e=void 0;return}let t=this.#e;if(t){t.model=e;return}let u=(this.host.ownerDocument??this.host).createElement("office-ui-vba-user-form");u.design=this.design,u.locale=this.locale(),u.model=e;let o=Promise.resolve(),i=0;u.action=r=>{if(i>=64||u!==this.#e)return Promise.resolve();i++;let s=()=>this.run(e.modal,async()=>{if(this.#e!==u||!u.isConnected)return;let a=this.binding;if(r.kind==="hide")return a.hide();let n=u.model?.controls.find(c=>c.name===r.name);if(!(!n?.visible||!n.enabled||!u.model?.enabled))return r.kind==="input"?a.input(r.name,r.value):a.click(r.name)});return o=o.then(s,s).finally(()=>{i--}),o},this.#e=u,this.host.appendChild(u)}};function ii(e,t,u,o,i,r){let s=new Map;if(!o||!r)return s;let a=[],n=0,c=[];for(let h of t){if(h.kind!=="form")continue;let l=e.userForm(h.name);if(!l)continue;let m=l.controls;if(!m.every(C=>{switch(C.kind){case"CheckBox":return!C.tripleState&&typeof C.value=="boolean";case"TextBox":return!C.multiLine&&typeof C.value=="string";case"Label":case"CommandButton":return!0;default:return!1}}))continue;if(n+=l.controls.length,a.length===32||n>512)return s;let p=new oi(o,l,i,r);a.push(p),c.push({module:h,caption:l.caption,showModal:l.showModal,controls:m,allowModal:!0,onChange:C=>p.show(C)})}return c.length&&Fe(u,c).forEach((h,l)=>{a[l].binding=h,s.set(h.module.name,h)}),s}var ri=class{#e;#u=null;#r=null;#o=-1;#i;#t;#c;#g;#d=new Map;constructor(e){this.#e=e}get busy(){return!!this.#u?.busy}#m(){if(this.#u)return this.#u;let e=this.#e;return this.#r=new Ae,this.#u=new ke({start:e.start??(()=>$e()),objects:this.#r,...e.limits?{limits:e.limits}:{},debug:e.debug,...e.onPause&&{onPause:e.onPause},ui:{msgBox:(t,u,o,i)=>_o(e.dialogHost(),{prompt:t,buttons:u,title:o||e.appName,locale:e.locale(),signal:i}),inputBox:async(t,u,o,i)=>{let r=await Ko(e.dialogHost(),{prompt:t,title:u||e.appName,defaultValue:o,locale:e.locale(),signal:i});return r.cancelled?null:r.value}}}),this.#u}async load(e,t){if(t===this.#o&&this.#i&&this.#u?.isLoaded(this.#i))return null;this.dispose();let u=this.#m(),o=this.#r;this.#g=new AbortController;let i=!("host"in e),r=await this.#e.officeHost?.(this.#g.signal,i);if(this.#u!==u)return null;let s=r?.(o),a=[],n=e.runnableModules(),c=i?new Map:ii(e,n,o,this.#e.dialogHost(),this.#e.locale,this.#e.runForm);this.#d=c;for(let l of c.values())a.push(l.documentObject);for(let l of n){let m=Ct(this.#e.product,l);if(!m)continue;o.classes().some(C=>C.name===m)||o.defineClass({name:m,members:[]});let p=s?.documentObject?.(l.name,m)??o.add(m,{});a.push({module:l.name,object:p})}let h=await u.load({modules:n.map(l=>c.get(l.name)?.module??l),documentObjects:a,...s&&{globals:s.globals},...s?.constants&&{constants:s.constants},...s?.globalObject&&{globalObject:s.globalObject},...i?e.projectName?{projectName:e.projectName}:{}:{projectName:e.name}});if(this.#u===u){for(let l of c.values()){let m=await l.initialize(u,h,{defer:!0});if(this.#u!==u)return null;if(!m.ok)throw this.dispose(),new Error(m.error?.description??m.message??m.status)}this.#o=t,this.#i=h,this.#t=i?void 0:s?.worksheetEvents,this.#c=i?void 0:s?.workbookEvents}return h}acceptsWorksheetEvent(e,t){if(this.#u?.handlingRequest)return!1;if(this.#o!==e)return!0;let u=t.toLowerCase();return!!this.#t&&!!this.#i?.procedures.some(o=>{let i=o.name.toLowerCase();return i==="worksheet_"+u||i==="workbook_sheet"+u})}async worksheetEvent(e){let t=this.#u,u=this.#i;if(!(!t||!u))for(let{module:o,event:i,args:r}of this.#t?.(e)??[]){if(!t.isLoaded(u))return;let s=await t.fireEvent(o,i,r);if(!s.ok)return s}}async workbookEvent(e){let t=this.#u,u=this.#i;if(!t||!u||!t.isLoaded(u))return;let o=this.#c?.(e)[0];if(o)return t.fireEvent(o.module,o.event,o.args)}run(e,t){return this.#m().run(e,[],t)}pause(){return this.#u?.pause()??!1}fireEvent(e,t){return this.#m().fireEvent(e,t)}immediate(e){return this.#m().immediate(e)}async reset(){if(this.#d.size)return this.dispose();await this.#u?.reset()}cancel(){this.#u?.cancel()}dispose(){this.#g?.abort();for(let e of this.#d.values())e.dispose();this.#d.clear(),this.#u?.dispose(),this.#u=null,this.#r=null,this.#o=-1,this.#i=void 0,this.#t=void 0,this.#c=void 0}},si=class{constructor(e,t){this.kind=e,this.source=t}kind;source;#e;#u=!1;#r=!1;#o;#i;project;async#t(e,t,u,o){if(this.#r||this.#u||this.#e)return!1;this.#u=!0;try{if(!this.#o){let a=await this.source();if(this.#r)return;this.#o=a instanceof Uint8Array?Uint8Array.from(a):new Uint8Array(a.slice(0))}let i=this.#o,r=this.#i??=await ye(i,this.kind);if(this.#r)return;if(!r.length){o(u.basicEmpty);return}let s=e.ownerDocument.createElement("office-ui-vba-basic-picker");return this.#e=s,s.entries=r,s.locale=t,{bytes:i,dialog:s}}catch{this.#r||o(u.basicUnavailable)}finally{this.#u=!1}}async open(e,t,u,o,i){let r=await this.#t(e,t,u,o);if(!r||this.#r)return;let{bytes:s,dialog:a}=r;a.selection=new Set(a.entries.filter(n=>this.project?.module(n.name)?.library===n.library)),a.cancel=()=>{this.#e===a&&(this.#e=void 0,a.remove())},a.choose=async n=>{if(a.busy||!n.length||this.#e!==a)return;a.busy=!0;let c;try{c=await we(s,this.kind,n)}catch{a.unavailable=!0,a.busy=!1;return}this.#e!==a||this.#r||!a.isConnected||(a.cancel?.(),i(c))},e.append(a)}async copy(e,t,u,o){let i=await this.#t(e,t,u,o);if(this.#r)return!1;if(!i)return i;let{bytes:r,dialog:s}=i;return s.forCopy=!0,new Promise(a=>{let n=c=>{this.#e===s&&(this.#e=void 0,s.remove(),a(c))};s.cancel=()=>n(!1),s.choose=c=>{this.#r||!s.isConnected||this.#e!==s||n(c.length?{basicModules:{source:r.slice(),modules:c}}:{})},e.append(s)})}dispose(){this.#r=!0,this.#e?.cancel?.(),this.#o=void 0}},ai={excel:"groupObjectsExcel",word:"groupObjectsWord",powerpoint:"groupObjectsPowerPoint",visio:"groupObjectsVisio"};function ni(e,t,u){return{macros:(e?.macros()??[]).map(o=>({name:o.name,qualifiedName:o.qualifiedName,module:o.module,...o.description?{description:o.description}:{},...o.shortcut?{shortcut:o.shortcut}:{},...e?.module(o.module)?.readOnly?{readOnly:!0}:{}})),scopes:[{id:"document",label:u}],scope:"document",canRun:t.canRun,canDebug:!!e&&!("locked"in e&&e.locked),canEdit:t.canEdit,hasOptions:!!e&&"host"in e,hasShortcuts:!!e&&"host"in e&&e.host==="excel",...t.runReason?{disabledReason:t.runReason}:{},...t.editReason?{editDisabledReason:t.editReason}:{}}}var Xe=e=>e.match(/\r\n|\r|\n/g)?.length??0;function li(e,t){return e.procedures(t).map(u=>({name:u.name,line:u.line,kind:u.kind,...u.autoExec?.kind==="document-event"?{object:u.autoExec.object}:{}}))}function ci(e,t){let u=new Map;for(let o of e){let i=o.line-t(o.module);if(i<1)continue;let r=u.get(o.module.toLowerCase())??[];r.push({message:o.message,line:i,column:o.column,severity:o.severity}),u.set(o.module.toLowerCase(),r)}return u}function di(e,t,u,o,i,r=new Map){let s=[{kind:"document",label:i(ai[t])},{kind:"form",label:i("groupForms")},{kind:"standard",label:i("groupModules")},{kind:"class",label:i("groupClassModules")}];return e?"locked"in e&&e.locked?{name:e.name,document:o,groups:s,modules:[],locked:!0}:{name:e.name,document:o,groups:s,canDebug:!0,modules:e.modules().map(a=>({id:a.name,name:a.name,kind:a.kind,source:a.code,...a.readOnly?{readOnly:!0}:{},procedures:li(e,a.name),diagnostics:r.get(a.name.toLowerCase())??[]})),...u.canEdit?{}:{readOnly:!0,readOnlyReason:u.editReason??""}}:{name:"VBAProject",document:o,groups:s,modules:[],...u.canEdit?{}:{readOnly:!0,readOnlyReason:u.editReason??""}}}var yi=class{constructor(e){this.options=e,Go(e.dialogs.ownerDocument.defaultView?.customElements),this.#e=new ri({product:e.product,appName:e.appName,dialogHost:()=>e.dialogs,locale:e.locale,debug:t=>this.#n?.appendImmediate(t),onPause:(t,u)=>{let o=this.#n;return this.#t||!this.#o||this.#l?.locked||!o?.isConnected?"stop":o.debug.hold(t,u)},runForm:async(t,u)=>{let o=this.#s;if(!(this.#t||!this.#o)){if(t){try{await u()}catch(i){this.#y(i)}return}for(;this.#c&&!this.#t&&this.#s===o;)await this.#g;this.#s===o&&await this.#b(u)}},...e.startWorker?{start:e.startWorker}:{},...e.officeHost?{officeHost:e.officeHost}:{}})}options;#e;#u=new AbortController;#r={status:"none"};#o=!1;#i;#t=!1;#c=!1;#g=Promise.resolve();#d=!1;#m=!1;#h;#f=[];#s=0;#x=new Map;#A=new Map;#p;#n;load(e,t){return this.loadResult(()=>be(e,t))}async loadResult(e){this.#n?.debug.reset(),this.#i?.dispose(),this.#i=void 0,this.#d=!0,this.#o=!1,this.#m=!1,this.#h=void 0,this.#r={status:"none"},this.#F(),this.#e.dispose();let t=++this.#s;try{let u=await e();if(this.#t||t!==this.#s)return;if(u.status==="ok"&&u.project.host!==this.options.product){this.block();return}this.#r=u,this.#E()}finally{t===this.#s&&(this.#d=!1,this.syncWorksheets(),this.refresh())}}get#l(){return this.#r.status==="ok"?this.#r.project:null}get#v(){return this.#i?.project??this.#l}bindBasic(e,t){if(this.#t||this.#d||this.#r.status!=="none"||this.#i)return;let u=e==="spreadsheet"?"excel":e==="text"?"word":"powerpoint";if(this.options.product!==u)return this.block();this.#i=new si(e,t)}async chooseBasicCopy(){if(this.#t||this.#c)return!1;if(this.#i?.kind!=="spreadsheet")return;let e=this.options.locale();return this.#i.copy(this.options.dialogs,e,A(e),t=>this.options.onNotice(t))}async chooseBasic(e){let t=this.#i;if(!t||this.#c||this.#t)return;let u=this.options.locale();await t.open(this.options.dialogs,u,A(u),o=>this.options.onNotice(o),o=>{if(this.#i!==t||this.#c||this.#t)return;let i=t.project;(!i||i.modules().length!==o.modules().length||o.modules().some(r=>i.module(r.name)?.library!==r.library))&&(this.#e.dispose(),this.#n?.debug.reset(),this.#o=!1,this.#s++,this.#F(),this.#x=new Map,t.project=o,this.#E()),e==="editor"?this.openEditor(o.modules()[0]?.name):this.openMacros()})}get hasProjectChanges(){return this.#l?.changed===!0}get editRevision(){return this.#d?void 0:this.#s}syncWorksheets(e=!1){let t=this.#l;if(!t||t.host!=="excel"||this.#t||this.#d||!this.options.worksheetModules)return;if(t.locked){e&&this.#k();return}let u=e||!!this.#h;try{let o=this.options.worksheetModules();u=t.syncWorksheetModules(o)||u,this.#h=void 0,this.options.onWorksheetModules?.(t.modules().map(i=>i.name),t.hasDetachedWorksheetEdits,t.detachedWorksheetNames(),t.editedOriginalWorksheetNames())}catch(o){let i=o instanceof Error?o.message:String(o),r=i!==this.#h;this.#h=i,this.options.onWorksheetModules?.([],!0),r&&this.#y(o),u=!0}u&&!this.#t&&this.#k()}#k(){this.#f=[],this.#s++,this.#e.dispose(),this.#x=new Map,this.#F(),this.#E(),this.refresh()}get editedProject(){let e=this.#l;return e?.changed?e:void 0}block(){this.#o=!1,this.#i?.dispose(),this.#i=void 0,this.#e.dispose(),this.#r={status:"untrusted",suspicion:[],message:this.#a("projectUntrusted")},this.#E(),this.refresh()}get#a(){return V(A(this.options.locale()))}get#C(){let e=this.#l;if(this.#i)return{canEdit:!1,editReason:this.#a("basicReadOnly"),canRun:!!this.#i.project&&this.#o&&!this.#c,...this.#o?{}:{runReason:this.#a("enableToRun")}};let t=this.#r.status==="untrusted"?this.#a("projectUntrusted"):this.#r.status==="unreadable"?this.#a("projectUnreadable"):null;return{canRun:!!e&&this.#o&&!this.#c&&!this.#h,canEdit:!t&&!this.#h&&!e?.locked&&!this.options.readOnly()&&!this.#c&&!this.#d,...this.#h?{runReason:this.#h,editReason:this.#h}:this.#o?{}:{runReason:t??this.#a(e?"enableToRun":"macrosDisabled")},...e?.locked?{editReason:this.#a("projectLocked")}:t?{editReason:t}:{}}}#F(){for(let e of this.#A.values())e.remove();this.#A.clear()}#E(){this.#D(this.options.notices),this.#n?.isConnected&&this.#D(this.#n),this.#p?.open&&this.#D(this.#p)}#D(e){if(this.#o)return;let t=this.#i?.project,u=t?{kind:"disabled",autoExec:[],message:this.#a("basicTrust",{modules:t.modules().map(i=>i.library+"."+i.name).join(", ")})}:ui(this.#r,this.options.product,this.#a);if(!u)return;let o=this.#A.get(e)??this.#S(e);return this.#A.set(e,o),o.model=u,o.locale=this.options.locale(),o.parentElement!==e&&e.append(o),o}#S(e){let t=this.options.notices.ownerDocument.createElement("office-ui-vba-trust-bar");e!==this.options.notices&&(t.slot="macro-trust");let u=this.#u.signal,o=()=>{e===this.#n&&this.#n.codePane?.focusCode(),e===this.#p&&this.#p.focusName()};return t.addEventListener(K.enable,()=>{let i=this.#l;if(!i&&!this.#i?.project||this.#o||this.#t||!t.isConnected||this.#A.get(e)!==t||e===this.#p&&!this.#p.open)return;let r=this.#s;if(this.#o=!0,this.#F(),this.refresh(),o(),!i)return;let s=bt(this.options.product,i);s.length&&this.#b(async()=>{for(let a of s){if(this.#t||r!==this.#s)return;let n=a.kind==="event"?await this.#e.fireEvent(a.module,a.event):await this.#e.run(a.name);if(!n.ok)return n}})},{signal:u}),t.addEventListener(K.dismiss,()=>{t.remove(),o()},{signal:u}),t}openMacros(){this.#t||(this.#p??=this.#T(),this.refresh(),this.#p.isConnected||this.options.dialogs.append(this.#p),this.#p.open=!0,this.#D(this.#p))}#T(){let e=this.options.dialogs.ownerDocument.createElement("office-ui-vba-macros-dialog"),t=this.#u.signal,u=o=>o.detail;return e.addEventListener(y.run,o=>{let i=u(o).macro;i&&(this.#n?.isConnected&&this.#n.debug.breakpoints.length?this.#w(i.qualifiedName,!1):this.#b(()=>this.#e.run(i.qualifiedName)))},{signal:t}),e.addEventListener(y.stepInto,o=>{let i=this.#v?.macros().find(r=>r.qualifiedName===u(o).macro?.qualifiedName);!i||!this.#C.canRun||this.#l?.locked||(this.openEditor(i.module),this.#w(i.qualifiedName,!0))},{signal:t}),e.addEventListener(y.edit,o=>{let i=u(o).macro;if(!i)return;let r=this.#l?.macros().find(s=>s.qualifiedName===i.qualifiedName);r&&this.openEditor(r.module,this.#O(r.module,r.procedure))},{signal:t}),e.addEventListener(y.create,o=>{let i=u(o).name;at(i)&&this.#B(r=>{let s=r.modules().find(n=>n.kind==="standard"&&!n.readOnly)??r.addModule("standard");if(r.procedures(s.name).some(n=>n.name.toLowerCase()===i.toLowerCase()))return;let a=Yo(s.code,i);r.setModuleCode(s.name,a.code),this.openEditor(s.name,a.line)})},{signal:t}),e.addEventListener(y.optionsChange,o=>{let{macro:i,description:r,shortcut:s}=u(o);!i||!this.#l||typeof r!="string"||typeof s!="string"||r===(i.description??"")&&s===(i.shortcut??"")||this.#B(a=>a.setMacroOptions(i.qualifiedName,{description:r,...a.host==="excel"&&{shortcut:s}}))},{signal:t}),e.addEventListener(y.delete,o=>{let i=u(o).macro,r=this.#l?.macros().find(h=>h.qualifiedName===i?.qualifiedName);if(!r)return;let s=this.#l?.procedures(r.module).filter(h=>h.name.toLowerCase()===r.procedure.toLowerCase()),a=s?.[0],n=this.#l?.module(r.module);if(!n||!a?.isMacro||s?.length!==1)return;let c=Zo(n.code,a.line,a.endLine);if(c===n.code){this.options.onNotice(this.#a("cannotDeleteMacro"));return}this.#B(h=>h.setModuleCode(n.name,c))},{signal:t}),e}#O(e,t){return this.#l?.procedures(e).find(u=>u.name===t)?.line}openEditor(e,t){this.#t||(this.#n??=this.#j(),this.refresh(),this.#n.isConnected||this.options.dialogs.append(this.#n),this.#D(this.#n),e&&this.#n.openModule(e,t))}#j(){let e=this.options.dialogs.ownerDocument.createElement("office-ui-vba-editor");e.modal=!0,e.highlighter=Ce;let t=this.#u.signal,u=(i,r)=>{e.addEventListener(i,s=>r(s.detail),{signal:t})};u(v.sourceChange,({module:i,source:r,history:s})=>this.#B(a=>a.setModuleCode(i,r,s))),u(v.insert,({kind:i})=>this.#B(r=>this.openEditor(r.addModule(i).name))),u(v.remove,({module:i})=>this.#B(r=>r.removeModule(i))),u(v.rename,({module:i,name:r})=>this.#B(s=>{if(i===r)return;let a=this.options.prepareModuleRename?.(i,r,s.macros().filter(n=>n.module.toLowerCase()===i.toLowerCase()).map(n=>n.procedure));s.renameModule(i,r),a?.(),this.openEditor(r)}));let o=({module:i,procedure:r},s)=>{if(!this.#o&&this.#v){this.#D(e)?.focusConsent();return}r?this.#w(`${i}.${r}`,s):this.openMacros()};return u(v.run,i=>o(i,!1)),u(v.stepInto,i=>o(i,!0)),u(v.pause,()=>this.#e.pause()),u(v.immediate,({text:i})=>{this.#b(()=>this.#e.immediate(i))}),u(v.reset,()=>{this.#c?this.#e.cancel():this.#o&&this.#e.reset().catch(i=>this.#y(i))}),u(v.close,()=>{e.debug.running&&this.#e.cancel(),e.remove()}),e}#w(e,t){let u=this.#n;!u?.isConnected||this.#l?.locked||!this.#C.canRun||this.#b(async()=>{let o=this.#v;if(!o||!u.isConnected||!this.#o||this.#l?.locked)return;let i=new Map(o.runnableModules().map(s=>[s.name.toLowerCase(),Xe(G(s.source).header)])),r=u.debug.start(i,t);try{return await this.#e.run(e,r)}finally{u.debug.end()}})}#B(e){if(!(!this.#C.canEdit||this.#t))try{let t=this.#l,u=t?void 0:this.options.documentModules?.(),o=t??ge(this.options.product,u?{documentModules:u}:{});this.#r={status:"ok",project:o};try{e(o)}catch(i){throw t||(this.#r={status:"none"}),i}this.#x=new Map,this.#s++,this.#e.dispose(),t||this.options.onProjectCreated?.(),this.syncWorksheets(),this.#E(),this.options.onChange()}catch(t){this.#y(t)}finally{this.refresh()}}macroShortcut(e){let t=this.#l;if(!e||t?.host!=="excel"||!this.#o||this.#h||this.#t||this.#c||this.#d||this.options.readOnly())return;let u=t.macros().filter(o=>o.shortcut===e);return u.length===1?u[0]?.qualifiedName:void 0}buttonMacros(){let e=this.#l;if(!e||e.host!=="excel"||!this.#C.canRun||this.#t||this.#d||this.options.readOnly())return;let t=new Map;for(let u of e.macros()){let o=u.qualifiedName.toLowerCase();t.set(o,t.has(o)?null:u.qualifiedName)}return[...t.values()].filter(u=>u!==null)}runAssignedMacro(e){let t=this.#l;if(!t||this.#t||this.#d||this.#c||this.#h||this.options.readOnly())return!1;if(!this.#o)return this.#E(),this.options.onNotice(this.#a("enableToRun")),!0;let u=e.toLowerCase(),o=t.macros().filter(r=>r.name.toLowerCase()===u||r.qualifiedName.toLowerCase()===u),[i]=o;return!i||o.length!==1?!1:(this.#b(()=>this.#e.run(i.qualifiedName)),!0)}get workbookEventsEnabled(){return this.#l?.host==="excel"&&this.#o&&!this.#t&&!this.#d&&!this.#h&&!this.options.readOnly()}async workbookEvent(e){let t=this.#l;if(!t||!this.workbookEventsEnabled)return!0;let u=this.#s;for(;this.#c&&!this.#t&&u===this.#s;)await this.#g;if(!this.workbookEventsEnabled||u!==this.#s||!this.#C.canRun)return!1;let o="workbook_"+e.kind.toLowerCase();if(!t.autoExecProcedures().some(({procedure:r})=>r.name.toLowerCase()===o))return!0;let i=!1;return await this.#b(async()=>{let r=await this.#e.workbookEvent(e),s=r?.args.at(-1);return i=!r||r.ok&&(e.kind==="AfterSave"||s?.t==="boolean"&&!s.v),r}),i&&!this.#t&&u===this.#s}worksheetEvent(e){this.#i||this.options.product!=="excel"||!this.#o||this.#t||this.#d||this.#h||this.options.readOnly()||!this.#e.acceptsWorksheetEvent(this.#s,e.kind)||"areas"in e&&(!e.areas.length||e.areas.length>256)||this.#f.length>=64||(this.#f.push(e),this.#M())}#M(){if(!this.#f.length||this.#c)return;if(!this.#C.canRun||this.#t||this.options.readOnly()){this.#f=[];return}let e=this.#s;this.#b(async()=>{for(;this.#f.length&&!this.#t&&e===this.#s&&!this.options.readOnly();){let t=await this.#e.worksheetEvent(this.#f.shift());if(t&&!t.ok)return t}})}async#b(e){let t=this.#v;if(!t||!this.#C.canRun||this.#t)return;let u=this.#s;this.#c=!0;let o;this.#g=new Promise(i=>{o=i}),this.refresh();try{let i=await this.#e.load(t,u);if(this.#t||this.#s!==u)return;if(i){let s=new Map(t.runnableModules().map(a=>[a.name.toLowerCase(),Xe(G(a.source).header)]));this.#x=ci(i.diagnostics,a=>s.get(a.toLowerCase())??0)}let r=await e();if(this.#t||u!==this.#s)return;if(r&&!r.ok&&(this.#f=[]),r&&!r.ok&&r.status!=="cancel"&&!this.#t){let s=r.error,a=s?.description??r.message??r.status,n=r.status==="compile"?this.#a("compileError",{description:a}):s?this.#a("runtimeError",{number:s.number,description:a}):this.#a("runStopped",{message:a});await se({host:this.options.dialogs,title:this.#a("errorTitle"),message:n})}}catch(i){this.#f=[],u===this.#s&&this.#y(i)}finally{this.#c=!1,o(),this.refresh(),u===this.#s?this.#M():this.#f=[]}}#y(e){this.#t||this.options.onNotice(this.#a("editFailed",{message:e instanceof Error?e.message:String(e)}))}refresh(){let e=this.#C,t=this.options.fileName();this.#p&&(this.#p.locale=this.options.locale(),this.#p.model=ni(this.#v,e,t)),this.#n&&(this.#n.locale=this.options.locale(),this.#n.project=di(this.#v,this.options.product,e,t,this.#a,this.#x),this.#n.running=this.#c,this.#n.note=this.#i?this.#a("basicReadOnly"):this.options.officeHost?"":this.#a("sessionNote"),this.#n.immediateDisabledReason=e.runReason??"")}async save(e,t,u=!1){let o=this.#l,i={bytes:e,changed:!1,notices:[]};if(this.#h)throw new Error(this.#h);if(!o?.changed||this.#t)return i;let r=this.#s,s=await Be(e,o,t);if(this.#t||r!==this.#s)throw new Error("The VBA project changed while saving.");let a=s.extension,n=s.notices.some(({code:c})=>c==="made-macro-enabled");!u&&a&&n&&await this.#$(a,r);for(let c of s.notices)!u&&c.code==="signatures-removed"&&this.options.onNotice(this.#a("noticeSignaturesRemoved"));return s}async preparePresentationSave(e,t,u="pptm"){return(await this.preparePresentationEdit(e,t,u))?.vbaProject}async preparePresentationEdit(e,t,u="pptm"){let o=this.#l;if(!o?.changed||this.#t)return;let i=this.#s;return!e&&!t&&await this.#$(u,i),!t&&o.signaturesWillBeRemoved&&this.options.onNotice(this.#a("noticeSignaturesRemoved")),Ee(o)}async#$(e,t){if(!this.#m){let u=await Y({host:this.options.dialogs.ownerDocument,signal:this.#u.signal,title:this.#a("saveMacrosTitle"),message:this.#a("saveMacrosMessage",{extension:e}),confirmLabel:this.#a("yes"),cancelLabel:this.#a("cancel")});if(this.#t||t!==this.#s)throw new Error("The VBA project changed while saving.");if(!u)throw new DOMException(this.#a("saveCancelled"),"AbortError");this.#m=!0}}macroSecurity(){this.#E(),se({host:this.options.dialogs,title:this.#a("securityTitle"),message:this.#a("securityOn")})}dispose(){this.#t=!0,this.#i?.dispose(),this.#i=void 0,this.#f=[],this.#u.abort(),this.#e.dispose(),this.#F(),this.#p?.remove(),this.#n?.debug.reset(),this.#n?.remove()}};export{yi as VbaDocumentSession};
