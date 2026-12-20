import{a as h,b as g}from"./chunk-442JQKW4.js";import{b as S,c as x}from"./chunk-S454R4QO.js";import{a as p}from"./chunk-RQN45OY7.js";import{f as w}from"./chunk-J6ASPB7Y.js";import{c as $,d as E}from"./chunk-TTV62F3K.js";import{i as s,m as u,o as T,q as m,s as v,t as A,u as y,y as b}from"./chunk-BIU4JXNC.js";var R=`:host {
	display: inline-flex;
	position: relative;
	flex: none;
}
`,I=`[data-office-gallery] {
	display: inline-flex;
	position: relative;
	flex: none;
	color: var(--office-foreground);
}
[data-office-gallery] .gallery-view {
	display: contents;
}
[data-office-gallery] button {
	box-sizing: border-box;
	font: inherit;
	color: inherit;
	cursor: pointer;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
}
[data-office-gallery] button:hover:not(:disabled) {
	background: var(--office-selected);
}
[data-office-gallery] button:disabled {
	opacity: 0.4;
	cursor: not-allowed;
}
[data-office-gallery] button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
[data-office-gallery] .trigger {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1-5);
	min-height: var(--office-gallery-trigger-height);
	padding: 0 var(--office-space-1-5);
	font-size: var(--office-font-size-sm);
	white-space: nowrap;
}
[data-office-gallery]:not([mode='inline']) .trigger {
	border-color: transparent;
	background: transparent;
}
[data-office-gallery] .trigger svg {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
[data-office-gallery][mode='inline'] .trigger,
[data-office-gallery][chevron-only] .trigger {
	align-self: stretch;
	padding: 0 var(--office-space-1);
}
[data-office-gallery] .strip {
	display: flex;
	gap: var(--office-space-0);
	padding: var(--office-space-0);
	align-items: center;
}
[data-office-gallery] .tile {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	padding: var(--office-space-0);
}
[data-office-gallery] .tile[aria-pressed='true'] {
	border: var(--office-border-width-thick) solid var(--office-accent);
	background: color-mix(in srgb, var(--office-accent) 15%, var(--office-background));
}
[data-office-gallery] .tile svg {
	max-width: 100%;
	max-height: 100%;
}
[data-office-gallery][mode='inline'] .strip {
	/* A ribbon that runs out of room shows fewer tiles before it folds a group (the rest stay
	   behind More), as Office does; unset, the strip keeps every tile. */
	max-width: var(--office-ribbon-strip-max, none);
	overflow-x: var(--office-ribbon-strip-overflow, visible);
	gap: 0;
	border: var(--office-border-width) solid var(--office-border);
	border-inline-end: 0;
	border-radius: var(--office-radius-sm) 0 0 var(--office-radius-sm);
	background: var(--office-gallery-strip-background);
}
/* A tile the capped strip clips (gallery-strip-fit.ts) is behind More, as in Office. */
[data-office-gallery][mode='inline'] .strip > .tile[data-strip-clipped] {
	visibility: hidden;
}
[data-office-gallery][mode='inline'] .trigger {
	border-radius: 0 var(--office-radius-sm) var(--office-radius-sm) 0;
	background: var(--office-gallery-strip-background);
}
[data-office-gallery] .trigger.command {
	border-color: transparent;
	background: transparent;
	justify-content: flex-start;
}
[data-office-gallery] .trigger.command:hover:not(:disabled) {
	border-color: var(--office-border);
	background: var(--office-selected);
}
[data-office-gallery] .trigger.command svg {
	color: var(--office-command-icon-color);
}
[data-office-gallery] .trigger.command-large {
	flex-direction: column;
	align-items: center;
	justify-content: flex-start;
	gap: var(--office-space-0);
	min-width: var(--office-gallery-command-min-width);
	max-width: var(--office-gallery-command-max-width);
	height: var(--office-gallery-command-height);
	padding: var(--office-space-1);
	font-size: var(--office-font-size-2xs);
	line-height: var(--office-line-height-tight);
	white-space: normal;
	text-align: center;
}
[data-office-gallery] .trigger.command-large svg {
	width: var(--office-gallery-command-icon);
	height: var(--office-gallery-command-icon);
}
[data-office-gallery] .popup {
	box-sizing: border-box;
	position: fixed;
	z-index: var(--office-z-popover);
	max-width: calc(100vw - var(--office-space-4));
	max-height: var(--office-gallery-popup-max-height);
	overflow: auto;
	padding: var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
}
[data-office-gallery] .popup[hidden] {
	display: none;
}
[data-office-gallery] .grid {
	display: grid;
	gap: var(--office-space-1);
	width: max-content;
	max-width: 100%;
}
[data-office-gallery] .heading {
	margin: var(--office-space-1) 0 var(--office-space-1-5);
	font-size: var(--office-font-size-xs);
	font-weight: var(--office-font-weight-bold);
}
[data-office-gallery] .section + .section {
	margin-top: var(--office-space-2-5);
}
[data-office-gallery][mode='panel'] {
	display: block;
}
[data-office-gallery][mode='panel'] .grid {
	width: 100%;
}
[data-office-gallery][mode='panel']:not([compact]) .tile {
	flex-direction: column;
	gap: var(--office-space-1);
	width: 100% !important;
	height: auto !important;
	min-height: var(--office-target-size-touch);
	padding: var(--office-space-1);
}
/* A compact panel's tiles share its width, so a row of touch-size tiles never runs past a narrow
   pane; the preview keeps its size in the middle. */
[data-office-gallery][mode='panel'][compact] .tile {
	width: 100% !important;
	min-width: 0;
}
[data-office-gallery][mode='panel'] .tile-label {
	font-size: var(--office-font-size-xs);
}
[data-office-gallery][mode='panel'] .tile svg {
	width: var(--office-gallery-preview-width);
	height: var(--office-gallery-preview-height);
}
/* A labelled list (Borders): one entry per row, its preview beside its name. */
[data-office-gallery] .section.list .grid {
	gap: 0;
	width: auto;
	min-width: 12rem;
}
[data-office-gallery] .section.list .tile {
	justify-content: flex-start;
	gap: var(--office-space-2);
	width: 100%;
	padding: var(--office-space-0) var(--office-space-2);
	border-color: transparent;
	background: transparent;
	font-size: var(--office-font-size-sm);
	text-align: start;
	white-space: nowrap;
}
[data-office-gallery] .section.list .tile svg {
	flex: none;
	width: var(--office-gallery-preview-width);
	height: var(--office-gallery-preview-height);
}
/* The colour dialog behind a footer command (More Colors): opened by script, never seen itself. */
[data-office-gallery] .footer-color-input {
	position: absolute;
	inset-inline-start: 0;
	bottom: 0;
	width: 1px;
	height: 1px;
	padding: 0;
	border: 0;
	opacity: 0;
	pointer-events: none;
}
[data-office-gallery] .footer {
	display: flex;
	flex-direction: column;
	margin-top: var(--office-space-2);
	padding-top: var(--office-space-1);
	border-top: var(--office-border-width) solid var(--office-border);
}
[data-office-gallery] .footer-item,
[data-office-gallery] .tile-menu-item {
	display: block;
	padding: var(--office-space-1) var(--office-space-2);
	border-color: transparent;
	background: transparent;
	font-size: var(--office-font-size-sm);
	text-align: start;
	white-space: nowrap;
}
[data-office-gallery] .tile-menu {
	box-sizing: border-box;
	position: fixed;
	z-index: calc(var(--office-z-popover) + 1);
	display: flex;
	flex-direction: column;
	min-width: 12rem;
	padding: var(--office-space-1);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
}
@media (pointer: coarse), (max-width: 1023px) {
	[data-office-gallery] .trigger,
	[data-office-gallery] .tile {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	[data-office-gallery] button,
	[data-office-gallery] .popup {
		color: ButtonText;
		background: Canvas;
		border-color: ButtonText;
	}
	[data-office-gallery] button:disabled {
		color: GrayText;
		opacity: 1;
	}
	[data-office-gallery] button:focus-visible,
	[data-office-gallery] .tile[aria-pressed='true'] {
		outline: var(--office-focus-width) solid Highlight;
		border-color: Highlight;
	}
}
`,P=A(I),k=new WeakSet;function U(e){let t=e.getRootNode();if(k.has(t))return;let i=e.ownerDocument,r=i.defaultView?.CSSStyleSheet;if(r&&"adoptedStyleSheets"in t&&"replaceSync"in r.prototype)try{let o=new r;o.replaceSync(P),t.adoptedStyleSheets=[...t.adoptedStyleSheets,o],k.add(t);return}catch{}let a=i.createElement("style");a.dataset.officeGalleryStyles="",a.textContent=P,(t.nodeType===9?i.head:t).append(a),k.add(t)}var H="data-strip-clipped";function C(e){let t=e.getBoundingClientRect();for(let i of e.querySelectorAll(":scope > .tile")){let r=i.getBoundingClientRect(),a=t.width>0&&(r.right>t.right+.5||r.left<t.left-.5);i.toggleAttribute(H,a)}}var B=class{#t=null;#e;observe(e){e!==this.#t&&(this.disconnect(),this.#t=e,e&&typeof ResizeObserver=="function"&&(this.#e=new ResizeObserver(()=>C(e)),this.#e.observe(e))),e&&C(e)}disconnect(){this.#e?.disconnect(),this.#e=void 0,this.#t=null}},G=class extends b{static pickEvent="office-gallery-pick";static previewEvent="office-gallery-preview";static previewEndEvent="office-gallery-preview-end";static previewDelayMs=120;static previewEndDelayMs=60;static triggerAttribute="data-gallery";static popupAttribute="data-gallery-popup";static itemAttribute="data-gallery-item";static compactAttribute=null;static styles=y(R);static get observedAttributes(){return[...super.observedAttributes,"mode","chevron-only","icon","compact"]}model;locked=!1;opened=!1;previewing;previewStartTimer;previewEndTimer;menu;attributeChangedCallback(e,t,i){super.attributeChangedCallback(e,t,i),e==="mode"&&i==="panel"&&this.close(),this.requestUpdate()}get state(){return this.model}set state(e){let t=e??void 0,i=t?JSON.stringify(t):"";this.stateJson===i&&this.hasUpdated||(this.stateJson=i,this.model=t,this.pruneParsed(t),this.requestUpdate("state"))}stateJson="";parsed=new Map;parsedPreview(e,t){if(!t.preview)return null;let i=`${e}::${t.id}`,r=this.parsed.get(i);if(r?.markup===t.preview)return r.node;let a=x(this.ownerDocument,t.preview);return this.parsed.set(i,{markup:t.preview,node:a}),a}pruneParsed(e){let t=new Set;for(let i of e?.inline??[])t.add(`inline::${i.id}`);for(let i of e?.sections??[])for(let r of i.items)t.add(`${i.title??""}::${r.id}`);for(let i of this.parsed.keys())t.has(i)||this.parsed.delete(i)}get disabled(){return this.locked}set disabled(e){this.locked=v(e),this.requestUpdate("disabled")}get open(){return this.opened}set open(e){let t=v(e)&&!this.unavailable()&&this.getAttribute("mode")!=="panel";if(t!==this.opened&&(this.opened=t,this.cleanup(),this.requestUpdate("open"),t&&this.isConnected)){let i=this.ownerDocument;i.addEventListener("pointerdown",this.onOutside,!0),i.addEventListener("keydown",this.onEscape),i.defaultView?.addEventListener("resize",this.position),i.addEventListener("scroll",this.position,!0),this.position()}}close(){this.endPreview(!0),this.closeMenu(),this.open=!1}dismiss(){clearTimeout(this.previewStartTimer),this.previewStartTimer=void 0,this.closeMenu(),this.open=!1}canPreview(){return this.model?.preview===!0&&!this.model.command&&!this.unavailable()&&this.getAttribute("mode")!=="panel"}startPreview(e){if(!this.canPreview()||this.menu||(clearTimeout(this.previewEndTimer),this.previewing===e))return;clearTimeout(this.previewStartTimer);let t=()=>{let r=this.model;!r||!this.canPreview()||(this.previewing=e,this.fire(this.constructor.previewEvent,{gallery:r.id,itemId:e}))},i=this.constructor;this.previewing!==void 0?t():this.previewStartTimer=setTimeout(t,i.previewDelayMs)}endPreview(e=!1){if(clearTimeout(this.previewStartTimer),this.previewStartTimer=void 0,clearTimeout(this.previewEndTimer),this.previewEndTimer=void 0,this.previewing===void 0)return;let t=()=>{this.previewEndTimer=void 0;let r=this.model;this.previewing!==void 0&&(this.previewing=void 0,this.fire(this.constructor.previewEndEvent,{gallery:r?.id??""}))},i=this.constructor;e?t():this.previewEndTimer=setTimeout(t,i.previewEndDelayMs)}findItem(e){for(let t of this.model?.sections??[]){let i=t.items.find(r=>r.id===e);if(i)return i}return this.model?.inline?.find(t=>t.id===e)}openMenu(e,t,i){this.unavailable()||!this.findItem(e)?.actions?.length||(this.endPreview(!0),this.menu={itemId:e,x:t,y:i},this.ownerDocument.addEventListener("pointerdown",this.onMenuOutside,!0),this.requestUpdate())}closeMenu(){this.menu&&(this.menu=void 0,this.ownerDocument.removeEventListener("pointerdown",this.onMenuOutside,!0),this.requestUpdate())}onMenuOutside=e=>{e.composedPath().some(t=>t.classList?.contains("tile-menu"))||this.closeMenu()};onTileContextMenu(e,t){this.findItem(t)?.actions?.length&&(e.preventDefault(),e.stopPropagation(),this.openMenu(t,e.clientX,e.clientY))}onMenuKey(e){let t=Array.from(e.currentTarget.querySelectorAll("button")),i=t.indexOf(e.target);if(e.key==="Escape"){e.preventDefault(),e.stopPropagation();let r=this.menu?.itemId;this.closeMenu();let a=this.constructor;this.querySelector(`[${a.itemAttribute}="${r}"]`)?.focus()}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault(),e.stopPropagation();let r=e.key==="ArrowDown"?1:-1;t[(i+r+t.length)%t.length]?.focus()}else e.key==="Tab"&&this.closeMenu()}menuTemplate(){let e=this.menu,t=e?this.findItem(e.itemId):void 0;return!e||!t?.actions?.length?"":s`<div
			class="tile-menu"
			role="menu"
			aria-label=${t.label}
			style="left:${e.x}px;top:${e.y}px"
			@keydown=${this.onMenuKey}
		>
			${t.actions.map(i=>s`<button
						type="button"
						role="menuitem"
						class="tile-menu-item"
						data-gallery-action=${i.id}
						@click=${()=>this.pick(e.itemId,i.id)}
						>${i.label}</button
					>`)}
		</div>`}get trigger(){return this.ensureRendered(),this.querySelector(".trigger")}get popup(){this.ensureRendered();let e=this.querySelector(".popup");if(e)return e;let t=this.constructor.popupAttribute,i=this.state?.id;return i===void 0?this.closedPopup.removeAttribute(t):this.closedPopup.setAttribute(t,i),this.closedPopup}closedPopup=Object.assign(this.ownerDocument.createElement("div"),{className:"popup",hidden:!0});triggerIcon(){let e=this.model?.command?.icon??this.getAttribute("icon");if(!e)return null;let t=this.iconNode??=$(this.ownerDocument);return E(t,e)?t:null}iconNode;emptyIcon;stripFit=new B;connectedCallback(){this.setAttribute("data-office-gallery",""),U(this),super.connectedCallback(),this.markHost()}markHost(){this.isConnected&&(this.toggleAttribute("data-command",!!this.model?.command),this.toggleAttribute("data-command-large",!!this.model?.command?.large))}disconnectedCallback(){super.disconnectedCallback(),this.stripFit.disconnect(),this.close(),this.cleanup(),clearTimeout(this.previewStartTimer),clearTimeout(this.previewEndTimer)}unavailable(){let e=this.model;return this.locked||!e||e.disabled===!0||!e.sections.some(t=>t.items.length>0)}pick(e,t){let i=this.model;this.unavailable()||!i||!(i.sections.some(r=>r.items.some(a=>a.id===e))||i.footer?.some(r=>r.id===e))||(this.dismiss(),this.getAttribute("mode")!=="panel"&&this.trigger.focus(),this.fire(this.constructor.pickEvent,t===void 0?{gallery:i.id,itemId:e}:{gallery:i.id,itemId:e,action:t}),this.endPreview(!0))}onTrigger(){if(this.model?.command){this.pick(this.model.sections[0]?.items[0]?.id??"");return}this.open=!this.open}onKey(e){let t=this.getAttribute("mode")==="panel";if(t||this.open){let r=e.target.closest(".tile"),a=r?.closest(".section"),o=Array.from((t?a:this.popup)?.querySelectorAll(".tile:not(:disabled)")??[]),n=r?o.indexOf(r):-1,d=this.model?.sections[Array.from(this.querySelectorAll(".section")).indexOf(a)]?.columns??1,f={ArrowRight:1,ArrowLeft:-1,ArrowDown:d,ArrowUp:-d}[e.key],l=e.key==="Home"?0:e.key==="End"?o.length-1:f===void 0?-1:(n+f+o.length)%o.length;if(n>=0&&l>=0){e.preventDefault(),e.stopPropagation(),o[l]?.focus(),t&&!this.hasAttribute("compact")&&o[l]?.click();return}if(t)return}let i=this.trigger;e.key==="Escape"&&this.open&&(e.stopPropagation(),e.preventDefault(),this.close(),i.focus()),e.key==="ArrowDown"&&e.target===i&&(e.stopPropagation(),e.preventDefault(),this.open=!0,this.popup.querySelector("button:not(:disabled)")?.focus()),(e.key==="Enter"||e.key===" ")&&e.stopPropagation()}onTileKey(e,t){if(e.key!=="ContextMenu"&&!(e.key==="F10"&&e.shiftKey)||!this.findItem(t)?.actions?.length)return;e.preventDefault(),e.stopPropagation();let i=e.currentTarget.getBoundingClientRect();this.openMenu(t,i.left,i.bottom)}onOutside=e=>{e.composedPath().includes(this)||this.close()};onEscape=e=>{e.key==="Escape"&&(e.stopPropagation(),this.close(),this.trigger.focus())};position=()=>{let e=this.ownerDocument.defaultView,t=this.querySelector(".popup");if(!e||!t)return;let i=S(t,this.trigger.getBoundingClientRect());if(!i)return;let{left:r,top:a}=i,o=t.getBoundingClientRect();o.width>0&&(o.left!==r||o.top!==a)&&(t.style.left=`${2*r-o.left}px`,t.style.top=`${2*a-o.top}px`)};cleanup(){let e=this.ownerDocument;e.removeEventListener("pointerdown",this.onOutside,!0),e.removeEventListener("keydown",this.onEscape),e.defaultView?.removeEventListener("resize",this.position),e.removeEventListener("scroll",this.position,!0)}tile(e,t,i,r,a,o=!1){let{itemAttribute:n,compactAttribute:d}=this.constructor,f=this.parsedPreview(e,t);return g`<button
			type="button"
			class="tile"
			${h(d??"")}
			${h(n)}=${t.id}
			?disabled=${a}
			aria-pressed=${String(t.applied===!0)}
			aria-label=${t.label}
			title=${t.title??t.label}
			style=${o?`--office-gallery-preview-width:${i}px;--office-gallery-preview-height:${r}px`:`width:${i+6}px;height:${r+6}px;--office-gallery-preview-width:${i}px;--office-gallery-preview-height:${r}px`}
			@click=${()=>this.pick(t.id)}
			@pointerenter=${l=>{l.pointerType!=="touch"&&this.startPreview(t.id)}}
			@pointerleave=${()=>this.endPreview()}
			@focus=${l=>{l.currentTarget.matches(":focus-visible")&&this.startPreview(t.id)}}
			@blur=${()=>this.endPreview()}
			@contextmenu=${l=>this.onTileContextMenu(l,t.id)}
			@keydown=${l=>this.onTileKey(l,t.id)}
		>${f}${o||this.getAttribute("mode")==="panel"&&!this.hasAttribute("compact")?s`<span class="tile-label">${t.label}</span>`:""}</button>`}lightTemplate(){let e=this.constructor,t=this.model,i=this.unavailable();if(this.getAttribute("mode")==="panel")return s`<div
				class="gallery-panel"
				role="group"
				aria-label=${t?.label??""}
				@keydown=${this.onKey}
				>${(t?.sections??[]).map(c=>this.section(c,i))}</div
			>`;let r=this.getAttribute("mode")==="inline"&&!this.hasAttribute("chevron-only"),a=this.hasAttribute("chevron-only"),o=t?.command,n=t?.label??"",d=t?.sections[0],f=t?.inline??d?.items??[],l=o?o.hint??n:r?t?.moreLabel??`More ${n}`:n,q=this.triggerIcon()??(this.emptyIcon??=$(this.ownerDocument)),M=g`<button
			type="button"
			class="trigger${o?" command":""}${o?.large?" command-large":""}"
			${h(e.compactAttribute??"")}
			${h(e.triggerAttribute)}=${p(t?.id)}
			title=${i?t?.disabledReason??l:l}
			aria-label=${o?n:l}
			aria-description=${p(i?t?.disabledReason:void 0)}
			aria-haspopup=${p(o?void 0:"dialog")}
			aria-expanded=${p(o||!t?void 0:String(this.opened))}
			?disabled=${!t||i}
			@click=${this.onTrigger}
		>${o||!r&&!a?s`${q}<span>${n}</span>`:""}${o?"":s`<span aria-hidden="true">⌄</span>`}</button>`,O=g`<div
			class="popup"
			role="dialog"
			aria-label=${n}
			${h(e.popupAttribute)}=${p(t?.id)}
		>${(t?.sections??[]).map(c=>this.section(c,i))}${this.footer(i)}</div>`;return s`<span class="gallery-view" @keydown=${this.onKey}>
			<div class="strip" ?hidden=${!r} style=${r?"":"display:none"}>
				${r?w(f,c=>c.id,c=>this.tile("inline",c,d?.tileWidth??40,d?.tileHeight??30,i)):""}
			</div>
			${M}${this.opened?O:""}${this.menuTemplate()}${t?.footer?.some(c=>c.input==="color")?s`<input
							type="color"
							class="footer-color-input"
							tabindex="-1"
							aria-hidden="true"
							@change=${this.onColorInput}
						/>`:""}
		</span>`}footer(e){let t=(this.model?.footer??[]).filter(i=>i.input!=="eyedropper"||z(this.ownerDocument)!==void 0);return t.length===0?"":s`<div class="footer" role="group">
			${t.map(i=>s`<button
						type="button"
						class="footer-item"
						data-gallery-footer=${i.id}
						?disabled=${e}
						@click=${()=>this.onFooter(i)}
						>${i.label}</button
					>`)}
		</div>`}onFooter(e){if(e.input==="color"){let t=this.querySelector(".footer-color-input");if(!t)return;t.dataset.galleryFooterInput=e.id,t.value=/^#[0-9a-f]{6}$/iu.test(e.value??"")?e.value:"#000000",this.dismiss(),t.click();return}if(e.input==="eyedropper"){let t=z(this.ownerDocument);if(!t)return;this.dismiss(),new t().open().then(i=>this.pickColor(e.id,i.sRGBHex)).catch(()=>{});return}this.pick(e.id)}pickColor(e,t){let i=t.trim().toLowerCase();/^#[0-9a-f]{6}$/u.test(i)&&this.pick(e,i)}onColorInput=e=>{let t=e.currentTarget,i=t.dataset.galleryFooterInput;i&&this.pickColor(i,t.value)};section(e,t){let i=e.list===!0;return s`<section class="section${i?" list":""}">
			${e.title?s`<div class="heading">${e.title}</div>`:""}
			<div
				class="grid"
				style="grid-template-columns:repeat(${i?1:e.columns}, minmax(0, 1fr))"
			>
				${w(e.items,r=>r.id,r=>this.tile(e.title??"",r,e.tileWidth,e.tileHeight,t,i))}
			</div>
		</section>`}render(){return s`<slot></slot>`}updated(){if(this.model&&this.unavailable()&&this.opened&&this.close(),this.detachedFirstRender)return;T(this.lightTemplate(),this,{host:this}),this.markHost(),this.stripFit.observe(this.getAttribute("mode")==="inline"?this.querySelector(":scope > .gallery-view > .strip"):null),this.opened&&this.position();let e=this.querySelector(".tile-menu");e&&!e.contains(this.ownerDocument.activeElement)&&e.querySelector("button")?.focus()}};function z(e){let t=e.defaultView;return typeof t?.EyeDropper=="function"?t.EyeDropper:void 0}var F=m("office-ui-gallery",()=>G),j=`:host {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-3);
	font-family: var(--office-font);
	font-size: var(--office-font-size);
	color: var(--office-foreground);
}
/* Keep the current chart preview and grouping on screen when the catalogue is long. */
:host([change-only]) office-ui-gallery {
	max-height: min(45vh, 28rem);
	overflow: auto;
	overscroll-behavior: contain;
}
@media (min-width: 760px) {
	:host([change-only]) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		grid-template-rows: auto auto 1fr;
		align-items: start;
	}
	:host([change-only]) office-ui-gallery {
		grid-row: 1 / 4;
		max-height: min(65vh, 32rem);
	}
	:host([change-only]) .preview {
		grid-column: 2;
		grid-row: 1;
	}
	:host([change-only]) .field {
		grid-column: 2;
		grid-row: 2;
	}
}
[hidden] {
	display: none !important;
}
.field {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
}
.field > span {
	font-size: var(--office-font-size-sm);
	color: var(--office-muted-foreground);
}
.field small {
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
}
input,
select,
textarea {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-control-height-md);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: inherit;
	font: inherit;
}
textarea {
	font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
	resize: vertical;
}
input:focus-visible,
select:focus-visible,
textarea:focus-visible,
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: 0;
}
.preview {
	display: flex;
	align-items: center;
	justify-content: center;
	aspect-ratio: 360 / 220;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
}
.preview svg {
	max-width: 100%;
	height: auto;
}
`,D={chartType:"Chart type",grouping:"Grouping",title:"Chart title",data:"Chart data",dataHint:"One row per line, values separated by tabs or commas. The first row names the series.",preview:"Preview"},L={width:96,height:60},K={width:360,height:220},_=class extends b{static styles=y(j);static properties={changeOnly:{type:Boolean,attribute:"change-only",reflect:!0}};choice={type:"",grouping:"",title:""};typeList=[];groupingList=[];grouped=[];text=D;draw;constructor(){super(),this.changeOnly=!1}get types(){return this.typeList}set types(e){this.typeList=e,!this.choice.type&&e[0]&&(this.choice={...this.choice,type:e[0].id}),this.requestUpdate("types")}get groupings(){return this.groupingList}set groupings(e){this.groupingList=e,!this.choice.grouping&&e[0]&&(this.choice={...this.choice,grouping:e[0].id}),this.requestUpdate("groupings")}get groupedTypes(){return this.grouped}set groupedTypes(e){this.grouped=e,this.requestUpdate("groupedTypes")}get labels(){return this.text}set labels(e){this.text={...D,...e},this.requestUpdate("labels")}get drawPreview(){return this.draw}set drawPreview(e){this.draw=e,this.requestUpdate("drawPreview")}get value(){return{...this.choice}}set value(e){this.choice={...e},this.requestUpdate("value")}edit(e){this.choice={...this.choice,...e},this.requestUpdate("value"),this.fire("office-chart-change",this.value)}picked(e){let t=e.detail.itemId;this.typeList.some(i=>i.id===t)&&this.edit({type:t})}svg(e,t){try{return this.draw?.(e,K,t)??""}catch{return""}}updated(){let e=this.renderRoot.querySelector("office-ui-gallery");e&&(e.state={id:"chart-type",label:this.text.chartType,sections:[{columns:this.changeOnly?3:4,tileWidth:L.width,tileHeight:L.height,items:this.typeList.map(i=>({id:i.id,label:i.label,applied:i.id===this.choice.type,preview:this.svg({...this.choice,type:i.id,title:""},!0)}))}]});let t=this.renderRoot.querySelector(".preview");if(t){let i=x(this.ownerDocument,this.svg(this.choice,!1));t.replaceChildren(...i?[i]:[])}}render(){F(this.ownerDocument.defaultView?.customElements);let e=this.text,t=this.groupingList.length>0&&this.grouped.includes(this.choice.type);return s`<office-ui-gallery
				mode="panel"
				@office-gallery-pick=${i=>this.picked(i)}
			></office-ui-gallery
			>${t?s`<label class="field"
							><span>${e.grouping}</span
							><select
								data-key="grouping"
								aria-label=${e.grouping}
								@change=${i=>this.edit({grouping:i.target.value})}
								>${this.groupingList.map(i=>s`<option
											value=${i.id}
											?selected=${i.id===this.choice.grouping}
											>${i.label}</option
										>`)}</select
							></label
						>`:u}${this.changeOnly?u:s`<label class="field"
							><span>${e.title}</span
							><input
								data-key="title"
								type="text"
								aria-label=${e.title}
								.value=${this.choice.title}
								@input=${i=>this.edit({title:i.target.value})}
						/></label>`}${this.choice.data===void 0||this.changeOnly?u:s`<label class="field"
							><span>${e.data}</span
							><textarea
								data-key="data"
								rows="5"
								spellcheck="false"
								aria-label=${e.data}
								.value=${this.choice.data}
								@input=${i=>this.edit({data:i.target.value})}
							></textarea
							><small>${e.dataHint}</small></label
						>`} <div class="preview" role="img" aria-label=${e.preview}></div>`}},ee=m("office-ui-chart-picker",()=>_);export{F as a,ee as b};
