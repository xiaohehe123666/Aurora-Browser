import{a as k}from"./chunk-KLC6ST7R.js";import"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import{t as x}from"./chunk-BIU4JXNC.js";import{B as y,z as h}from"./chunk-UGXM4JKO.js";import{g as b,h as g}from"./chunk-3YLHYR2I.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var z=`.office-local-object-picker {
	display: grid;
	min-inline-size: 0;
	justify-items: start;
	gap: var(--office-space-2);
	font: var(--office-font-size) / var(--office-line-height) var(--office-font);
	color: var(--office-foreground);
}

.office-local-object-picker > button {
	box-sizing: border-box;
	max-inline-size: 100%;
	min-block-size: var(--office-control-height-lg);
	padding: var(--office-space-1-5) var(--office-space-3-5);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: inherit;
	font-weight: var(--office-font-weight-medium);
	overflow-wrap: anywhere;
	cursor: pointer;
	touch-action: manipulation;
}

.office-local-object-picker > button:hover:not(:disabled) {
	background: var(--office-selected);
}

.office-local-object-picker > button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}

.office-local-object-picker > button:disabled {
	opacity: 0.55;
	cursor: not-allowed;
}

.office-local-object-picker > p {
	margin: 0;
	color: var(--office-muted-foreground);
}

.office-local-object-picker > [role='status'] {
	min-inline-size: 0;
	max-inline-size: 100%;
	overflow-wrap: anywhere;
}

.office-local-object-picker > [role='alert'] {
	color: var(--office-danger);
	overflow-wrap: anywhere;
}

.office-local-object-picker > :is([role='status'], [role='alert']):empty {
	position: absolute;
}

@media (pointer: coarse), (max-width: 767px) {
	.office-local-object-picker > button {
		min-block-size: var(--office-target-size-touch);
	}
}

@media (forced-colors: active) {
	.office-local-object-picker > button {
		border-color: ButtonText;
		background: ButtonFace;
		color: ButtonText;
	}

	.office-local-object-picker > button:focus-visible {
		outline-color: Highlight;
	}
}
`,L=x(z);function _(c,o,e,t=b){let i=c.ownerDocument,a=i.createElement("div");a.className="office-local-object-picker";let v=i.createElement("style");v.textContent=L;let l=i.createElement("button");l.type="button",l.textContent=e.browse;let r=i.createElement("input");r.type="file",r.hidden=!0,r.setAttribute("aria-label",e.browse),r.accept=o==="model3d"?".glb":".docx,.xlsx,.pptx",l.addEventListener("click",()=>r.click());let w=i.createElement("p");w.textContent=o==="model3d"?"GLB":"DOCX, XLSX, PPTX";let p=i.createElement("div");p.setAttribute("role","status");let f=i.createElement("div");return f.setAttribute("role","alert"),a.append(v,l,r,w,p,f),new Promise(m=>{let s=!1,n=k(c,a,()=>{E()},()=>{m(void 0),n.dialog.remove()});function d(){l.disabled=s,n.sync(e.heading,e.close,e.cancel,e.insert,!s&&!!r.files?.length)}async function E(){let u=r.files?.[0];if(!(!u||s)){s=!0,f.textContent="",d();try{if(u.size>t)throw new Error(e.error);let C=await B(i,u,o);n.dialog.open&&n.dialog.isConnected&&(m(C),n.dialog.close())}catch{f.textContent=e.error}finally{s=!1,d(),n.dialog.isConnected||m(void 0)}}}r.addEventListener("change",()=>{p.textContent=r.files?.[0]?.name??"",f.textContent="",d()}),d(),n.dialog.show()})}async function B(c,o,e){if(o.size<1||o.size>b)throw new Error("Invalid file size");let t=o.name.split(".").pop()?.toLowerCase()??"",i=await o.arrayBuffer();if(e==="model3d"){if(t!=="glb"||!y(new Uint8Array(i)))throw new Error("Expected a self-contained GLB 2.0 model");return{kind:e,name:o.name,bytes:i,mime:h,preview:j(c,"GLB")}}let a=await g(i,t);return{kind:e,name:o.name,bytes:i,format:a,preview:j(c,a.extension.toUpperCase())}}function P(c){let o=atob(c.preview.slice(22));return Uint8Array.from(o,e=>e.charCodeAt(0))}function j(c,o){let e=c.createElement("canvas");e.width=160,e.height=160;let t=e.getContext("2d");if(!t)throw new Error("Could not render object preview");return t.fillStyle="#f1f5f9",t.fillRect(18,12,124,136),t.strokeStyle="#334155",t.lineWidth=3,t.strokeRect(18,12,124,136),t.fillStyle="#334155",t.font="bold 24px sans-serif",t.textAlign="center",t.fillText(o,80,88,110),e.toDataURL("image/png")}export{P as localObjectIconBytes,_ as pickLocalModelObject};
