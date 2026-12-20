import{a as O,b as x,c as q,d as B,e as F}from"./chunk-6A6HAZJF.js";import{d as H}from"./chunk-LZOGVYON.js";import{a as T}from"./chunk-H7RAACLU.js";import{c as L}from"./chunk-AEWGVVGO.js";import{f as s,j as h,o as U,s as D,x as A}from"./chunk-JOBBE2TZ.js";import{g as M}from"./chunk-UUNCPDUX.js";import"./chunk-UVZTUPJE.js";import"./chunk-ME22KADD.js";import"./chunk-WCVV4XSL.js";import{a as _,b as N}from"./chunk-RUBCOD6O.js";import"./chunk-IYWUY3VA.js";function W(e,n,t){let{manifest:i}=n,o=e.querySelector("[data-office-add-in-status]");o||(o=e.ownerDocument.createElement("div"),o.dataset.officeAddInStatus="",o.setAttribute("role","status"),o.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)",e.append(o)),o.textContent="";let r=o;if(e.ownerDocument.defaultView?.requestAnimationFrame(()=>{r.textContent=t("{name} installed.").replace("{name}",i.name)}),L(e.ownerDocument))return!1;let c=e.querySelector("office-ui-ribbon, pptx-ui-ribbon-tabs"),p=`${B}${i.id}.`,a=[...c?.shadowRoot?.querySelectorAll('[role="tab"]')??[]].find(({dataset:f})=>f.tab?.startsWith(p));return a?(a.click(),a.focus(),!0):!1}var z=/^WA\d{1,16}$/i;function G(e){let n=e.trim();if(z.test(n))return n.toUpperCase();if(n.length>2048||!/^https:\/\//i.test(n)||/[\\\s]/.test(n))return;let t;try{t=new URL(n)}catch{return}if(t.username||t.password||t.port||n.split("/")[2]?.includes("@"))return;let i=t.pathname.split("/").filter(Boolean).at(-1)??"",o=(()=>{switch(t.hostname){case"appsource.microsoft.com":case"marketplace.microsoft.com":return/\/(?:product|marketplace\/apps)\/office\//i.test(t.pathname)?[i]:[];case"store.office.com":return/\/app\.aspx$/i.test(t.pathname)?t.searchParams.getAll("assetid"):[];case"go.microsoft.com":return/^\/fwlink\/?$/i.test(t.pathname)?t.searchParams.getAll("templateid"):[];default:return[]}})(),[r]=o;if(o.length===1&&r&&z.test(r))return r.toUpperCase()}var X={word:"Word",excel:"Excel",powerpoint:"PowerPoint"};function j(e,n){let{manifest:t}=e,{permissions:i,origins:o}=q(e,void 0,n),r=t.icons.slice(0,8),c=t.tabs.flatMap(({groups:a})=>a.flatMap(({commands:f})=>f.filter(u=>u.kind==="inactive"&&u.issue.kind==="unsupported"&&u.issue.feature==="built-in ribbon tab"))),p=`unplaced-${t.id}`;return s`<dl>
			<dt>${n("Declared publisher")}</dt><dd>${t.publisher}</dd>
			<dt>${n("Supported hosts")}</dt
			><dd>${t.hosts.map(a=>X[a]).join(", ")}</dd>
			<dt>${n("Requirements")}</dt>
			<dd
				>${[...new Set(t.requirements.map(({name:a,minVersion:f,maxVersion:u})=>`${a} ${f}${u?` - ${u}`:""}`))].join(", ")||n("None")}</dd
			>
			<dt>${n("Icons")}</dt>
			<dd
				>${r.length?r.map(a=>a.kind==="package"&&a.preview?s`<img
											src=${a.preview}
											width="32"
											height="32"
											alt=${n("Icon preview")}
										/>`:s`<span class="icon-placeholder">
											${A("addIns","tile-icon")}
											${a.kind==="remote"?new URL(a.url).hostname:n("Icon preview unavailable")}
										</span>`):n("None")}</dd
			>
			<dt>${n("Origins this add-in may load")}</dt><dd>${o||n("None")}</dd>
		</dl>
		${c.length?s` <p id=${p}
							>${n("This editor cannot add commands to built-in ribbon tabs.")}</p
						>
						<ul
							>${c.map(a=>s`
									<li
										><button type="button" disabled aria-describedby=${p}
											>${a.label}</button
										></li
									>
								`)}</ul
						>`:h}
		<p>${n("This add-in requests:")}</p>
		<ul
			>${i.map(a=>s`<li>${a}</li>`)}</ul
		>`}function J(e,n,t,i){let{manifest:o}=e,{description:r,update:c}=q(e,n,t),p=n?.digest===e.digest;return s`<section aria-labelledby="consent-title" class="consent">
		<h3 id="consent-title" tabindex="-1">${t("Review add-in permissions")}</h3>
		<p class="tile-name">${o.name} (${o.version})</p><p>${r}</p>
		${c?s`<p>${c}</p>`:h} ${j(e,t)}
		<p
			>${t(i.persistent?"Save this add-in in host preferences.":"Install for this editor session.")}</p
		>
		<p>${i.reason??t("This add-in runs only when opened.")}</p>
		${x(o,t).map(a=>s`<p>${a}</p>`)}
		${p?s`<p>${t("This add-in is already installed.")}</p>`:h}
	</section>`}function Q(e,n,t,i){let o=t(n?"Update":"Install"),r=n?.digest===e.digest;return s`<button type="button" slot="footer" ?disabled=${i.busy} @click=${i.cancel}
			>${t("Cancel")}</button
		><button
			type="button"
			slot="footer"
			class="primary"
			aria-label=${`${o} ${e.manifest.name}`}
			?disabled=${r||i.busy}
			@click=${i.confirm}
			>${o}</button
		>`}var Y="https://marketplace.microsoft.com/en-us/marketplace/apps?product=office",E="upload-unavailable";function Z(e){try{let n=new URL(e);if(n.protocol==="https:"&&!n.username&&!n.password)return n.href}catch{}}function k(e,n,t,i){return s`<li class="tile"
		>${i?s`<img class="tile-icon" src=${i} alt="" />`:A("addIns","tile-icon")}<div
			class="tile-body"
		>
			<p class="tile-name">${e}</p>
			<div class="tile-actions">${n}</div>${t}
		</div></li
	>`}function ee({session:e,pivot:n,query:t,busy:i,open:o,change:r,read:c}){let{installed:p,tabs:a,catalog:f,storefront:u,t:b,locale:S,product:V,launcher:C}=e,R=t.trim().toLocaleLowerCase(S),w=m=>m.toLocaleLowerCase(S).includes(R),g=(m,d,l,v)=>s`<button
			type="button"
			aria-label=${`${b(m)} ${d}`}
			?disabled=${i||!!v}
			aria-describedby=${v??h}
			@click=${l}
			>${b(m)}</button
		>`,K=new Set(a.map(({id:m})=>m)),$=[];switch(n){case"My Add-ins":$=a.filter(({label:d})=>w(d)).map(({id:d,label:l,open:v})=>{let y=f.find(I=>I.id===d)?.remove;return k(l,[g("Open",l,()=>o(v)),y?g("Remove",l,()=>r(y)):h])});for(let d of p.values()){let{manifest:l}=d;if(!w(l.name))continue;let{reason:v}=C.pane(d),y=`pane-unavailable-${l.id}`;$.push(k(`${l.name} (${l.version})`,[g("Open",l.name,()=>o(()=>{C.open(d,void 0,e.restoreFocus)}),v?y:void 0),g("Remove",l.name,()=>r(()=>e.remove(l.id)))],s`${v?s`<p id=${y}>${v}</p>`:h}
							${x(l,b).map(I=>s`<p>${I}</p>`)}
							<details class="tile-details"
								><summary>${b("Add-in details")}</summary>
								${j(d,b)}
							</details>`,O(l)))}break;case"Admin Managed":$=f.filter(({id:d,label:l})=>!K.has(d)&&w(l)).map(({label:d,install:l})=>k(d,g("Install",d,()=>r(l))));break;case"Store":if(u==="off")break;if(u.kind==="catalog"){$=u.entries.filter(({label:d})=>w(d)).map(d=>k(d.label,g("Install",d.label,()=>c(l=>d.read(l)),V==="visio"?E:void 0)));break}let m=Z(u.url??Y);if(m)return s`<p
						>${b("Browse add-ins for Microsoft Office. This editor runs add-ins supplied by its host.")}</p
					>
					<a href=${m} target="_blank" rel="noopener noreferrer"
						>${u.label??b("Browse Microsoft Marketplace")}</a
					>`;break}return $.length?s`<ul class="tiles"
				>${$}</ul
			>`:s`<p class="empty"
				>${b(R?"No matching add-ins.":"No add-ins are available in this editor.")}</p
			>`}var P=["My Add-ins","Admin Managed","Store"];function te(e){let{session:n}=e,{t,storefront:i,product:o}=n,r=i==="off"?P.slice(0,2):P,c=o==="visio",p=t("Local add-in installation is unavailable in Visio."),a=t("Search add-ins");return s`<div
			class="pivots"
			role="tablist"
			aria-label=${t("Office Add-ins")}
			@keydown=${f=>e.key(f,r)}
		>
			${r.map((f,u)=>s`<button
						type="button"
						role="tab"
						id=${`pivot-${u}`}
						aria-selected=${String(e.pivot===f)}
						aria-controls="list"
						tabindex=${e.pivot===f?0:-1}
						@click=${()=>e.select(f)}
						>${t(f)}</button
					>`)}
		</div>
		<div id="list" role="tabpanel" aria-labelledby=${`pivot-${r.indexOf(e.pivot)}`}>
			<div class="tools">
				<input
					type="search"
					aria-label=${a}
					placeholder=${a}
					maxlength="120"
					.value=${e.query}
					@input=${e.search}
				/>
				<button
					id="upload"
					class="link"
					type="button"
					?disabled=${c||e.busy}
					aria-describedby=${c?E:e.error?"add-in-error":h}
					@click=${e.pick}
					>${t("Upload My Add-in")}</button
				>
				<input
					hidden
					type="file"
					accept=".xml,.json,.zip"
					aria-label=${t("Choose a local add-in file")}
					?disabled=${c||e.busy}
					@change=${e.upload}
				/>
			</div>
			${e.alert}
			${c?s`<p class="empty" id=${E}>${p}</p>`:h}
			${e.marketplace}
			${ee({session:n,pivot:e.pivot,query:e.query,busy:e.busy,open:e.open,change:e.change,read:e.read})}
		</div>`}function ne(e,n,t){if(!e.resolver||e.product==="visio")return h;let{t:i}=e;return s`<form class="tools" @submit=${t}>
		<label for="marketplace-link">${i("Add from Marketplace link")}</label>
		<input id="marketplace-link" type="text" maxlength="2048" ?disabled=${n} />
		<button type="submit" ?disabled=${n}>${i("Review add-in")}</button>
	</form>`}var ie=`:host {
	display: contents;
}
office-ui-dialog {
	z-index: 1201;
}
office-ui-dialog::part(box) {
	width: min(760px, calc(100vw - 32px));
	min-width: 0;
	max-width: none;
	height: min(540px, calc(100dvh - 32px));
	box-shadow: var(--office-shadow-lg);
}
office-ui-dialog::part(body) {
	flex: 1;
	min-height: 0;
	overflow-wrap: anywhere;
}
.pivots,
.tools,
.tile-actions {
	display: flex;
	gap: var(--office-space-3);
	align-items: center;
	flex-wrap: wrap;
}
.pivots {
	border-bottom: var(--office-border-width) solid var(--office-border);
	margin-bottom: var(--office-space-4);
}
button,
input[type='search'] {
	box-sizing: border-box;
	min-height: var(--office-target-size);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	padding: var(--office-space-1) var(--office-space-3);
	color: var(--office-foreground);
	background: var(--office-background);
	font: inherit;
}
button {
	cursor: pointer;
}
button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
button:enabled:hover {
	background: var(--office-surface);
}
button:focus-visible,
input:focus-visible,
a:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.pivots button {
	border: 0;
	border-bottom: var(--office-border-width-thick) solid transparent;
	border-radius: 0;
	text-transform: uppercase;
}
.pivots button[aria-selected='true'] {
	border-color: var(--office-accent);
	font-weight: var(--office-font-weight-bold);
}
@media (forced-colors: active) {
	.pivots button[aria-selected='true'] {
		forced-color-adjust: none;
		border-color: Highlight;
		background: Highlight;
		color: HighlightText;
	}
}
input[type='search'] {
	flex: 1 1 14rem;
	min-width: 0;
	background: var(--office-field-background);
	color: var(--office-field-foreground);
}
a,
a:visited,
button.link:enabled {
	color: var(--office-accent-ink);
}
button.link {
	border-color: transparent;
	text-decoration: underline;
	text-underline-offset: 0.15em;
}
.tiles {
	list-style: none;
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
	gap: var(--office-space-3);
	padding: 0;
	margin: var(--office-space-4) 0;
}
.tile {
	display: flex;
	align-items: flex-start;
	gap: var(--office-space-3);
	padding: var(--office-space-4);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
}
.icon-placeholder {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
}
.tile-icon {
	object-fit: contain;
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: var(--office-accent-ink);
	stroke-width: var(--office-icon-stroke);
}
.tile-name,
dt {
	font-weight: var(--office-font-weight-bold);
}
.tile-name {
	margin: 0;
}
.tile-actions,
.tile-details {
	margin-top: var(--office-space-3);
}
.tile-details summary {
	cursor: pointer;
}
.tile-details[open] > :not(summary) {
	margin-inline-start: var(--office-space-4);
}
.empty,
.status {
	color: var(--office-muted-foreground);
}
.error {
	color: var(--office-danger);
}
.error:empty,
.status:empty {
	margin: 0;
}
h3 {
	font-size: var(--office-font-size-lg);
	margin: 0 0 var(--office-space-4);
}
h3:focus {
	outline: none;
}
dd {
	margin: var(--office-space-1) 0 var(--office-space-3);
}
button.primary:enabled {
	background: var(--office-accent);
	border-color: var(--office-accent);
	color: var(--office-accent-foreground);
}
button.primary:enabled:hover {
	filter: brightness(0.92);
}
[slot='footer'] {
	min-width: var(--office-dialog-button-min-width);
}
@media (forced-colors: active) {
	.pivots button[aria-selected='true'] {
		border-bottom-color: Highlight;
	}
}
`,re=class extends D{static styles=U(ie);#t;#o="My Add-ins";#d="";#r="";#i="";#n;#e;#s;#a=new AbortController;show(e,n){this.#t=F(e,n),this.#t.syncTabs(),e.host.addEventListener(N,()=>this.requestUpdate(),{signal:this.#a.signal});for(let i of e.scopes)i.addEventListener(_,()=>this.requestUpdate(),{signal:this.#a.signal});this.#o=e.mode==="getAddIns"&&this.#t.storefront!=="off"?"Store":"My Add-ins",this.requestUpdate(),this.shell?.show(),this.renderRoot.querySelector('input[type="search"]')?.focus();let t=H(e.host);this.#t.restore&&this.restore(this.#t,t?()=>t:this.#t.restore)}async restore(e,n){let t=this.#e=new AbortController;this.requestUpdate();try{await n(t.signal),t.signal.aborted||e.syncTabs()}catch{this.#i=e.t("Could not load saved add-ins.")}finally{this.#e=void 0,t.signal.aborted||this.requestUpdate()}}get shell(){return this.renderRoot.querySelector("office-ui-dialog")}disconnectedCallback(){super.disconnectedCallback(),this.#e?.abort(),this.#a.abort()}close(){this.remove(),this.#s?this.#s():this.#t?.restoreFocus()}pivot(e){this.#o=e,this.#r="",this.#i="",this.requestUpdate()}pivotKey(e,n){let t=n.indexOf(this.#o),i=e.key==="Home"?n[0]:e.key==="End"?n.at(-1):e.key==="ArrowRight"?n[(t+1)%n.length]:e.key==="ArrowLeft"?n[(t+n.length-1)%n.length]:void 0;i&&(e.preventDefault(),this.pivot(i),this.renderRoot.querySelector('[aria-selected="true"]')?.focus())}upload=e=>{let n=e.currentTarget;if(!(n instanceof HTMLInputElement))return;let t=n.files?.[0];n.value="",t&&this.read(()=>t)};resolve=e=>{e.preventDefault();let n=this.#t;if(!n?.resolver||this.#e)return;let t=this.renderRoot.querySelector("#marketplace-link"),i=G(t?.value??"");if(!i){this.showError(n.t("Enter a Microsoft Marketplace link or asset ID.")),t?.focus();return}let o=n.resolver;this.read(r=>o(i,r),"#marketplace-link")};async read(e,n="#upload"){let t=this.#t;if(!t||t.product==="visio"||this.#e)return;let i=this.#e=new AbortController;this.#i="",this.#r=t.t("Loading add-ins\u2026"),this.requestUpdate();let o;try{if(o=await import("./add-in-manifest-file-BGPSO4WY-DKBQQTJI.js"),i.signal.aborted||!this.shell?.open)return;let r=await e(i.signal);if(i.signal.aborted||!this.shell?.open)return;let{addIn:c,bytes:p}=await o.readAddInInput(r,{...t.manifestOptions(),host:t.product});if(i.signal.aborted||!this.shell?.open)return;this.#n={addIn:c,bytes:p,previous:t.installed.get(c.manifest.id)},this.#r="",this.#i=""}catch(r){this.#r="",this.showError(t.t(o?.addInError(r)??"Could not update the add-in."))}finally{if(this.#e=void 0,this.shell?.open){this.requestUpdate();let r=this.#n?"#consent-title":n;this.renderRoot.querySelector(r)?.focus()}}}confirm(){let e=this.#n,n=this.#t;!e||!n||this.change(async()=>{await n.install(e),this.#s=()=>{W(n.host,e.addIn,n.t)||n.restoreFocus()}})}cancel(){this.#n=void 0,this.#r="",this.#i="",this.requestUpdate(),this.renderRoot.querySelector('input[type="search"]')?.focus()}async change(e){if(!this.#e){this.#e=new AbortController,this.#r="",this.#i="",this.requestUpdate();try{await e(),this.shell?.close()}catch{this.showError(this.#t?.t("Could not update the add-in.")??"")}finally{this.#e=void 0,this.shell?.open&&this.requestUpdate()}}}showError(e){this.#i=e,this.requestUpdate(),this.updateComplete.then(()=>this.renderRoot.querySelector('[role="alert"]')?.scrollIntoView?.({block:"nearest"}))}renderError(){return s`<p id="add-in-error" class="error" role="alert">${this.#i}</p>`}render(){let e=this.#t;if(!e)return h;let{t:n}=e;return s`<office-ui-dialog
			.heading=${n("Office Add-ins")}
			.closeLabel=${n("Close dialog")}
			@office-dialog-closed=${t=>{t.target===t.currentTarget&&this.close()}}
		>
			${this.#n?s`${this.renderError()}${J(this.#n.addIn,this.#n.previous,n,{persistent:!!e.restore,reason:e.launcher.pane(this.#n.addIn).reason})}`:te({session:e,pivot:this.#o,query:this.#d,busy:!!this.#e,error:this.#i,alert:this.renderError(),marketplace:this.#o==="My Add-ins"?ne(e,!!this.#e,this.resolve):h,select:t=>this.pivot(t),key:(t,i)=>this.pivotKey(t,i),search:t=>{t.currentTarget instanceof HTMLInputElement&&(this.#d=t.currentTarget.value,this.requestUpdate())},pick:()=>this.renderRoot.querySelector('input[type="file"]')?.click(),upload:this.upload,open:t=>{this.#s=t,this.shell?.close()},change:t=>{this.change(t)},read:t=>{this.read(t)}})}
			<p class="status" role="status">${this.#r}</p>
			${this.#n?Q(this.#n.addIn,this.#n.previous,n,{cancel:()=>this.cancel(),confirm:()=>this.confirm(),busy:!!this.#e}):s`<button type="button" slot="footer" @click=${()=>this.shell?.close()}
							>${n("Close")}</button
						>`}
		</office-ui-dialog>`}},oe=M("office-ui-add-ins-dialog",()=>re,[T]);function he(e,n,t){let{host:i}=e,o=i.ownerDocument.defaultView?.customElements;oe(o);let r=i.ownerDocument.createElement("office-ui-add-ins-dialog");if(!(!("show"in r)||typeof r.show!="function"))return t.append(r),r.show(e,n),r}export{re as OfficeUiAddInsDialog,oe as defineAddInsDialog,he as mountAddInsDialog};
