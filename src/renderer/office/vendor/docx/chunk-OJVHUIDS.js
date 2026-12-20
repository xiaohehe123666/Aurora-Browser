import{a as m,b as f}from"./chunk-XEISQUW2.js";import{i as n,m as l,q as p,u as b,y as g}from"./chunk-BIU4JXNC.js";var k=`/* The box is a native modal <dialog>, so it enters the top layer and sits above any other modal
   dialog on the page. The host's own overlay only stands in where showModal is unavailable. */
:host {
	position: fixed;
	inset: 0;
	z-index: calc(var(--office-z-popover) + 200);
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--office-overlay);
}
:host([data-modal]) {
	position: static;
	display: contents;
	background: none;
}
:host([hidden]) {
	display: none !important;
}
dialog.box {
	box-sizing: border-box;
	width: min(calc(100vw - 2 * var(--office-space-4)), 26rem);
	max-width: none;
	max-height: var(--office-dialog-max-height);
	margin: auto;
	padding: 0;
	overflow: auto;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-lg);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
	font-family: var(--office-font);
	font-size: var(--office-font-size);
}
dialog.box:not([open]) {
	display: none;
}
:host(:not([data-modal])) dialog.box {
	position: relative;
	inset: auto;
}
dialog.box::backdrop {
	background: var(--office-overlay);
}
dialog.box:focus {
	outline: none;
}
.content {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-3);
	padding: var(--office-space-5);
}
h2 {
	margin: 0;
	font-size: var(--office-font-size-lg);
	font-weight: 600;
}
.message {
	margin: 0;
	overflow: auto;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
label {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
}
input {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.actions {
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: var(--office-space-2);
}
button {
	box-sizing: border-box;
	min-width: var(--office-dialog-button-min-width);
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1-5) var(--office-space-3-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: 500 var(--office-font-size) / 1.2 var(--office-font);
	cursor: pointer;
	touch-action: manipulation;
}
button:hover {
	background: var(--office-selected);
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
button.danger {
	border-color: var(--office-danger);
	background: var(--office-danger);
	color: var(--office-danger-foreground);
}
button.primary:hover,
button.danger:hover {
	opacity: 0.9;
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (pointer: coarse), (max-width: 767px) {
	button {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	dialog.box {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	dialog.box::backdrop {
		background: transparent;
	}
	button,
	button.primary,
	button.danger {
		border-color: ButtonText;
		background: ButtonFace;
		color: ButtonText;
	}
	button:hover {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
}
`,x=0,$=class extends g{static resultEvent="office-message-dialog-result";static styles=b(k);static properties={kind:{type:String},tone:{type:String},heading:{type:String},message:{type:String},confirmLabel:{type:String,attribute:"confirm-label"},cancelLabel:{type:String,attribute:"cancel-label"},inputLabel:{type:String,attribute:"input-label"},passwordPrompt:{type:Boolean,attribute:!1},value:{type:String},placeholder:{type:String}};settled=!1;returnFocus=null;uid=`office-message-${++x}`;constructor(){super(),this.kind="confirm",this.tone="default",this.heading="",this.message="",this.confirmLabel="OK",this.cancelLabel="Cancel",this.inputLabel="",this.passwordPrompt=!1,this.value="",this.placeholder="",this.addEventListener("keydown",e=>this.onKey(e))}connectedCallback(){let e=f(this.ownerDocument);this.returnFocus=e instanceof HTMLElement&&e!==this.ownerDocument.body?e:null,super.connectedCallback(),this.settled=!1,queueMicrotask(()=>{this.isConnected&&this.focusInitial()})}disconnectedCallback(){super.disconnectedCallback(),this.finish(!1);let e=this.returnFocus;this.returnFocus=null,e?.isConnected&&e.focus?.()}get input(){return this.renderRoot.querySelector("input")}openModal(){let e=this.renderRoot.querySelector("dialog.box");if(!(!e||e.open))try{e.showModal(),this.setAttribute("data-modal","")}catch{e.setAttribute("open",""),this.removeAttribute("data-modal")}}initialFocus(){return this.kind==="prompt"?this.input:this.renderRoot.querySelector(this.tone==="danger"&&this.kind==="confirm"?".cancel":".confirm")}focusInitial(){this.ensureRendered(),this.openModal();let e=this.renderRoot.querySelector(".box");(this.initialFocus()??e)?.focus(),this.kind==="prompt"&&this.input?.select()}takePassword(){let e=this.input;if(!this.passwordPrompt||e?.type!=="password")return"";let t=e.value;return e.value="",t}resultDetail(e){let t=e&&this.kind==="prompt"&&!this.passwordPrompt?this.input?.value??this.value:"";return{confirmed:e,value:t}}finish(e){if(this.settled)return;this.settled=!0;let{resultEvent:t}=this.constructor;this.fire(t,this.resultDetail(e))}dismiss(e){this.finish(!1)}accept(){this.finish(!0)}onKey(e){if(e.key==="Escape")e.preventDefault(),e.stopPropagation(),this.dismiss("escape");else if(e.key==="Enter"&&!e.isComposing){if(e.composedPath()[0]instanceof HTMLButtonElement)return;e.preventDefault(),e.stopPropagation(),this.accept()}else if(e.key==="Tab"){let t=this.renderRoot.querySelector(".box");if(!t)return;let i=m(t),a=f(this.ownerDocument),o=i.findIndex(s=>s===a),r=i.length-1;(o<0||!e.shiftKey&&o===r||e.shiftKey&&o===0)&&(e.preventDefault(),i[o<0||!e.shiftKey?0:r]?.focus())}}render(){let e=`${this.uid}-title`,t=`${this.uid}-body`;return n`
			<dialog
				class="box"
				role="alertdialog"
				aria-modal="true"
				aria-labelledby=${e}
				aria-describedby=${t}
				tabindex="-1"
				@click=${i=>{i.target===i.currentTarget&&this.dismiss("backdrop")}}
				@cancel=${i=>{i.preventDefault(),this.dismiss("escape")}}
			>
				<div class="content">${this.renderContent(e,t)}</div>
			</dialog>
		`}renderContent(e,t){let i=this.tone==="danger"?"confirm danger":"confirm primary",a=n`<button
			class=${i}
			type="button"
			@click=${()=>this.finish(!0)}
			>${this.confirmLabel}</button
		>`;return n`<h2 id=${e}>${this.heading}</h2>
			<p class="message" id=${t}>${this.message}</p>
			${this.kind==="prompt"?n`<label
							>${this.inputLabel?n`<span>${this.inputLabel}</span>`:l}<input
								type=${this.passwordPrompt?"password":"text"}
								.value=${this.value}
								placeholder=${this.placeholder}
								aria-label=${this.inputLabel||this.heading}
								aria-describedby=${t}
								autocomplete="off"
						/></label>`:l}
			<div class="actions">
				${this.confirmFirst?a:l}${this.kind==="alert"?l:n`<button class="cancel" type="button" @click=${()=>this.finish(!1)}
								>${this.cancelLabel}</button
							>`}${this.confirmFirst?l:a}
			</div>`}get confirmFirst(){return!1}},L=p("office-ui-message-dialog",()=>$),v=[],d=!1;function D(e){let t=typeof document>"u"?void 0:document;if(!e)return t?.body??null;if(e instanceof ShadowRoot)return e;if(e instanceof Document)return e.body;if(e instanceof Element){if(e.shadowRoot)return e.shadowRoot;let i=e.closest("[data-office-theme]");if(i)return i.shadowRoot??i;let a=e.getRootNode();return a instanceof ShadowRoot?a:e.ownerDocument.body??null}return t?.body??null}function E(e,t){let i=e.ownerDocument??(e instanceof Document?e:null),a=i?.defaultView?.customElements?.get(t),o=i?.createElement(t)??null;return!o||!a||!(o instanceof a)?null:o}function S(e,t){if(e.signal?.aborted)return t(e.fallback);let i=D(e.host);if(!i)return t(e.fallback);e.define();let a=E(i,e.tag);if(!a)return t(e.fallback);e.configure(a);let{resultEvent:o}=a.constructor,r=c=>{a.removeEventListener(o,h),e.signal?.removeEventListener("abort",s),a.remove(),t(c)},s=()=>r(e.fallback),h=c=>{c.stopPropagation();let w=c.detail;r(e.result(w))};a.addEventListener(o,h),e.signal?.addEventListener("abort",s,{once:!0}),i.appendChild(a)}function y(){if(d)return;let e=v.shift();if(!e)return;d=!0;let t=!1;e.run(()=>{t||(t=!0,d=!1,y())})}function C(e){return new Promise(t=>{v.push({run:i=>{let a=!1,o=r=>{a||(a=!0,t(r),i())};try{S(e,o)}catch{o(e.fallback)}}}),y()})}function u(e,t){let i;return C({tag:"office-ui-message-dialog",define:L,host:t.host,...t.signal?{signal:t.signal}:{},fallback:{confirmed:!1,value:""},result:a=>{if(!i)return a;let o=i.takePassword();return{confirmed:a.confirmed,value:a.confirmed?o:""}},configure:a=>{let o=a;if(e==="prompt"&&t.password){if(typeof o.takePassword!="function")throw new Error("Masked prompts are unavailable.");i=o,o.passwordPrompt=!0}o.kind=e,o.tone=t.tone??"default",o.heading=t.title,o.message=t.message,t.confirmLabel&&(o.confirmLabel=t.confirmLabel),t.cancelLabel&&(o.cancelLabel=t.cancelLabel),t.label&&(o.inputLabel=t.label),o.value=i?"":t.defaultValue??"",o.placeholder=t.placeholder??""}})}async function F(e){return(await u("confirm",e)).confirmed}async function M(e){let t=await u("prompt",e);return t.confirmed?t.value:null}async function T(e){await u("alert",e)}export{$ as a,C as b,F as c,M as d,T as e};
