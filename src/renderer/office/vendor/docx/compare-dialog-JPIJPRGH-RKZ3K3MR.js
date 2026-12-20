import{a as P}from"./chunk-BFMNNWYN.js";import{e as Z}from"./chunk-QT3SX7CF.js";import"./chunk-7TPT4DO4.js";import"./chunk-LI7B3FYS.js";import"./chunk-CJEB25RG.js";import"./chunk-34A4Y53B.js";import"./chunk-BXGEZQV7.js";import{v as J}from"./chunk-TH3SUUD7.js";import"./chunk-KUE2OVVT.js";import"./chunk-LPZKCEYM.js";import{a as K,b as Q,d as L,e as V,f as Y}from"./chunk-RICNJNTQ.js";import{a as w,b as U,e as F,f as W,g as X,h as _,i as x}from"./chunk-XFTB44XO.js";import"./chunk-RWJIKQ6D.js";import"./chunk-OJVHUIDS.js";import"./chunk-ZQYAMGNG.js";import"./chunk-35X6SMGT.js";import"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import"./chunk-NGSZAH5R.js";import"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import"./chunk-7LYZKZJY.js";import"./chunk-VOIQKSCG.js";import"./chunk-YM7UXCB6.js";import"./chunk-DEWDVMZ7.js";import"./chunk-BIU4JXNC.js";import{d as u,e as N}from"./chunk-ZBZHSMGR.js";import"./chunk-4KSOS27X.js";import"./chunk-WXD34PVO.js";import"./chunk-GXX7XH7D.js";import"./chunk-ND6NYEFI.js";import"./chunk-KNDHACIF.js";import"./chunk-UGXM4JKO.js";import{K as $,L as q}from"./chunk-AWIQRTHJ.js";import"./chunk-3DZJH4D6.js";import"./chunk-N6LMABSS.js";import"./chunk-3YLHYR2I.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-CV6IV3W3.js";import"./chunk-3O4EO7UK.js";import"./chunk-GO7J2FPZ.js";import"./chunk-CV5QS2TQ.js";import"./chunk-KZAKTJS7.js";import"./chunk-I4ITMZTJ.js";import"./chunk-6ZRXYVHG.js";import"./chunk-LLNBCWLL.js";import"./chunk-N5H3AG2A.js";import"./chunk-AGQOVVXU.js";import"./chunk-N7UI7UCV.js";import"./chunk-Y7JIBYUK.js";import"./chunk-DSU7TCLB.js";import"./chunk-C4R4FQ56.js";import"./chunk-RMZHQTRW.js";import"./chunk-QWA6TH3W.js";import"./chunk-BNPYOZ6F.js";import"./chunk-QBD3TFEM.js";import"./chunk-CDDTFV25.js";import"./chunk-F6RJBIQB.js";import"./chunk-MVY7TQZZ.js";import"./chunk-PCUTL6HG.js";import"./chunk-ZW73VPRK.js";import"./chunk-7K532NO4.js";import"./chunk-EFJC4K57.js";import"./chunk-T77JSW6B.js";import"./chunk-3EKMDHVN.js";import"./chunk-XD775TAM.js";import"./chunk-DZKL3HUD.js";import"./chunk-EF5P4PA3.js";import"./chunk-CXWLGQOH.js";import"./chunk-SKIGAFFH.js";import"./chunk-JD33S6CN.js";import"./chunk-UIOJBS6Y.js";import"./chunk-CWGXSH4K.js";import"./chunk-GS2TUJ3L.js";import"./chunk-STTRPFNE.js";import"./chunk-QZKW5OTN.js";import"./chunk-L5UWETLS.js";import"./chunk-KNRPQR2I.js";import"./chunk-C5CWI56X.js";import"./chunk-536X35MP.js";import"./chunk-YRGQ72NV.js";import"./chunk-SFQSA75S.js";import"./chunk-WZDDPCN4.js";import"./chunk-Z2XKUWDE.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var re=`.dve-format-dialog.dve-compare-dialog {
	--office-dialog-width: min(590px, calc(100vw - 32px));
}
.dve-compare-dialog [hidden],
.dve-compare-dialog [role='status']:empty {
	display: none;
}
.dve-compare-options {
	display: grid;
	gap: 12px;
	min-width: 0;
	border: 0;
	padding: 0;
}
.dve-compare-options input[type='file'] {
	box-sizing: border-box;
	width: 100%;
}
.dve-compare-options p {
	margin: 0;
	color: var(--muted);
}
.dve-compare-dialog [role='status'] {
	white-space: pre-wrap;
	font-weight: 600;
}
.dve-compare-preview {
	border: 1px solid var(--line);
	padding: 12px;
	max-height: 40vh;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	overflow: auto;
	font-size: 14px;
	line-height: 1.55;
}
.dve-compare-preview ins {
	color: var(--blue);
}
.dve-compare-preview del {
	color: light-dark(#b42318, #ffa89d);
}
`,b={compareMoves:"Moves",compareComments:"Comments",compareFormatting:"Formatting",compareHeaders:"Headers and footers",compareFootnotes:"Footnotes and endnotes",compareTextBoxes:"Text boxes"},ae={headersAndFooters:b.compareHeaders,notes:b.compareFootnotes,comments:b.compareComments,textBoxes:b.compareTextBoxes,moves:b.compareMoves,paragraphFormatting:"Paragraph formatting",tableFormatting:"Table formatting",sections:"Sections"};function ie(t,p){let n=document.createElement("div");n.className="dve-compare-preview",n.tabIndex=0,n.setAttribute("role","region"),n.setAttribute("aria-label",u(p,"Body text preview"));for(let{kind:a,text:o}of $(t.model)){let l=document.createElement(a==="insert"?"ins":a==="delete"?"del":a==="formatChange"?"mark":"span");l.textContent=o.replaceAll("\xB6",`\xB6
`),n.append(l)}let r=document.createElement("div");if(r.append(n),t.notCompared.length){let a=document.createElement("p"),o=t.notCompared.map(l=>u(p,ae[l]));a.textContent=`${u(p,"Skipped or partly compared")}: ${o.join(", ")}`,r.append(a)}for(let a of t.warnings){let o=document.createElement("p");o.textContent=a,r.append(o)}return r}function ue(t){let p=t.element.shadowRoot?.querySelector(".dve-frame"),n=()=>!t.viewOptions.customization.hiddenActions.includes("compare-documents");if(!p||!n()||t.loading||p.querySelector(".dve-compare-dialog"))return;let{locale:r,loadGeneration:a}=t,o=K("Compare Documents","dve-format-dialog dve-compare-dialog"),l=document.createElement("style");l.textContent=re;let m=F([["original","Original document"],["revised","Revised document"],["both","Choose two files"]]);t.loaded?.encryptedSource&&(m.value="both",m.disabled=!0);function O(){let e=document.createElement("input");return e.type="file",e.accept=".docx",e}let S=O(),M=O(),T=w("Original document",S),z=w("Revised document",M),C=U();C.value=t.reviewAuthor,C.maxLength=255;let R=F([["word","Word level"],["character","Character level"]]),j=Object.entries(b).map(([e,c])=>{let{wrapper:i,input:h}=W(c);return h.checked=!0,{key:e,wrapper:i,input:h}}),G=document.createElement("p");G.textContent="Existing revisions are accepted in the comparison copy. Both source documents stay unchanged.";let v=document.createElement("fieldset");v.className="dve-compare-options",v.append(w("Use current document as",m),T,z,_(w("Label changes with",C),w("Show changes at",R)),X("Comparison settings",...j.map(({wrapper:e})=>e)),G);let s=document.createElement("p");s.setAttribute("role","status");let k=document.createElement("div"),g=x("Compare",!0),y=x("Download comparison",!0),H=x("Close"),D=x("Back");o.append(l,v,s,k,Q(D,g,y,H)),Y(o,r);let I=()=>{T.hidden=m.value==="original",z.hidden=m.value==="revised"};m.addEventListener("change",I),I();let B;function A(e){if(B=e,v.hidden=g.hidden=!!e,y.hidden=D.hidden=!e,k.replaceChildren(),s.textContent="",!e)return;let{insertions:c,deletions:i,formatChanges:h}=e.summary;s.textContent=N(r,"Insertions: {i}   Deletions: {d}   Formatting changes: {f}",{i:c,d:i,f:h}),k.append(ie(e,r)),y.focus()}let d=()=>{L(o,!1),o.remove()},f=()=>o.isConnected&&t.loadGeneration===a&&n();V(o,d),H.addEventListener("click",d),D.addEventListener("click",()=>{A(),g.focus()}),y.addEventListener("click",()=>{if(!f()||!B)return d();J(t.element,B.bytes,"Comparison.docx","openComparedDocument"),d()}),g.addEventListener("click",async()=>{if(!f())return d();let e=m.value==="original"?null:S.files?.[0],c=m.value==="revised"?null:M.files?.[0];if(![e,c].every(i=>i===null||i&&/\.docx$/iu.test(i.name))){s.textContent=u(r,"Choose an unencrypted DOCX file for each document.");return}v.disabled=g.disabled=!0,s.textContent=u(r,"Comparing documents\u2026");try{if((e===null||c===null)&&await t.pendingWordDesign,!f())return d();let i=E=>E?E.arrayBuffer():Z(t,P(t),"merged"),[h,ee]=await Promise.all([i(e),i(c)]);if(!f())return d();let te=await q(h,ee,{author:C.value.trim()||t.reviewAuthor,granularity:R.value==="character"?"character":"word",...Object.fromEntries(j.map(({key:E,input:oe})=>[E,oe.checked]))});if(!f())return d();A(te)}catch{if(!f())return d();s.textContent=u(r,"Unable to compare these documents. Check that both files are valid DOCX documents.")}finally{v.disabled=g.disabled=!1}}),A(),p.append(o),L(o,!0)}export{ue as openCompareDialog};
