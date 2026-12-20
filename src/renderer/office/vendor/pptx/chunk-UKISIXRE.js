import{a as C,b as d,c as h,e as T}from"./chunk-WPTXCIVK.js";import{a as l}from"./chunk-A3W3YLJ5.js";import{f as c,i as x,j as k,m as $,o as z,p,s as S}from"./chunk-JOBBE2TZ.js";import{g as y,i as a}from"./chunk-UUNCPDUX.js";var E="important",M=" !"+E,A=d(class extends h{constructor(e){if(super(e),e.type!==C.ATTRIBUTE||e.name!=="style"||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,i)=>{let n=e[i];return n==null?t:t+`${i=i.includes("-")?i:i.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${n};`},"")}update(e,[t]){let{style:i}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let n of this.ft)t[n]==null&&(this.ft.delete(n),n.includes("-")?i.removeProperty(n):i[n]=null);for(let n in t){let o=t[n];if(o!=null){this.ft.add(n);let s=typeof o=="string"&&o.endsWith(M);n.includes("-")||s?i.setProperty(n,s?o.slice(0,-11):o,s?E:""):i[n]=o}}return x}});var D=d(class extends h{constructor(){super(...arguments),this.key=k}render(e,t){return this.key=e,t}update(e,[t,i]){return t!==this.key&&(T(e),this.key=t),i}});var q=["value","disabled","label","selected","hidden","data-display-label","data-description","style"];function I(e){return e.map(t=>{let i=t.parentElement,n=i?.localName==="optgroup"?i:null;return{value:t.value,label:t.label||t.textContent?.trim()||"",disabled:t.disabled||!!n?.disabled,hidden:!!t.hidden||!!n?.hidden,group:n?.label??"",...t.dataset.displayLabel?{displayLabel:t.dataset.displayLabel}:{},...t.dataset.description?{description:t.dataset.description}:{},...t.style.fontFamily?{fontFamily:t.style.fontFamily}:{}}})}function f(e,t,i){let n=e.ownerDocument.defaultView?.getComputedStyle(e).getPropertyValue(t).trim(),o=n?.endsWith("px")?parseFloat(n):NaN;return Number.isFinite(o)?o:i}function U(e,t,i){let n=e.ownerDocument.defaultView,o=t.getBoundingClientRect(),s=f(i,"--office-space-2",8),r=f(i,"--office-space-1",4),b=Math.max(0,n.innerWidth-s*2),u=Math.max(0,n.innerHeight-o.bottom-r-s),m=Math.max(0,o.top-r-s);e.style.minWidth=`${Math.min(o.width,b)}px`,e.style.maxWidth=`${b}px`;let g=i.getAttribute("data-font-picker")==="family"?f(i,"--office-font-picker-max-height",320):f(i,"--office-select-max-height",240);e.style.maxHeight=`${g}px`;let P=e.getBoundingClientRect().height,w=u<P&&m>u;e.style.maxHeight=`${Math.min(g,w?m:u)}px`;let{height:L,width:F}=e.getBoundingClientRect();e.style.top=`${Math.max(s,w?o.top-r-L:o.bottom+r)}px`,e.style.left=`${Math.max(s,Math.min(o.left,n.innerWidth-F-s))}px`}function v(e,t,i){for(let n=0;n<e.length;n++)if(t=(t+i+e.length)%e.length,!e[t].disabled&&!e[t].hidden)return t;return t}var V=8;function R(e,t,i){let n=r=>!e[r]?.disabled&&!e[r]?.hidden,o=e.length-1,s=Math.max(0,Math.min(o,Math.max(t,0)+i*V));for(let r=s;r>=0&&r<=o;r-=i)if(n(r))return r;return t}var O=`/*
 * \`variant="ribbon-font"\` and \`variant="ribbon-icon"\` are the compact ribbon combo and icon
 * picker; \`data-font-picker="family"\` widens and lengthens the popup. Moved from pptx-viewer
 * (\`select-styles.ts\`, \`select-ribbon-styles.ts\`) and expressed in tokens.
 */
:host {
	display: inline-block;
	box-sizing: border-box;
	min-width: 0;
	max-width: 100%;
	color: var(--office-foreground);
	font: inherit;
	font-size: var(--office-font-size-sm);
	vertical-align: middle;
}
:host([disabled]) {
	opacity: 0.5;
	cursor: not-allowed;
}
button {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-field-height);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-2-5);
	padding: var(--office-space-1) var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-field-radius);
	background: var(--office-select-background);
	color: inherit;
	font: inherit;
	font-size: inherit;
	text-align: start;
	cursor: pointer;
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
button:disabled {
	cursor: not-allowed;
}
.value {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.chevron svg {
	display: none;
}
.chevron {
	flex: none;
	width: var(--office-chevron-size);
	height: var(--office-chevron-size);
	margin: 0 var(--office-space-0) var(--office-space-0) 0;
	border-right: calc(var(--office-border-width) * 1.5) solid currentColor;
	border-bottom: calc(var(--office-border-width) * 1.5) solid currentColor;
	transform: rotate(45deg);
}
:host([open]) .chevron {
	margin: var(--office-space-0) var(--office-space-0) 0 0;
	transform: rotate(225deg);
}

.menu {
	box-sizing: border-box;
	position: fixed;
	margin: 0;
	padding: var(--office-space-1);
	min-width: var(--office-select-menu-min-width);
	max-height: min(var(--office-select-max-height), 50vh);
	overflow: auto;
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-field-radius);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow);
	font: inherit;
	font-size: inherit;
}
.menu:not(:popover-open):not([data-fallback-open]) {
	display: none;
}
.option {
	display: block;
	box-sizing: border-box;
	width: 100%;
	padding: var(--office-space-1-5) var(--office-space-2);
	border-radius: var(--office-radius-sm);
	cursor: pointer;
	white-space: nowrap;
}
.group {
	padding: var(--office-space-1-5) var(--office-space-2) var(--office-space-0);
	color: var(--office-muted-foreground);
	font-size: 0.9em;
	font-weight: var(--office-font-weight-bold);
}
.option:not([aria-disabled='true']):hover,
.option[data-active]:not([aria-selected='true']) {
	background: var(--office-select-option-active);
}
.option[aria-selected='true'] {
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
.option[aria-selected='true']:hover {
	filter: brightness(1.08);
}
.option[aria-disabled='true'] {
	opacity: 0.45;
	cursor: not-allowed;
}
.description {
	flex: none;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
}

/* Ribbon variants */
:host([variant^='ribbon-'][disabled]) {
	opacity: 0.4;
}
:host([variant^='ribbon-']) button {
	height: var(--office-ribbon-combo-height);
	min-height: var(--office-ribbon-combo-height);
	padding: var(--office-space-1) var(--office-space-2);
	gap: var(--office-space-1);
	border: var(--office-border-width) solid
		color-mix(in oklab, var(--office-border) 60%, transparent);
	border-radius: var(--office-radius-sm);
	font-size: var(--office-font-size-sm);
	background: color-mix(in oklab, var(--office-background) 60%, transparent);
	color: var(--office-foreground);
}
:host([variant^='ribbon-']) .value {
	flex: 1;
	min-width: 0;
}
:host([variant^='ribbon-']) .chevron {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	margin: 0;
	border: 0;
	transform: none;
}
:host([variant^='ribbon-']) .chevron svg {
	display: block;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
}
:host([variant='ribbon-font']) .chevron {
	color: var(--office-muted-foreground);
}
:host([variant='ribbon-font'][data-font-picker='size']) button {
	padding-inline: var(--office-space-1-5);
}
:host([variant='ribbon-icon']) button {
	width: var(--office-ribbon-icon-select-width);
	gap: var(--office-space-1-5);
	padding: var(--office-space-1-5) var(--office-space-2-5);
	border: 0;
	background: var(--office-surface);
	justify-content: center;
}
:host([variant='ribbon-icon']) :is(.value, .chevron) {
	display: none;
}
::slotted(svg[slot='icon']) {
	display: block;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	flex: none;
}
:host([variant^='ribbon-']) button:hover:not(:disabled) {
	background: var(--office-selected);
}
:host([variant^='ribbon-']) .menu {
	width: var(--office-select-ribbon-menu-width);
	padding: var(--office-space-1) 0;
	border-radius: var(--office-radius-lg);
	font-size: var(--office-font-size-sm);
}
:host([data-font-picker='family']) .menu {
	width: var(--office-font-picker-width);
}
:host([variant^='ribbon-']) .option {
	display: flex;
	justify-content: space-between;
	gap: var(--office-space-3);
	padding: var(--office-space-1-5) var(--office-space-3);
	border-radius: 0;
}
:host([variant^='ribbon-']) .option[aria-selected='true'] {
	background: transparent;
	color: var(--office-foreground);
}
:host([variant^='ribbon-']) .option:hover,
:host([variant^='ribbon-']) .option[data-active] {
	background: var(--office-surface);
	filter: none;
}
:host([variant^='ribbon-']) .group {
	padding: var(--office-space-2) var(--office-space-3) var(--office-space-1);
	text-transform: uppercase;
	letter-spacing: 0.02em;
	font-size: var(--office-font-size-2xs);
}

@media (pointer: coarse), (max-width: 767px) {
	button,
	:host([variant^='ribbon-']) button {
		min-height: var(--office-target-size-touch);
	}
	:host([variant^='ribbon-']) button {
		height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	button,
	.menu {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	.option[aria-selected='true'],
	.option[data-active],
	.option:not([aria-disabled='true']):hover,
	:host([variant^='ribbon-']) .option[aria-selected='true'],
	:host([variant^='ribbon-']) .option[data-active],
	:host([variant^='ribbon-']) .option:hover {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
}
`,B=0,H=class extends S{static formAssociated=!0;static shadowRootOptions={...$.shadowRootOptions,delegatesFocus:!0};static styles=z(O);static properties={value:{type:String,reflect:!0,noAccessor:!0},disabled:p,open:p,active:{state:!0},choices:{state:!0},opened:{state:!0}};static watched=["aria-label","aria-description","variant","data-font-picker","commit-on-reselect"];internals;observer;menuId=`office-ui-select-options-${++B}`;requested=null;data=[];refreshFrame=0;search="";searchTimer=0;defaultValue="";constructor(){super(),this.disabled=!1,this.open=!1,this.active=-1,this.choices=[],this.opened=!1;try{this.internals=this.attachInternals()}catch{this.internals=void 0}let e=this.ownerDocument.defaultView?.MutationObserver;this.observer=e?new e(()=>{let t=this.ownerDocument.defaultView;this.refreshFrame||!t||(this.refreshFrame=t.requestAnimationFrame(()=>{this.refreshFrame=0,this.refresh()}))}):void 0}get options(){let e=[...this.querySelectorAll("option")];return e.length?e:this.data}set options(e){this.data=[...e],this.refresh()}get value(){let e=this.requested,t=this.choices.length?this.choices:this.collect();return e!==null&&this.getAttribute("variant")==="ribbon-font"||e!==null&&(!t.length||t.some(i=>i.value===e))?e:[...this.querySelectorAll("option")].find(i=>i.selected)?.value??t.find(i=>!i.disabled&&!i.hidden)?.value??t[0]?.value??e??""}set value(e){this.requested=String(e??""),this.requestUpdate("value",void 0)}get selectedIndex(){return this.options.findIndex(e=>e.value===this.value)}set selectedIndex(e){this.value=this.options[e]?.value??""}get menu(){return this.renderRoot.querySelector(".menu")}get trigger(){return this.renderRoot.querySelector("button")}focus(e){this.trigger?.focus(e)}formResetCallback(){this.value=this.defaultValue}formDisabledCallback(e){this.disabled=e}connectedCallback(){this.defaultValue=this.getAttribute("value")??"",this.observer?.observe(this,{childList:!0,subtree:!0,attributes:!0,characterData:!0,attributeFilter:q}),this.choices=this.collect(),super.connectedCallback()}disconnectedCallback(){super.disconnectedCallback(),this.open=!1,this.closePopup();let e=this.ownerDocument.defaultView;e?.clearTimeout(this.searchTimer),this.searchTimer=0,this.search="",this.observer?.disconnect(),this.refreshFrame&&e?.cancelAnimationFrame(this.refreshFrame),this.refreshFrame=0}collect(){let e=[...this.querySelectorAll("option")];return e.length?I(e):this.data.map(t=>({value:t.value,label:t.label,disabled:t.disabled===!0,hidden:!1,group:""}))}refresh(){this.choices=this.collect(),this.requestUpdate()}isUsable(e){return!!e&&!e.disabled&&!e.hidden}show(){if(this.choices=this.collect(),a(this.disabled)||this.open||!this.choices.some(t=>this.isUsable(t)))return;let e=this.choices.findIndex(t=>t.value===this.value&&this.isUsable(t));this.active=e>=0?e:this.choices.findIndex(t=>this.isUsable(t)),this.opened=!0,this.open=!0}close(){this.open=!1}openPopup(){let e=this.menu;if(!e)return;typeof e.showPopover=="function"&&e.showPopover(),this.position();let t=this.ownerDocument.defaultView;this.ownerDocument.addEventListener("pointerdown",this.onOutside,!0),t?.addEventListener("resize",this.position),t?.addEventListener("scroll",this.onScroll,!0)}closePopup(){let e=this.ownerDocument.defaultView;e?.clearTimeout(this.searchTimer),this.search="";try{this.menu?.matches(":popover-open")&&this.menu.hidePopover()}catch{}this.ownerDocument.removeEventListener("pointerdown",this.onOutside,!0),e?.removeEventListener("resize",this.position),e?.removeEventListener("scroll",this.onScroll,!0)}onOutside=e=>{e.composedPath().includes(this)||this.close()};onScroll=e=>{let{menu:t,trigger:i}=this;if(!this.open||!t||!i)return;let n=e.target;if(!(n===this||n instanceof Node&&(n===t||t.contains(n)))){if(n instanceof Element&&N(n,this)){let o=i.getBoundingClientRect(),s=n.getBoundingClientRect();if(o.top<s.top-1||o.bottom>s.bottom+1){this.close();return}}this.position()}};position=()=>{let{menu:e,trigger:t}=this;this.open&&e&&t&&U(e,t,this)};move(e){this.open||this.show(),this.open&&(this.active=v(this.choices,this.active,e))}commit(e){let t=this.choices[e];if(!t||!this.isUsable(t))return;let i=this.value!==t.value;this.value=t.value,this.close(),this.trigger?.focus(),(i||this.hasAttribute("commit-on-reselect"))&&(this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})))}onKeyDown(e){if(a(this.disabled))return;let t=()=>{e.preventDefault(),e.stopPropagation()};e.key==="ArrowDown"||e.key==="ArrowUp"?(t(),this.move(e.key==="ArrowDown"?1:-1)):e.key==="Home"||e.key==="End"?(t(),this.show(),this.active=e.key==="Home"?v(this.choices,-1,1):v(this.choices,0,-1)):e.key==="PageUp"||e.key==="PageDown"?(t(),this.show(),this.active=R(this.choices,this.active,e.key==="PageDown"?1:-1)):e.key==="Enter"||e.key===" "?(t(),this.open?this.commit(this.active):this.show()):e.key==="Escape"&&this.open?(t(),this.close(),this.trigger?.focus()):e.key==="Tab"?this.close():e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.stopPropagation(),this.typeAhead(e.key))}typeAhead(e){let t=this.ownerDocument.defaultView;this.search+=e.toLocaleLowerCase(),t?.clearTimeout(this.searchTimer),this.searchTimer=t?.setTimeout(()=>{this.search=""},700)??0,this.show();let i=this.choices.findIndex(n=>this.isUsable(n)&&n.label.toLocaleLowerCase().startsWith(this.search));i>=0&&(this.active=i)}willUpdate(){this.choices=this.collect(),this.requested===null&&this.choices.length&&(this.requested=this.value,this.requestUpdate("value",void 0)),this.internals?.setFormValue?.(a(this.disabled)?null:this.value),a(this.disabled)&&this.open&&(this.open=!1)}updated(e){e.has("open")&&(this.open?this.openPopup():e.get("open")!==void 0&&this.closePopup()),this.open&&(this.position(),this.menu?.querySelector("[data-active]")?.scrollIntoView?.({block:"nearest"}))}optionTemplates(){let e="";return this.choices.map((t,i)=>{if(t.hidden)return"";let n=t.group&&t.group!==e?c`<div class="group" role="presentation">${t.group}</div>`:"";e=t.group;let o=t.displayLabel??t.label,s=t.description?c`<span class="description">${t.description}</span>`:"";return c`${n}<div
					class="option"
					role="option"
					id="${this.menuId}-${i}"
					data-index=${i}
					?data-active=${this.open&&i===this.active}
					aria-selected=${String(t.value===this.value)}
					aria-disabled=${String(t.disabled)}
					style=${A({"font-family":t.fontFamily})}
					>${o}${s}</div
				>`})}render(){let e=this.value,t=this.choices.find(s=>s.value===e),i=this.getAttribute("aria-label"),n=a(this.open),o=typeof HTMLElement.prototype.showPopover=="function";return c`
			<button
				part="trigger"
				type="button"
				role="combobox"
				aria-haspopup="listbox"
				aria-expanded=${String(n)}
				aria-controls=${this.menuId}
				aria-label=${l(i??void 0)}
				aria-description=${l(this.getAttribute("aria-description")??void 0)}
				aria-activedescendant=${l(n&&this.active>=0?`${this.menuId}-${this.active}`:void 0)}
				?disabled=${a(this.disabled)}
				@click=${()=>this.open?this.close():this.show()}
				@keydown=${this.onKeyDown}
			>
				<slot name="icon"></slot>
				<span class="value" part="value">${t?.displayLabel??t?.label??e}</span>
				<span class="chevron" part="indicator" aria-hidden="true">
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="m6 9 6 6 6-6"></path>
					</svg>
				</span>
			</button>
			<div
				class="menu"
				id=${this.menuId}
				role="listbox"
				popover="manual"
				part="popup"
				?data-fallback-open=${n&&!o}
				@pointerdown=${s=>{s.target.closest("[data-index]")&&s.preventDefault()}}
				@click=${s=>{let r=s.target.closest("[data-index]");r&&this.commit(Number(r.dataset.index))}}
			>
				${this.querySelector('[slot="custom"]')?c`<slot name="custom"></slot>`:""}
				${this.opened?D(e,this.optionTemplates()):""}
			</div>
		`}},le=y("office-ui-select",()=>H);function N(e,t){for(let i=t;i;){if(i===e)return!0;i=i instanceof ShadowRoot?i.host:i.parentNode}return!1}export{A as a,le as b};
/*! Bundled license information:

lit-html/directives/style-map.js:
  (**
   * @license
   * Copyright 2018 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directives/keyed.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
