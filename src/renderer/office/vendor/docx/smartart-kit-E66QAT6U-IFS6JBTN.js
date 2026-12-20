import{a as Fe,b as Ee,d as Le}from"./chunk-XNETM5MP.js";import{a as L}from"./chunk-U5OV2DB3.js";import{c as A}from"./chunk-USH2O3YM.js";import{b as I}from"./chunk-LPZKCEYM.js";import{b as $e,c as we,d as V,e as Se,f as Ae}from"./chunk-RICNJNTQ.js";import{i as K}from"./chunk-XFTB44XO.js";import{c as xe}from"./chunk-RWJIKQ6D.js";import"./chunk-OJVHUIDS.js";import"./chunk-ZQYAMGNG.js";import"./chunk-35X6SMGT.js";import"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import"./chunk-NGSZAH5R.js";import"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import{c as le}from"./chunk-7LYZKZJY.js";import"./chunk-VOIQKSCG.js";import"./chunk-YM7UXCB6.js";import"./chunk-DEWDVMZ7.js";import{i as h,m as x,q as W,u as H,y as X}from"./chunk-BIU4JXNC.js";import{a as E}from"./chunk-TUOMM3BY.js";import{c as ye,d as w,e as be}from"./chunk-ZBZHSMGR.js";import"./chunk-4KSOS27X.js";import{Db as ne,Eb as de,Gb as ce,Hb as N,Ib as fe,Jb as he,Kb as pe,Lb as ue,Mb as G,Rb as me,Sb as ge,Tb as ve}from"./chunk-WXD34PVO.js";import{Rd as te,Sd as ie,j as M,o as j}from"./chunk-GXX7XH7D.js";import"./chunk-ND6NYEFI.js";import"./chunk-KNDHACIF.js";import{y as q}from"./chunk-UGXM4JKO.js";import{h as re,i as B,j as ae,k as oe,l as se}from"./chunk-AWIQRTHJ.js";import"./chunk-3DZJH4D6.js";import"./chunk-N6LMABSS.js";import"./chunk-3YLHYR2I.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-CV6IV3W3.js";import"./chunk-3O4EO7UK.js";import"./chunk-GO7J2FPZ.js";import"./chunk-CV5QS2TQ.js";import"./chunk-KZAKTJS7.js";import"./chunk-I4ITMZTJ.js";import"./chunk-6ZRXYVHG.js";import"./chunk-LLNBCWLL.js";import"./chunk-N5H3AG2A.js";import"./chunk-AGQOVVXU.js";import"./chunk-N7UI7UCV.js";import"./chunk-Y7JIBYUK.js";import"./chunk-DSU7TCLB.js";import"./chunk-C4R4FQ56.js";import"./chunk-RMZHQTRW.js";import"./chunk-QWA6TH3W.js";import"./chunk-BNPYOZ6F.js";import"./chunk-QBD3TFEM.js";import"./chunk-CDDTFV25.js";import"./chunk-F6RJBIQB.js";import"./chunk-MVY7TQZZ.js";import"./chunk-PCUTL6HG.js";import"./chunk-ZW73VPRK.js";import"./chunk-7K532NO4.js";import"./chunk-EFJC4K57.js";import"./chunk-T77JSW6B.js";import"./chunk-3EKMDHVN.js";import"./chunk-XD775TAM.js";import"./chunk-DZKL3HUD.js";import"./chunk-EF5P4PA3.js";import"./chunk-CXWLGQOH.js";import"./chunk-SKIGAFFH.js";import"./chunk-JD33S6CN.js";import"./chunk-UIOJBS6Y.js";import"./chunk-CWGXSH4K.js";import"./chunk-GS2TUJ3L.js";import"./chunk-STTRPFNE.js";import"./chunk-QZKW5OTN.js";import"./chunk-L5UWETLS.js";import"./chunk-KNRPQR2I.js";import"./chunk-C5CWI56X.js";import"./chunk-536X35MP.js";import"./chunk-YRGQ72NV.js";import"./chunk-SFQSA75S.js";import"./chunk-WZDDPCN4.js";import"./chunk-Z2XKUWDE.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var g=e=>String(Math.round(e*100)/100),m=(e,t,i,r,o,a=1.5)=>`<rect x="${g(e)}" y="${g(t)}" width="${g(i)}" height="${g(r)}" rx="${a}" fill="${o}"/>`,u=(e,t,i,r,o=1)=>`<circle cx="${g(e)}" cy="${g(t)}" r="${g(i)}" fill="${r}" fill-opacity="${o}"/>`,C=(e,t)=>`<polygon points="${e.map(([i,r])=>`${g(i)},${g(r)}`).join(" ")}" fill="${t}"/>`,R=(e,t,i,r,o)=>`<path d="M${g(e)} ${g(t)}L${g(i)} ${g(r)}" stroke="${o}" stroke-width="1" fill="none"/>`,Y={list:(e,t,i)=>[0,1,2].map(r=>m(6,5+r*(i-10)*.36,t-12,(i-10)*.26,e)).join(""),process:(e,t,i)=>[0,1,2].map(r=>m(4+r*((t-8)/3),i*.3,(t-8)/3-4,i*.4,e)).join(""),cycle:(e,t,i)=>[[t/2,8],[t-14,i/2],[t/2,i-8],[14,i/2]].map(([r,o])=>u(r,o,5,e)).join(""),hierarchy:(e,t)=>m(t/2-9,4,18,8,e)+R(t/2,12,t/2,18,e)+R(14,18,t-14,18,e)+m(6,19,18,8,e)+m(t-24,19,18,8,e),relationship:(e,t,i)=>u(t*.32,i/2,9,e)+u(t*.68,i/2,9,e)+R(t*.32+9,i/2,t*.68-9,i/2,"#FFFFFF"),matrix:(e,t)=>[0,1,2,3].map(i=>m(10+i%2*((t-20)/2),5+Math.floor(i/2)*14,(t-20)/2-3,11,e)).join(""),pyramid:(e,t,i)=>C([[t/2,4],[t/2+6,13],[t/2-6,13]],e)+C([[t/2-7,15],[t/2+7,15],[t/2+13,24],[t/2-13,24]],e)+C([[t/2-14,26],[t/2+14,26],[t/2+20,i-4],[t/2-20,i-4]],e),funnel:(e,t)=>[0,1,2].map(i=>{let r=20-i*6;return C([[t/2-r,5+i*9],[t/2+r,5+i*9],[t/2+r-4,12+i*9],[t/2-r+4,12+i*9]],e)}).join(""),target:(e,t,i)=>u(t/2,i/2,14,e,.35)+u(t/2,i/2,9,e,.6)+u(t/2,i/2,4,e),gear:(e,t,i)=>u(t*.38,i*.55,9,e)+u(t*.38,i*.55,3,"#FFFFFF")+u(t*.66,i*.36,6,e)+u(t*.66,i*.36,2,"#FFFFFF"),venn:(e,t,i)=>u(t*.38,i*.42,10,e,.55)+u(t*.62,i*.42,10,e,.55)+u(t*.5,i*.64,10,e,.55),timeline:(e,t,i)=>R(5,i/2,t-5,i/2,e)+[0,1,2].map(r=>u(12+r*((t-24)/2),i/2,3.5,e)).join("")+[0,1,2].map(r=>m(7+r*((t-24)/2),r%2?i/2+6:5,10,7,e)).join(""),chevron:(e,t,i)=>[0,1,2].map(r=>{let o=4+r*((t-8)/3),a=(t-8)/3;return C([[o,i*.3],[o+a-5,i*.3],[o+a,i/2],[o+a-5,i*.7],[o,i*.7],[o+5,i/2]],e)}).join(""),bending:(e,t,i)=>m(5,5,14,9,e)+m(t/2-7,5,14,9,e)+m(t-19,5,14,9,e)+m(t-19,i-14,14,9,e)+m(t/2-7,i-14,14,9,e)};function Be(e,t,i){let r=E(t,"#4472C4"),o=(Object.hasOwn(Y,e)?Y[e]:void 0)??Y.process,a=m(0,0,i.width,i.height,"#FFFFFF",0);return q(i.width,i.height,"",a+o(r,i.width,i.height))}var qe=`:host {
	display: grid;
	grid-template-columns: minmax(
			calc(var(--office-space-6) * 5),
			calc(var(--office-space-4) * 10)
		) minmax(0, 1fr) minmax(calc(var(--office-space-4) * 10), calc(var(--office-space-5) * 11));
	gap: var(--office-space-3);
	min-height: calc(var(--office-space-5) * 14);
	font-family: var(--office-font);
	font-size: var(--office-font-size);
	color: var(--office-foreground);
}
[hidden] {
	display: none !important;
}
.categories {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
	padding-right: var(--office-space-2);
	border-right: var(--office-border-width) solid var(--office-border);
}
.category {
	min-height: var(--office-control-height-md);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: left;
	cursor: pointer;
}
.category:hover {
	background: var(--office-surface);
}
.category[aria-pressed='true'] {
	background: var(--office-selected);
	border-color: var(--office-accent);
}
.layouts {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	align-content: start;
	gap: var(--office-space-2);
	max-height: calc(var(--office-space-6) * 15);
	overflow-y: auto;
	padding: var(--office-space-1);
}
.layout {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: var(--office-space-1);
	padding: var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.layout:hover {
	background: var(--office-surface);
}
.layout[aria-selected='true'] {
	border-color: var(--office-accent);
	background: var(--office-selected);
}
.tile {
	display: flex;
	align-items: center;
	justify-content: center;
	width: calc(var(--office-space-4) * 4);
	height: calc(var(--office-space-5) * 2);
	overflow: hidden;
	pointer-events: none;
}
.tile > * {
	max-width: 100%;
	max-height: 100%;
}
.name {
	font-size: var(--office-font-size-2xs);
	line-height: 1.2;
	text-align: center;
}
.details {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-2);
	min-width: 0;
}
.preview {
	display: flex;
	align-items: center;
	justify-content: center;
	aspect-ratio: 200 / 125;
	overflow: hidden;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
}
.preview > * {
	max-width: 100%;
	max-height: 100%;
}
.title {
	margin: 0;
	font-size: var(--office-font-size);
	font-weight: 600;
}
.description {
	margin: 0;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
}
.items {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
}
.items > span {
	font-size: var(--office-font-size-sm);
	color: var(--office-muted-foreground);
}
textarea {
	box-sizing: border-box;
	width: 100%;
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: inherit;
	font: inherit;
	resize: vertical;
}
button:focus-visible,
textarea:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: 0;
}
@media (max-width: 40em) {
	:host {
		grid-template-columns: minmax(0, 1fr);
	}
	.categories {
		flex-direction: row;
		flex-wrap: wrap;
		padding-right: 0;
		border-right: 0;
	}
}
@media (forced-colors: active) {
	.category[aria-pressed='true'],
	.layout[aria-selected='true'] {
		border-color: Highlight;
		outline: var(--office-focus-width) solid Highlight;
	}
}
`,Te={categories:"SmartArt categories",layouts:"SmartArt layouts",items:"Items (one per line)"},Ge={width:64,height:40},We={width:200,height:125},ke=3,He=(e,t)=>e.length===t.length&&e.every((i,r)=>i===t[r]),Xe=class extends X{static styles=H(qe);static properties={itemsEditor:{type:Boolean,attribute:"items-editor"},accent:{type:String}};categoryList=[];layoutList=[];text=Te;draw;shown="";choice={layout:"",items:[]};previews=new Map;constructor(){super(),this.itemsEditor=!1,this.accent=null}get categories(){return this.categoryList}set categories(e){this.categoryList=e,e.some(t=>t.id===this.shown)||this.showCategory(e[0]?.id),this.requestUpdate("categories")}get layouts(){return this.layoutList}set layouts(e){this.layoutList=e,this.previews.clear(),e.some(t=>t.id===this.choice.layout)||this.showCategory(this.shown),this.requestUpdate("layouts")}get labels(){return this.text}set labels(e){this.text={...Te,...e},this.requestUpdate("labels")}get drawPreview(){return this.draw}set drawPreview(e){this.draw=e,this.previews.clear(),this.requestUpdate("drawPreview")}get category(){return this.shown}set category(e){this.showCategory(e),this.requestUpdate("category")}get value(){let e=this.choice.items.map(t=>t.trim()).filter(Boolean);return{layout:this.choice.layout,items:e}}set value(e){this.choice={layout:e.layout,items:[...e.items]};let t=this.layoutList.find(i=>i.id===e.layout);t&&(this.shown=t.category),this.requestUpdate("value")}showCategory(e){if(this.shown=e??"",this.layoutList.find(i=>i.id===this.choice.layout)?.category===this.shown)return;let t=this.layoutList.find(i=>i.category===this.shown);this.choice={layout:t?.id??"",items:[...t?.defaultItems??[]]}}pick(e){let t=this.layoutList.find(r=>r.id===this.choice.layout),i=t&&!He(this.choice.items,t.defaultItems??[]);this.choice={layout:e.id,items:i?this.choice.items:[...e.defaultItems??[]]},this.requestUpdate("value"),this.fire("office-smartart-change",this.value)}chooseCategory(e){let t=this.choice.layout;this.showCategory(e),this.requestUpdate("category"),this.choice.layout!==t&&this.fire("office-smartart-change",this.value)}visible(){return this.layoutList.filter(e=>e.category===this.shown)}onTileKey(e,t){let i=this.visible(),r={ArrowRight:1,ArrowLeft:-1,ArrowDown:ke,ArrowUp:-ke},o;if(e.key in r)o=Math.min(i.length-1,Math.max(0,t+r[e.key]));else if(e.key==="Home")o=0;else if(e.key==="End")o=i.length-1;else if(e.key==="Enter"){e.preventDefault(),this.fire("office-smartart-activate",this.value);return}let a=o===void 0?void 0:i[o];a&&(e.preventDefault(),this.pick(a),[...this.renderRoot.querySelectorAll("[data-layout]")].find(s=>s.dataset.layout===a.id)?.focus())}preview(e,t){let i=`${t?"t":"p"}:${e.id}`;if(this.previews.has(i))return this.previews.get(i)??null;let r=t?Ge:We,o;try{o=this.draw?.(e,r,t)}catch{o=void 0}let a=o??Be(e.family??e.category,this.accent??void 0,r),s=typeof a=="string"?xe(this.ownerDocument,a):a;return this.previews.set(i,s),s}render(){let e=this.text,t=this.visible(),i=this.layoutList.find(a=>a.id===this.choice.layout),r=this.categoryList.find(a=>a.id===this.shown),o=t.some(a=>a.id===this.choice.layout)?this.choice.layout:t[0]?.id;return h`<nav class="categories" aria-label=${e.categories}
				>${this.categoryList.map(a=>h`<button
							type="button"
							class="category"
							data-category=${a.id}
							aria-pressed=${a.id===this.shown?"true":"false"}
							@click=${()=>this.chooseCategory(a.id)}
							>${a.label}</button
						>`)}</nav
			><div class="layouts" role="listbox" aria-label=${e.layouts}
				>${t.map((a,s)=>h`<button
							type="button"
							class="layout"
							role="option"
							data-layout=${a.id}
							title=${a.label}
							aria-selected=${a.id===this.choice.layout?"true":"false"}
							tabindex=${a.id===o?"0":"-1"}
							@click=${()=>this.pick(a)}
							@dblclick=${()=>{this.pick(a),this.fire("office-smartart-activate",this.value)}}
							@keydown=${l=>this.onTileKey(l,s)}
							><span class="tile" aria-hidden="true">${this.preview(a,!0)??x}</span
							><span class="name">${a.label}</span></button
						>`)}</div
			><div class="details" aria-live="polite"
				>${i?h`<div class="preview" aria-hidden="true"
									>${this.preview(i,!1)??x}</div
								><h3 class="title">${i.label}</h3
								>${r?.description?h`<p class="description">${r.description}</p>`:x}`:x}${this.itemsEditor?h`<label class="items"
								><span>${e.items}</span
								><textarea
									data-key="items"
									rows="5"
									aria-label=${e.items}
									.value=${this.choice.items.join(`
`)}
									@input=${a=>{let s=a.target.value;this.choice={...this.choice,items:s.split(`
`)},this.fire("office-smartart-change",this.value)}}
								></textarea>
							</label>`:x}</div
			>`}},Ie=W("office-ui-smartart-picker",()=>Xe),Ke=`:host {
	display: flex;
	flex-direction: column;
	min-width: calc(var(--office-space-6) * 8);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font-family: var(--office-font);
	font-size: var(--office-font-size);
	box-shadow: var(--office-shadow);
}
[hidden] {
	display: none !important;
}
.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-2);
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.title {
	font-weight: var(--office-font-weight-bold);
}
.close {
	min-width: var(--office-control-height-xs);
	min-height: var(--office-control-height-xs);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.close:hover {
	background: var(--office-surface);
}
.close:focus-visible,
.append:focus-visible,
.tool:focus-visible,
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-width) * -1);
}
.outline {
	margin: 0;
	padding: var(--office-space-2);
	list-style: none;
	overflow-y: auto;
	max-height: calc(var(--office-space-6) * 10);
}
.line {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-2);
	padding-inline-start: calc(var(--level, 0) * var(--office-space-5));
}
.bullet {
	flex: none;
	width: calc(var(--office-space-1) * 1.5);
	height: calc(var(--office-space-1) * 1.5);
	border-radius: var(--office-radius-full);
	background: var(--office-foreground);
}
input {
	flex: 1;
	min-width: 0;
	min-height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
}
input:hover {
	border-color: var(--office-border);
}
.line[aria-selected='true'] input {
	background: var(--office-selected);
}
input::placeholder {
	color: var(--office-muted-foreground);
}
.empty {
	margin: 0;
	padding: var(--office-space-3);
	color: var(--office-muted-foreground);
}
.marker {
	flex: none;
	min-width: var(--office-space-3);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
	text-align: center;
}
.append,
.tool {
	min-height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.append {
	margin-inline-start: auto;
	border-color: var(--office-border);
}
.append:hover:not(:disabled),
.tool:hover:not(:disabled) {
	background: var(--office-background);
	border-color: var(--office-border);
}
.append:disabled,
.tool:disabled,
input:disabled {
	opacity: 0.45;
	cursor: not-allowed;
}
.tools,
.styles {
	display: flex;
	flex: none;
	align-items: center;
	gap: var(--office-space-1);
}
.styles {
	flex-basis: 100%;
	padding-inline-start: var(--office-space-5);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.swatch {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1);
}
.swatch input {
	flex: none;
	width: var(--office-space-5);
	min-height: 0;
	height: var(--office-space-4);
	padding: 0;
	border-color: var(--office-border);
	cursor: pointer;
}
.toggle.bold {
	font-weight: var(--office-font-weight-bold);
}
.toggle.italic {
	font-style: italic;
}
.toggle[aria-pressed='true'] {
	border-color: var(--office-accent);
	background: var(--office-selected);
}
.note {
	margin: 0;
	padding: 0 var(--office-space-2) var(--office-space-2);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}

/* Forced colours: selected, current and pressed states keep a system highlight. */
@media (forced-colors: active) {
	.line[aria-selected='true'] input,
	.toggle[aria-pressed='true'] {
		forced-color-adjust: none;
		border-color: Highlight;
		background: Highlight;
		color: HighlightText;
	}
}
`,Ve="#4472c4",Ye="#ffffff";function ze(e,t,i,r,o){let a=e.canRemove!==!1,s=(l,n,d,f,c,p=n)=>h`<button
			type="button"
			class=${`tool ${l}`}
			aria-label=${`${n}: ${t}`}
			title=${p}
			?disabled=${r||f}
			@click=${c}
			>${d}</button
		>`;return h`<span class="tools"
		>${s("move-up",i.moveUp,"\u2191",e.canMoveUp===!1,()=>o("office-smartart-node-move",{id:e.id,direction:-1}))}${s("move-down",i.moveDown,"\u2193",e.canMoveDown===!1,()=>o("office-smartart-node-move",{id:e.id,direction:1}))}${e.canAddChild===!1?x:s("add-child",i.addChild,"+",!1,()=>o("office-smartart-node-add-child",{id:e.id}))}${s("remove",i.remove,"\xD7",!a,()=>o("office-smartart-node-remove",{id:e.id}),a?i.remove:i.removeUnavailable)}</span
	>`}function Je(e,t,i,r,o){let a=e.style??{},s=d=>o("office-smartart-node-style",{id:e.id,style:d}),l=(d,f,c,p)=>h`<label class=${`swatch ${d}`}
			><span>${f}</span
			><input
				type="color"
				aria-label=${`${f}: ${t}`}
				.value=${c}
				?disabled=${r}
				@change=${b=>s({[p]:b.target.value})}
		/></label>`,n=(d,f,c,p)=>h`<button
			type="button"
			class=${`tool toggle ${d}`}
			aria-label=${`${f}: ${t}`}
			aria-pressed=${a[p]?"true":"false"}
			title=${f}
			?disabled=${r}
			@click=${()=>s({[p]:!a[p]})}
			>${c}</button
		>`;return h`<span class="styles" role="group" aria-label=${t}
		>${l("fill",i.fill,a.fillColor??e.inheritedFillColor??Ve,"fillColor")}${l("font",i.fontColor,a.fontColor??Ye,"fontColor")}${n("bold",i.bold,"B","bold")}${n("italic",i.italic,"I","italic")}</span
	>`}var De={title:"Type your text here",placeholder:"[Text]",close:"Close",outline:"SmartArt text",empty:"This diagram has no shapes with text.",add:"Add shape",moveUp:"Move up",moveDown:"Move down",addChild:"Add sub-item",remove:"Remove",removeUnavailable:"The layout needs this shape",fill:"Fill",fontColor:"Text",bold:"Bold",italic:"Italic"},Qe=class extends X{static styles=H(Ke);static properties={closable:{type:Boolean},selected:{type:String},disabled:{type:Boolean},tools:{type:Boolean},appendDisabled:{type:Boolean,attribute:"append-disabled"}};list=[];text=De;hints=[];focusPending=!1;focusWithin=!1;constructor(){super(),this.closable=!1,this.selected=null,this.disabled=!1,this.tools=!1,this.appendDisabled=!1,this.addEventListener("focusin",()=>this.focusWithin=!0),this.addEventListener("focusout",()=>this.focusWithin=!1)}get notes(){return this.hints}set notes(e){this.hints=e,this.requestUpdate("notes")}get nodes(){return this.list}set nodes(e){this.list=e,this.requestUpdate("nodes")}get labels(){return this.text}set labels(e){this.text={...De,...e},this.requestUpdate("labels")}focusSelected(){let e=this.inputs();(e.find(t=>t.dataset.node===this.selected)??e[0])?.focus()}inputs(){return[...this.renderRoot.querySelectorAll("input[data-node]")]}onKey(e,t,i){let r=e.target;if(this.disabled)return;let o=a=>{e.preventDefault(),this.focusPending=!0,this.fire(a,{id:t.id})};if(e.key==="Enter")o("office-smartart-node-add");else if(e.key==="Tab")o(e.shiftKey?"office-smartart-node-promote":"office-smartart-node-demote");else if((e.key==="Backspace"||e.key==="Delete")&&r.value===""&&t.canRemove!==!1)o("office-smartart-node-remove");else if(e.key==="ArrowUp"||e.key==="ArrowDown"){let a=this.inputs()[i+(e.key==="ArrowUp"?-1:1)];if(!a)return;e.preventDefault(),a.focus()}}updated(e){let t=new Map(this.list.map(i=>[i.id,i]));for(let i of this.inputs()){let r=t.get(i.dataset.node??"")?.text??"";i.value!==r&&(i.value=r)}(this.focusPending||this.focusWithin)&&(e.has("selected")||e.has("nodes"))&&(this.focusPending=!1,this.inputs().find(i=>i.dataset.node===this.selected)?.focus())}render(){let e=this.text,t=(i,r)=>this.fire(i,r);return h`<div class="header"
				><span class="title">${e.title}</span>${this.tools?h`<button
								type="button"
								class="append"
								?disabled=${this.disabled||this.appendDisabled}
								@click=${()=>this.fire("office-smartart-node-append",{})}
								>${e.add}</button
							>`:x}${this.closable?h`<button
								type="button"
								class="close"
								aria-label=${e.close}
								title=${e.close}
								@click=${()=>this.fire("office-smartart-text-pane-close",{})}
								>×</button
							>`:x}</div
			>${this.list.length===0?h`<p class="empty">${e.empty}</p>`:h`<ul class="outline" role="tree" aria-label=${e.outline}
							>${this.list.map((i,r)=>{let o=i.label??(i.text||e.placeholder);return h`<li
									class="line"
									role="treeitem"
									aria-level=${String(i.level+1)}
									aria-selected=${i.id===this.selected?"true":"false"}
									style="--level: ${i.level}"
									>${i.marker===void 0?h`<span class="bullet" aria-hidden="true"></span>`:h`<span class="marker" aria-hidden="true">${i.marker}</span>`}<input
										type="text"
										data-node=${i.id}
										data-testid="smartart-node-text"
										placeholder=${e.placeholder}
										aria-label=${o}
										?disabled=${this.disabled}
										@focus=${()=>{this.selected!==i.id&&(this.selected=i.id,this.fire("office-smartart-node-select",{id:i.id}))}}
										@input=${a=>this.fire("office-smartart-text-change",{id:i.id,text:a.target.value})}
										@keydown=${a=>this.onKey(a,i,r)}
									/>${this.tools?[ze(i,o,e,this.disabled,t),Je(i,o,e,this.disabled,t)]:x}</li
								>`})}</ul
						>`}${this.hints.map(i=>h`<p class="note" role="note">${i}</p>`)}`}},Ze=W("office-ui-smartart-text-pane",()=>Qe),O={dk1:"#000000",lt1:"#FFFFFF",dk2:"#44546A",lt2:"#E7E6E6",accent1:"#4472C4",accent2:"#ED7D31",accent3:"#A5A5A5",accent4:"#FFC000",accent5:"#5B9BD5",accent6:"#70AD47"},y=e=>String(Math.round(e*100)/100);function z(e){let t=e.replace("#",""),i=t.length===3?[...t].map(o=>o+o).join(""):t.slice(0,6),r=Number.parseInt(i,16);return Number.isNaN(r)?[68,114,196]:[r>>16,r>>8&255,r&255]}var Ce=e=>`#${e.map(t=>Math.round(Math.min(255,Math.max(0,t))).toString(16).padStart(2,"0")).join("")}`;function et(e,t=0){let i=z(e);return Ce(i.map(r=>t<0?r*(1+t):r+(255-r)*t))}function tt(e,t,i){let[r,o]=[z(e),z(t)];return Ce(r.map((a,s)=>a+((o[s]??a)-a)*i))}var J=(e,t)=>E(e[t]??O[t],O.accent1);function it(e,t,i=3){let{fills:r,tones:o,mode:a}=e.preview,s=r.map((l,n)=>et(J(t,l),o?.[n]));return s.length?Array.from({length:Math.max(1,i)},(l,n)=>{if(a==="span"&&s.length>1){let d=(i>1?n/(i-1):0)*(s.length-1),f=Math.floor(d);return tt(s[f],s[Math.min(f+1,s.length-1)],d-f)}return a==="cycle"?s[n%s.length]:s[Math.min(n,s.length-1)]}):[J(t,"accent1")]}function _e(e,t,i){let r=`sad-${e}`.replace(/[^\w-]/gu,"_"),o=4,a=4,s=(i.width-o*2-a*2)/3,l=i.height*.46,n=(i.height-l)/2,d="",f="";if(t.effect>0){let $=Math.min(t.effect,3);d+=`<filter id="${r}-s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="${y(.5*$)}" stdDeviation="${y(.4*$)}" flood-color="#000000" flood-opacity="${y(.15+.1*$)}"/></filter>`,f=` filter="url(#${r}-s)"`}t.bevel&&(d+=`<linearGradient id="${r}-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.2"/></linearGradient>`);let c=[0,1,2].map($=>{let v=o+$*(s+a),_=E(t.fills[$%t.fills.length],O.accent1),k=`x="${y(v)}" y="${y(n)}" width="${y(s)}" height="${y(l)}" rx="${y(Math.min(s,l)*.12)}"`,F=`<rect ${k} fill="${_}" fill-opacity="${y(t.opacity)}" stroke="${E(t.line,"#FFFFFF")}" stroke-width="${y(t.lineWidth)}"${f}/>`;return t.bevel?`${F}<rect ${k} fill="url(#${r}-b)"/>`:F}),p=t.spatial?`<g transform="translate(0 ${y(i.height*.08)}) skewY(-6)">${c.join("")}</g>`:c.join(""),b=`<rect x="0" y="0" width="${i.width}" height="${i.height}" fill="#FFFFFF"/>`;return q(i.width,i.height,d,b+p)}function rt(e,t,i){let r=J(t,e.preview.line),o=e.preview.line!=="lt1";return _e(e.id,{fills:it(e,t),line:r,lineWidth:o?1.5:.75,opacity:e.preview.transparent?.6:1,effect:0,bevel:!1,spatial:!1},i)}function at(e,t,i){let{line:r,effect:o,bevel:a,camera:s}=e.preview;return _e(e.id,{fills:[E(t,O.accent1)],line:"#FFFFFF",lineWidth:r>=3?1.75:r>0?.75:0,opacity:1,effect:o,bevel:a===!0,spatial:s!==void 0},i)}var T={width:56,height:36},Me=e=>e;function Ne(e,t,i=Me){let r=G("colors",t);return{id:"smartArtColors",label:i("Change Colors"),sections:fe.map(o=>({title:i(o.title),columns:5,tileWidth:T.width,tileHeight:T.height,items:ne.filter(a=>a.category===o.id).map(a=>({id:a.id,label:i(a.name),applied:a.id===r,preview:rt(a,e,T)}))}))}}function Re(e,t,i=Me){let r=G("style",t);return{id:"smartArtStyles",label:i("SmartArt Styles"),sections:he.map(o=>({title:i(o.title),columns:5,tileWidth:T.width,tileHeight:T.height,items:de.filter(a=>a.category===o.id).map(a=>({id:a.id,label:i(a.name),applied:a.id===r,preview:at(a,e,T)}))}))}}var Oe=class{constructor(e,t,i,r){this.host=t;let o=e.defaultView?.customElements;Ze(o),r&&o?.upgrade(r),this.pane=r??e.createElement("office-ui-smartart-text-pane"),this.pane.className=i,this.pane.closable=!0,this.pane.hidden=!0,this.pane.addEventListener("office-smartart-text-change",s=>{let{id:l,text:n}=s.detail;t.setText(l,n)});let a=(s,l)=>this.pane.addEventListener(s,n=>{let{id:d}=n.detail;this.current=d,this.apply(l(d))});a("office-smartart-node-add",s=>({kind:"add",position:"after",nodeId:s})),a("office-smartart-node-promote",s=>({kind:"promote",nodeId:s})),a("office-smartart-node-demote",s=>({kind:"demote",nodeId:s})),this.pane.addEventListener("office-smartart-node-remove",s=>{let{id:l}=s.detail,n=this.pane.nodes,d=n.findIndex(f=>f.id===l);this.current=n[d-1]?.id??n[d+1]?.id??null,this.apply({kind:"remove",nodeId:l})}),this.pane.addEventListener("office-smartart-node-select",s=>{this.current=s.detail.id}),this.pane.addEventListener("office-smartart-text-pane-close",()=>this.setOpen(!1))}host;pane;paneOpen=!1;current=null;get open(){return this.paneOpen}setOpen(e){this.paneOpen!==e&&(this.paneOpen=e,this.sync(),this.host.toggled(e),e&&this.pane.focusSelected())}select(e){this.current=e,this.sync()}currentNode(){let e=this.host.nodes();if(e)return this.current&&e.some(t=>t.id===this.current)?this.current:e.at(-1)?.id}runCommand(e){if(!this.host.nodes())return!1;let t=me(e,this.currentNode());return t?(this.apply(t),!0):!1}apply(e){let t=this.host.edit(e);t&&(this.current=t),this.sync()}sync(){let e=this.host.nodes();if(this.pane.hidden=!this.paneOpen||!e,!e)return;this.pane.nodes=ge(e);let t=this.currentNode()??null;this.pane.selected!==t&&(this.pane.selected=t)}setLabels(e){this.pane.labels={title:e("Type your text here"),placeholder:e("[Text]"),close:e("Close"),outline:e("SmartArt text"),empty:e("This diagram has no shapes with text.")}}reset(){this.current=null,this.paneOpen=!1,this.sync()}};function ee(e,t,i){let r=e.state.doc.nodeAt(t);if(!e.editable||!r||r.type!==I.nodes.image)return!1;let o=e.state.tr.setNodeMarkup(t,void 0,{...r.attrs,diagram:JSON.stringify(i)});return e.dispatch(j(o.setSelection(M.create(o.doc,t)))),!0}function ot(e,t){let i=A(e.state);if(!i||!e.editable)return;let r=B(i.diagram,t);if(r.changed)return ee(e,i.pos,r.diagram),r.nodeId??""}function st(e,t,i){let r=A(e.state);if(!r||!e.editable)return!1;let o=B(r.diagram,{kind:"text",nodeId:t,text:i});if(!o.changed)return!1;let a=e.state.doc.nodeAt(r.pos);if(!a)return!1;let s=e.state.tr.setNodeMarkup(r.pos,void 0,{...a.attrs,diagram:JSON.stringify(o.diagram)});return e.dispatch(s.setSelection(M.create(s.doc,r.pos))),!0}function lt(e,t){if(!e.editable||!t.diagram)return!1;let i=I.nodes.image.create({relId:"",partName:"",contentType:t.contentType,widthPx:t.widthPx,heightPx:t.heightPx,anchored:!1,unsupported:"SmartArt",diagram:JSON.stringify(t.diagram)}),r=e.state.tr.replaceSelectionWith(i,!1),o=r.mapping.map(e.state.selection.from,-1),a=r.doc.nodeAt(o)?.type===I.nodes.image?o:o-1;return r.doc.nodeAt(a)?.type===I.nodes.image&&r.setSelection(M.create(r.doc,a)),e.dispatch(j(r.scrollIntoView())),!0}function nt(e,t=Le()){Ie();let i=document.createElement("office-ui-smartart-picker");i.className="dve-smartart-picker";let r=K("Cancel"),o=K("OK",!0);t.append(i,$e(r,o));let a="en",s,l=c=>w(a,c),n=()=>{i.labels={categories:l("SmartArt categories"),layouts:l("SmartArt layouts")},i.categories=ce.map(c=>({id:c.id,label:l(`smartart.category.${c.id}`),description:l(`smartart.description.${c.id}`)})),i.layouts=N.map(c=>({id:c.layout,category:c.category,label:l(`smartart.layout.${c.layout}`),family:c.family}))},d=()=>{V(t,!1),e()},f=()=>{let c=N.find(b=>b.layout===i.value.layout),p=s;d(),c&&p&&p(c)};return r.addEventListener("click",d),o.addEventListener("click",f),i.addEventListener("office-smartart-activate",f),Se(t,d),{element:t,get isOpen(){return we(t)},open(c,p){s=c,n(),Ae(t,a);let b=N[0]?.layout??"";i.value={layout:p??b,items:[]},V(t,!0),i.shadowRoot?.querySelector('[role="option"][tabindex="0"]')?.focus()},close:d,setLocale(c){a=c}}}var Q={width:576,height:336},dt=0,P=e=>({bytes:new TextEncoder().encode(e),contentType:"application/xml"}),Rt=class{constructor(e,t={}){this.host=e,this.dialog=nt(()=>L(e.view()),t.dialog),this.text=new Oe(document,{nodes:()=>{let i=e.view();return i?A(i.state)?.diagram.nodes:void 0},edit:i=>{let r=e.view(),o=r?ot(r,i):void 0;return this.refocus&&L(r),o},setText:(i,r)=>{let o=e.view();o&&st(o,i,r)},toggled:i=>{e.refresh(),i||L(e.view())}},"dve-smartart-text-pane",t.pane)}host;dialog;text;locale="en";refocus=!1;get pane(){return this.text.pane}get textPaneOpen(){return this.text.open}handle(e){if(e.type==="smartArtFormat"){let t=this.host.view(),i=t&&A(t.state);if(t?.editable&&i){let r=re(i.diagram,e.change);r!==i.diagram&&ee(t,i.pos,r)}return!0}return e.type==="insertSmartArt"?(this.host.view()?.editable&&this.dialog.open(t=>{this.insert(t)}),!0):e.type!=="smartArt"?!1:(this.run(e.key),!0)}run(e){let t=this.host.view();if(!(!t||!A(t.state))){if(e==="textPane"){this.text.setOpen(!this.text.open);return}if(e==="changeLayout"){this.dialog.open(i=>{this.relayout(i)},void 0);return}this.refocus=!0;try{this.text.runCommand(e)}finally{this.refocus=!1}}}async definitions(){return import("./builtin-EFJJOGMM.js")}async insert(e){let t=this.host.view();if(t?.editable)try{let i=await this.definitions(),r=i.builtinLayoutIdForPreset(e.layout);if(!r)throw new Error(w(this.locale,"The SmartArt layouts could not be loaded."));let o=Math.min(Q.width,Math.max(96,this.host.contentWidth())),a=Math.round(Q.height*o/Q.width),s=`-dve-${Date.now().toString(36)}-${++dt}`,l=se({layoutId:r,layoutSource:{layoutXml:i.loadBuiltinSmartArtLayoutXml(r),colorsXml:i.BUILTIN_SMARTART_COLORS_XML,quickStyleXml:i.BUILTIN_SMARTART_QUICK_STYLE_XML},family:e.family,colorsId:i.BUILTIN_SMARTART_COLORS_ID,quickStyleId:i.BUILTIN_SMARTART_QUICK_STYLE_ID,items:e.defaultItems.map(()=>""),widthPx:o,heightPx:a,partSuffix:s}),n=oe(s);this.host.stage(n.layout,P(i.loadBuiltinSmartArtLayoutXml(r))),this.host.stage(n.colors,P(i.BUILTIN_SMARTART_COLORS_XML)),this.host.stage(n.quickStyle,P(i.BUILTIN_SMARTART_QUICK_STYLE_XML)),lt(t,{relId:"",partName:"",contentType:"application/octet-stream",widthPx:o,heightPx:a,unsupported:"SmartArt",diagram:l}),this.text.select(l.nodes[0]?.id??null),L(t)}catch(i){this.host.reportError(i instanceof Error?i:new Error(String(i)))}}async relayout(e){let t=this.host.view(),i=t&&A(t.state),r=i?.diagram.parts.layout?.partName;if(!(!t?.editable||!i||!r))try{let o=await this.definitions(),a=o.builtinLayoutIdForPreset(e.layout);if(!a)throw new Error(w(this.locale,"The SmartArt layouts could not be loaded."));let s=ae(i.diagram,a,e.family,o.loadBuiltinSmartArtLayoutXml(a));if(s===i.diagram)return;this.host.stage(r,P(o.loadBuiltinSmartArtLayoutXml(a))),ee(t,i.pos,s),this.sync(),L(t)}catch(o){this.host.reportError(o instanceof Error?o:new Error(String(o)))}}sync(){this.text.sync()}setLocale(e){this.locale=e,this.dialog.setLocale(e),this.text.setLabels(t=>w(e,t))}reset(){this.dialog.isOpen&&this.dialog.close(),this.text.reset()}},Pe=9525,Z;function ct(){return typeof customElements>"u"?Promise.resolve():(Z??=import("./smartart-DW4CDAI6-UXNTLMO4.js").then(({defineSmartArt:e})=>e(),e=>{throw Z=void 0,e}),Z)}function ft(e,t,i,r,o="en"){let a=[e.notice];for(let l of e.issues)a.push(`${l.code}: ${l.message}`);t?.approximatedGeometries?.length&&a.push(`Shapes drawn as rectangles: ${t.approximatedGeometries.join(", ")}.`),t?.approximatedFills?.length&&a.push(`Fills approximated: ${t.approximatedFills.join(", ")}.`);let s=(l,n)=>be(o,`smartart.note.${n}.${l===1?"one":"other"}`,{n:l});return t?.flattened3d&&a.push(s(t.flattened3d,"flat3d")),t?.approximated3d&&a.push(s(t.approximated3d,"approximate3d")),i?.alphaDropped&&a.push("Transparent colours are drawn opaque."),i?.unappliedTransforms.length&&a.push(`Colour transforms not applied: ${i.unappliedTransforms.join(", ")}.`),a.push(r??"Shown read-only from the saved drawing; not recomputed and not Word-identical."),a.filter(Boolean)}function Ot(e){let{dom:t,info:i,panel:r,node:o,diagram:a,theme:s,locale:l,pictureResolver:n}=e;ct().catch(()=>{});let d,f=F=>{let S=document.createElement("ul");for(let je of[...ft(a,F,d,$,l),...p?.issues.map(D=>`${D.code}: ${D.message}`)??[]]){let D=document.createElement("li");D.textContent=w(l,je),S.append(D)}r.replaceChildren(S),t.title=a.notice},c=(a.rendering==="cached-drawing"||a.rendering==="generated-drawing")&&(a.drawing?.shapes.length??0)>0?a.drawing:void 0,p=c?void 0:ie(a,s),b=c??p?.drawing,$=c?void 0:w(l,"Drawn with an approximate layout computed here; not Word-identical.");if(!b){t.classList.add("dve-smartart-box"),t.insertBefore(Ee(a),i),f();return}t.dataset.rendering=c?a.rendering:p?.mode??"placeholder",d=te(b,s);let v=document.createElement("office-ui-smartart");v.className="dve-smartart-drawing",v.setAttribute("label",Fe(o,a));let _=a.extentEmu.width/Pe,k=a.extentEmu.height/Pe;v.addEventListener("office-smartart-render",F=>{let S=v.shadowRoot?.querySelector("svg");S&&_>0&&k>0&&(S.setAttribute("viewBox",`0 0 ${_} ${k}`),S.setAttribute("preserveAspectRatio","xMidYMid meet"),S.style.height="100%"),f(F.detail)}),f(),v.schemeColors=a.rendering==="generated-drawing"?{...ve,...d.schemeColors}:d.schemeColors,v.schemeFonts={...s?.fonts.major.latin?{major:s.fonts.major.latin}:{},...s?.fonts.minor.latin?{minor:s.fonts.minor.latin}:{}},n&&(v.pictureResolver=n),v.drawing=d.drawing,t.insertBefore(v,i)}var U,ht,Ue=()=>ht??=import("./builtin-EFJJOGMM.js").then(e=>U=e);function Pt(e,t,i){let r=t==="colors"?pe(i):ue(i);if(!r)return;let o=({builtinSmartArtFormatChange:a})=>le(e,"ribbon-action",{type:"smartArtFormat",change:a(t,r.uniqueId)});U?o(U):Ue().then(o)}function Ut(e,t,i,r){t===!1&&!U&&Ue().catch(()=>{});let o=ye(e.dataset.editorLocale),a=s=>w(o,s);for(let s of e.querySelectorAll("[data-smartart-format]")){let l=s.dataset.smartartFormat==="colors"?Ne({},i,a):Re(void 0,r,a);s.state={...l,moreLabel:l.label,disabled:t??s.state?.disabled??!1}}}export{Rt as SmartArtController,Pt as pickSmartArtFormat,ct as registerSmartArt,Ot as renderSmartArtView,Ut as syncSmartArtFormatGalleries};
