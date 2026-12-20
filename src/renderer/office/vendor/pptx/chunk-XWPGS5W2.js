import{a as Ae}from"./chunk-MW2ASFBD.js";import{c as Lt,f as Ee}from"./chunk-CUGW5QWW.js";import{a as Mt,b as Rt}from"./chunk-ZPT4PMRN.js";import{a as Pt,b as Le}from"./chunk-QIYFIKBY.js";import{a as R,b as Bt,c as Dt,d as Ft,e as Ot,f as D}from"./chunk-WPTXCIVK.js";import{a as w}from"./chunk-A3W3YLJ5.js";import{a as Be,b as Ut}from"./chunk-NQQOYJSW.js";import{a as ze}from"./chunk-H7RAACLU.js";import{a as Et,b as oe}from"./chunk-AEWGVVGO.js";import{d as ie,f as c,g as kt,h as xt,i as W,j as v,l as $t,m as Ct,n as At,o as x,p as C,r as St,s as $,v as Se,w as Tt,x as L}from"./chunk-JOBBE2TZ.js";import{g as k,h as M,i as y}from"./chunk-UUNCPDUX.js";import{a as Te,b as zt}from"./chunk-WCVV4XSL.js";import{$a as I,Ya as ct,Za as dt,_a as ft,ab as _,bb as ne,ca as ot,cb as ut,db as H,eb as ht,fb as ke,ga as rt,gb as pt,hb as bt,ia as at,ib as xe,ja as st,jb as gt,ka as lt,kb as vt,la as te,lb as $e,mb as mt,nb as yt,ob as wt,pb as Ce}from"./chunk-Z2JOPILP.js";import{i as ye,j as we,k as it}from"./chunk-OWEF242K.js";import{j as Qe,k as Je,l as Xe,n as et,t as tt,u as me}from"./chunk-H7IE5TVB.js";import{f as nt}from"./chunk-YYK5ISLZ.js";var N=Bt(class extends Dt{constructor(e){if(super(e),e.type!==R.PROPERTY&&e.type!==R.ATTRIBUTE&&e.type!==R.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!Ft(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===W||t===v)return t;let n=e.element,i=e.name;if(e.type===R.PROPERTY){if(t===n[i])return W}else if(e.type===R.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(i))return W}else if(e.type===R.ATTRIBUTE&&n.getAttribute(i)===t+"")return W;return Ot(e),t}});var It=Symbol.for(""),Un=e=>{if(e?.r===It)return e?._$litStatic$},B=e=>({_$litStatic$:e,r:It});var qt=new Map,De=e=>(t,...n)=>{let i=n.length,o,r,a=[],s=[],l,d=0,f=!1;for(;d<i;){for(l=t[d];d<i&&(r=n[d],(o=Un(r))!==void 0);)l+=o+t[++d],f=!0;d!==i&&s.push(r),a.push(l),d++}if(d===i&&a.push(t[i]),f){let h=a.join("$$lit$$");(t=qt.get(h))===void 0&&(a.raw=a,qt.set(h,t=a)),n=s}return e(t,...n)},O=De(c),Ma=De(kt),Ra=De(xt);var u=(e,t)=>({key:`chartFormat.${e}`,fallback:t}),b=(e,t,n,i)=>({value:e,label:u(t,n),...i}),Ve=e=>Math.round(e??0);function F(e,t="#000000"){return e&&/^#?[0-9a-f]{6}$/iu.test(e)?`#${e.replace(/^#/u,"").toUpperCase()}`:t}var qn=(e,t)=>e.replace(/\{\{(\w+)\}\}/gu,(n,i)=>String(t?.[i]??""));function mn(e,t){let n=Object.entries(e.paramTexts??{}).map(([r,a])=>[r,mn(a,t)]),i=e.params||n.length>0?{...e.params,...Object.fromEntries(n)}:void 0,o=t(e.key,i,e.fallback);return qn(o&&o!==e.key?o:e.fallback,i)}var In=["circle","relaxedInset","cross","coolSlant","angle","softRound","convex","slope","divot","riblet","hardEdge","artDeco"],_n=["warmMatte","matte","plastic","metal","dkEdge","softEdge","flat","softmetal","clear","powder","translucentPowder"],Hn=[["threePt","Three Point"],["balanced","Balanced"],["soft","Soft"],["harsh","Harsh"],["flood","Flood"],["contrasting","Contrasting"],["flat","Flat"],["twoPt","Two Point"],["brightRoom","Bright Room"]],Nn=()=>[{value:"none",label:u("marker.none","None")},...In.map(e=>({value:e,label:u(`bevel.${e}`,e)}))],de=(e,t,n,i)=>({id:e,kind:"number",label:u(t,n),value:Math.round(i*100)/100,min:0,max:1584,step:.5,unit:"pt"});function _t(e,t){let n=[{id:`threeD.bevel${e}`,kind:"select",label:e==="Top"?u("bevelTop","Top bevel"):u("bevelBottom","Bottom bevel"),value:t?.type??"none",choices:Nn()}];return t&&n.push(de(`threeD.bevel${e}Width`,"width","Width",t.width),de(`threeD.bevel${e}Height`,"height","Height",t.height)),n}function jn(e){return{id:"threeD",title:u("section.threeD","3-D Format"),fields:[..._t("Top",e.bevelTop),..._t("Bottom",e.bevelBottom),{id:"threeD.depthColor",kind:"color",label:u("depthColor","Depth color"),value:F(e.depth?.color)},de("threeD.depthSize","depthSize","Depth size",e.depth?.size??0),{id:"threeD.contourColor",kind:"color",label:u("contourColor","Contour color"),value:F(e.contour?.color)},de("threeD.contourSize","contourSize","Contour size",e.contour?.size??0),{id:"threeD.material",kind:"select",label:u("material","Material"),value:e.material??"warmMatte",choices:_n.map(t=>({value:t,label:u(`material.${t}`,t)}))},{id:"threeD.lighting",kind:"select",label:u("lighting","Lighting"),value:e.lighting??"threePt",choices:Hn.map(([t,n])=>({value:t,label:u(`lighting.${t}`,n)}))}],note:u("threeDSaveNote","3-D settings are saved for Office; this preview does not reproduce every 3-D effect.")}}var Vn={color:"#000000",transparency:60,blur:4,distance:3,angle:45},Kn={color:"#4472C4",transparency:60,radius:5},U=(e,t,n,i,o,r,a=1)=>({id:e,kind:"number",label:u(t,n),value:Math.round(i*100)/100,min:0,max:o,step:a,unit:r});function yn(e,t){let n={id:`${e}shadow`,title:u("section.shadow","Shadow"),fields:[{id:`${e}shadow.enabled`,kind:"checkbox",label:u("shadow.enabled","Outer shadow"),value:!!t}]};return t&&n.fields.push({id:`${e}shadow.color`,kind:"color",label:u("color","Color"),value:F(t.color)},U(`${e}shadow.transparency`,"transparency","Transparency",t.transparency??0,100,"%"),U(`${e}shadow.blur`,"blur","Blur",t.blur,100,"pt",.5),U(`${e}shadow.angle`,"angle","Angle",t.angle,359,"\xB0"),U(`${e}shadow.distance`,"distance","Distance",t.distance,200,"pt",.5)),n}function wn(e,t){let n={id:`${e}glow`,title:u("section.glow","Glow"),fields:[{id:`${e}glow.enabled`,kind:"checkbox",label:u("glow.enabled","Glow"),value:!!t}]};return t&&n.fields.push({id:`${e}glow.color`,kind:"color",label:u("color","Color"),value:F(t.color)},U(`${e}glow.radius`,"size","Size",t.radius,150,"pt",.5),U(`${e}glow.transparency`,"transparency","Transparency",t.transparency??0,100,"%")),n}function Gn(e){let t=e.effects??{};return[yn("",t.shadow),wn("",t.glow),{id:"softEdges",title:u("section.softEdges","Soft Edges"),fields:[U("softEdge.size","size","Size",t.softEdge??0,100,"pt",.5)]},...e.support.threeD&&e.threeD?[jn(e.threeD)]:[]]}var Wn=`:host {
	display: flex;
	align-items: center;
	gap: var(--office-space-3);
	min-height: var(--office-status-bar-height);
	padding: 0 var(--office-space-2);
	font-size: var(--office-font-size-xs);
	background: var(--office-surface);
	color: var(--office-foreground);
	border-top: var(--office-border-width) solid var(--office-border);
	font-family: var(--office-font);
}
::slotted([slot='end']) {
	margin-inline-start: auto;
}
.bar {
	display: contents;
}
[hidden] {
	display: none !important;
}
:host([data-controlled]) {
	display: block;
	flex: none;
	padding: 0;
	gap: 0;
}
:host([data-controlled]) .bar {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	width: 100%;
	min-height: var(--office-status-bar-height);
	padding: var(--office-space-0) var(--office-space-2);
	color: var(--office-muted-foreground);
}
:host([data-controlled]) ::slotted([slot='end']) {
	margin-inline-start: 0;
}
.items {
	display: flex;
	flex: 0 1 auto;
	align-items: center;
	min-width: 0;
	overflow: hidden;
}
.item {
	flex: 0 1 auto;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
/* The page counter is the one text that stays whole. */
.item[aria-live] {
	flex: none;
}
.item + .item::before {
	content: '';
	display: inline-block;
	width: var(--office-border-width);
	height: var(--office-space-3);
	margin: 0 var(--office-space-2);
	vertical-align: middle;
	background: var(--office-border);
	opacity: var(--office-status-bar-separator-opacity);
}
.item.sr,
.item.sr::before {
	position: absolute;
	width: var(--office-space-px);
	height: var(--office-space-px);
	margin: calc(-1 * var(--office-space-px));
	padding: 0;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}
.item.sr::before {
	display: none;
}
.item.saving {
	color: var(--office-warning);
}
.item.error {
	color: var(--office-danger);
}
.spacer {
	flex: 1;
}
.toggles,
.group {
	display: flex;
	align-items: center;
	gap: var(--office-space-0);
}
/* The cards look (look.ts) turns the view switcher and the zoom into pills. */
.group {
	border-radius: var(--_office-look-pill, 0);
	background: var(--_office-look-pill-track, transparent);
}
.group button {
	border-radius: var(--_office-look-pill, var(--office-radius-sm));
}
.sep {
	flex: none;
	width: var(--office-border-width);
	height: var(--office-space-3);
	margin: 0 var(--office-space-0);
	background: var(--office-border);
	opacity: var(--office-status-bar-separator-opacity);
}
.bar button {
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--office-space-1);
	min-width: var(--office-control-height-xs);
	min-height: var(--office-control-height-xs);
	padding: var(--office-space-1);
	border: 0;
	border-radius: var(--office-radius-sm);
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
	touch-action: manipulation;
}
.bar button:hover {
	background: var(--office-selected);
	color: var(--office-foreground);
}
.bar button[aria-pressed='true'] {
	color: var(--office-accent-ink);
}
.bar button:active {
	opacity: 0.8;
}
.bar button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.bar svg {
	flex: none;
	width: var(--office-icon-size);
	height: var(--office-icon-size);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.toggle svg,
.zoom-step svg {
	width: var(--office-icon-size-sm);
	height: var(--office-icon-size-sm);
}
.zoom-fit {
	min-width: var(--office-zoom-value-width);
	font-variant-numeric: tabular-nums;
}
@media (max-width: 767px) {
	.narrow-hide,
	.toggle .label {
		display: none !important;
	}
}
@media (pointer: coarse) {
	.bar button {
		min-width: var(--office-touch-target, 44px);
		min-height: var(--office-touch-target, 44px);
	}
}
@media (forced-colors: active) {
	:host {
		background: Canvas;
		color: CanvasText;
		border-top-color: CanvasText;
	}
	.bar button {
		color: ButtonText;
	}
	.bar button:hover {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	.bar button[aria-pressed='true'] {
		border: var(--office-border-width) solid Highlight;
	}
	.bar button:focus-visible {
		outline-color: Highlight;
	}
	.sep,
	.item + .item::before {
		background: CanvasText;
	}
}
`,kn=e=>`${Math.round(e)}%`,Yn=(e,t)=>`${kn(e)}, ${t}`,Zn=class extends ${static activateEvent="office-status-activate";static styles=x(Wn);static properties={label:{type:String},hasCollaboration:{state:!0}};model;constructor(){super(),this.label=null,this.hasCollaboration=!1}get state(){return this.model}set state(e){this.model=e??void 0,this.toggleAttribute("data-controlled",this.model!==void 0),this.requestUpdate("state")}activate(e){this.fire(this.constructor.activateEvent,{id:e})}onKeydown(e){let{key:t,ctrlKey:n,metaKey:i,altKey:o}=e;(t===" "||t==="Enter")&&!n&&!i&&!o&&e.stopPropagation()}willUpdate(){this.setAttribute("role","group"),this.hasAttribute("aria-label")||this.setAttribute("aria-label",this.label??"Status")}button(e,t){return c`<button
			type="button"
			class=${e}
			data-id=${t.id}
			title=${t.label}
			aria-label=${t.label}
			aria-pressed=${w(t.pressed===void 0?void 0:String(t.pressed))}
			?hidden=${t.hidden===!0}
			?disabled=${t.disabled===!0}
			@click=${()=>this.activate(t.id)}
			@keydown=${this.onKeydown}
			>${L(t.icon,"icon")}${t.text?c`<span class="label">${t.text}</span>`:""}</button
		>`}zoomStep(e,t,n){return c`<button
			type="button"
			class="zoom-step"
			data-id=${e}
			title=${t}
			aria-label=${t}
			@click=${()=>this.activate(e)}
			@keydown=${this.onKeydown}
			>${L(n,"icon")}</button
		>`}render(){let e=this.model,t=e?.items??[],n=e?.toggles??[],i=e?.views||[],o=e?.zoom,r=i.every(f=>f.hidden===!0),a=n.every(f=>f.hidden===!0),s=!o||o.hidden===!0,l=o?kn(o.percent):"",d=o?Yn(o.percent,o.fitLabel):"";return c`
			<div class="bar" part="bar">
				<span class="items" ?hidden=${t.length===0}>
					${D(t,f=>f.id,f=>c`<span
								class="item${f.tone==="saving"?" saving":""}${f.tone==="error"?" error":""}${f.narrowHide?" narrow-hide":""}${f.srOnly?" sr":""}"
								data-item=${f.id}
								title=${w(f.title)}
								aria-live=${w(f.live?"polite":void 0)}
								>${f.text}</span
							>`)}
				</span>
				<slot></slot>
				<span class="spacer" ?hidden=${!e}></span>
				<slot name="summary"></slot>
				<span class="toggles" ?hidden=${a}>
					${D(n,f=>f.id,f=>this.button("toggle",f))}
				</span>
				<i class="sep tight" aria-hidden="true" ?hidden=${r||a}></i>
				<div class="group views" part="views" ?hidden=${r}>
					${D(i,f=>f.id,f=>this.button("view",f))}
				</div>
				<i class="sep tight" aria-hidden="true" ?hidden=${!this.hasCollaboration}></i>
				<slot
					name="collaboration"
					@slotchange=${f=>this.hasCollaboration=f.target.assignedNodes().length>0}
				></slot>
				<slot name="end"></slot>
				<i class="sep tight" aria-hidden="true" ?hidden=${s}></i>
				<div class="group zoom" part="zoom" ?hidden=${s}>
					${this.zoomStep("zoomOut",o?.outLabel??"",o?.outIcon??"minus")}
					<button
						type="button"
						class="zoom-fit"
						data-id="zoomFit"
						title=${o?.fitLabel??""}
						aria-label=${d}
						@click=${()=>this.activate("zoomFit")}
						@keydown=${this.onKeydown}
						>${l}</button
					>${this.zoomStep("zoomIn",o?.inLabel??"",o?.inIcon??"plus")}</div
				>
			</div>
		`}},as=k("office-ui-status-bar",()=>Zn),Qn=`:host {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-0);
	font-size: var(--office-font-size-xs);
	color: var(--office-foreground);
	font-family: var(--office-font);
}
button {
	box-sizing: border-box;
	display: inline-grid;
	place-items: center;
	min-width: var(--office-target-size);
	min-height: var(--office-target-size);
	padding: 0;
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	font-size: var(--office-font-size-lg);
	line-height: 1;
	cursor: pointer;
}
button:hover:not(:disabled) {
	background: var(--office-background);
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
button:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}
input {
	width: var(--office-zoom-slider-width);
	min-width: var(--office-zoom-slider-min-width);
	margin: 0 var(--office-space-0);
}
output {
	min-width: var(--office-zoom-value-width);
	text-align: center;
	font-variant-numeric: tabular-nums;
}
svg {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
:host(:not([fit])) .fit {
	display: none;
}

@media (pointer: coarse), (max-width: 767px) {
	input {
		flex: 1;
	}
}
@media (forced-colors: active) {
	button {
		color: ButtonText;
	}
	button:disabled {
		color: GrayText;
	}
}
`,xn=`.office-range-control {
	accent-color: var(--office-accent);
}
.office-range-control:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
.office-range-control:disabled {
	opacity: 0.5;
	cursor: not-allowed;
}
`;function $n(e){return c`<input
		class="office-range-control"
		type="range"
		aria-label=${e.label}
		aria-valuetext=${e.valueText}
		min=${e.min}
		max=${e.max}
		step=${e.step??1}
		.value=${String(e.value)}
		?disabled=${e.disabled}
		@input=${t=>{e.disabled||e.onInput(t.target.valueAsNumber)}}
		@change=${()=>{e.disabled||e.onChange()}}
	/>`}var Ht=(e,t,n)=>Math.min(n,Math.max(t,Math.round(e))),re=(e,t)=>Number.isFinite(e)?e:t,Jn=class extends ${static styles=x(Qn,xn);static properties={value:{type:Number,reflect:!0,noAccessor:!0},min:{type:Number},max:{type:Number},step:{type:Number},disabled:C,fit:{type:String,reflect:!0},label:{type:String},outLabel:{type:String,attribute:"out-label"},inLabel:{type:String,attribute:"in-label"},sliderLabel:{type:String,attribute:"slider-label"}};requested=100;constructor(){super(),this.min=10,this.max=400,this.step=10,this.disabled=!1,this.fit=null,this.label=null,this.outLabel=null,this.inLabel=null,this.sliderLabel=null}get value(){return Ht(this.requested,this.low,this.high)}set value(e){let t=this.value;this.requested=re(Number(e),100),this.requestUpdate("value",t)}get low(){return re(this.min,10)}get high(){return Math.max(this.low,re(this.max,400))}stepBy(e){let t=Math.max(1,re(this.step,10)),n=this.value,i=e>0?Math.floor(n/t)*t+t:Math.ceil(n/t)*t-t;this.commit(i,"change")}commit(e,t){if(y(this.disabled))return;let n=Ht(e,this.low,this.high);n===this.value&&t==="change"||(this.value=n,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),t==="change"&&this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0})))}willUpdate(){this.setAttribute("role","group"),this.setAttribute("aria-label",this.label??"Zoom")}render(){let{value:e}=this,t=y(this.disabled),n=this.fit||"Fit",i=this.outLabel||"Zoom out",o=this.inLabel||"Zoom in";return c`
			<button
				type="button"
				aria-label=${i}
				title=${i}
				?disabled=${t||e<=this.low}
				@click=${()=>this.stepBy(-1)}
				>−</button
			>
			${$n({label:this.sliderLabel||"Zoom",value:e,valueText:`${e}%`,min:this.low,max:this.high,disabled:t,onInput:r=>this.commit(r,"input"),onChange:()=>this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))})}
			<button
				type="button"
				aria-label=${o}
				title=${o}
				?disabled=${t||e>=this.high}
				@click=${()=>this.stepBy(1)}
				>+</button
			>
			<output>${e}%</output>
			<button
				class="fit"
				type="button"
				aria-label=${n}
				title=${n}
				?disabled=${t}
				@click=${()=>this.fire("office-command",{command:"zoom-fit"})}
				>${L("fitPage","fit-icon")}</button
			>
		`}},ss=k("office-ui-zoom-slider",()=>Jn),Xn=`:host {
	display: inline-flex;
	position: relative;
	flex: none;
}
`,ei=`[data-office-gallery] {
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
`,Nt=At(ei),Fe=new WeakSet;function ti(e){let t=e.getRootNode();if(Fe.has(t))return;let n=e.ownerDocument,i=n.defaultView?.CSSStyleSheet;if(i&&"adoptedStyleSheets"in t&&"replaceSync"in i.prototype)try{let r=new i;r.replaceSync(Nt),t.adoptedStyleSheets=[...t.adoptedStyleSheets,r],Fe.add(t);return}catch{}let o=n.createElement("style");o.dataset.officeGalleryStyles="",o.textContent=Nt,(t.nodeType===9?n.head:t).append(o),Fe.add(t)}var ni="data-strip-clipped";function jt(e){let t=e.getBoundingClientRect();for(let n of e.querySelectorAll(":scope > .tile")){let i=n.getBoundingClientRect(),o=t.width>0&&(i.right>t.right+.5||i.left<t.left-.5);n.toggleAttribute(ni,o)}}var ii=class{#t=null;#e;observe(e){e!==this.#t&&(this.disconnect(),this.#t=e,e&&typeof ResizeObserver=="function"&&(this.#e=new ResizeObserver(()=>jt(e)),this.#e.observe(e))),e&&jt(e)}disconnect(){this.#e?.disconnect(),this.#e=void 0,this.#t=null}};function oi(e){let t=e.gap??4,n=e.margin??8,i=Math.max(0,e.viewportHeight-e.anchor.bottom-t-n),o=Math.max(0,e.anchor.top-t-n),r=e.height>i&&o>i?"above":"below",a=r==="above"?o:i,s=Math.min(e.height,a),l=r==="above"?e.anchor.top-t-s:e.anchor.bottom+t;return{left:Math.max(n,Math.min(e.anchor.left,e.viewportWidth-e.width-n)),top:Math.max(n,l),maxHeight:s<e.height?s:null,side:r}}function ri(e,t,n={}){let i=e.ownerDocument.defaultView;if(!i)return null;e.style.removeProperty("max-height"),e.dataset.popupCapped!==void 0&&(e.style.removeProperty("overflow-y"),delete e.dataset.popupCapped);let{width:o,height:r}=e.getBoundingClientRect(),a=oi({anchor:t,width:o,height:r,viewportWidth:i.innerWidth,viewportHeight:i.innerHeight,...n});return a.maxHeight!==null&&(e.style.maxHeight=`${a.maxHeight}px`,i.getComputedStyle(e).overflowY==="visible"&&(e.style.overflowY="auto",e.dataset.popupCapped="")),e.style.left=`${a.left}px`,e.style.top=`${a.top}px`,a}var ai=class extends ${static pickEvent="office-gallery-pick";static previewEvent="office-gallery-preview";static previewEndEvent="office-gallery-preview-end";static previewDelayMs=120;static previewEndDelayMs=60;static triggerAttribute="data-gallery";static popupAttribute="data-gallery-popup";static itemAttribute="data-gallery-item";static compactAttribute=null;static styles=x(Xn);static get observedAttributes(){return[...super.observedAttributes,"mode","chevron-only","icon","compact"]}model;locked=!1;opened=!1;previewing;previewStartTimer;previewEndTimer;menu;attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e==="mode"&&n==="panel"&&this.close(),this.requestUpdate()}get state(){return this.model}set state(e){let t=e??void 0,n=t?JSON.stringify(t):"";this.stateJson===n&&this.hasUpdated||(this.stateJson=n,this.model=t,this.pruneParsed(t),this.requestUpdate("state"))}stateJson="";parsed=new Map;parsedPreview(e,t){if(!t.preview)return null;let n=`${e}::${t.id}`,i=this.parsed.get(n);if(i?.markup===t.preview)return i.node;let o=Ae(this.ownerDocument,t.preview);return this.parsed.set(n,{markup:t.preview,node:o}),o}pruneParsed(e){let t=new Set;for(let n of e?.inline??[])t.add(`inline::${n.id}`);for(let n of e?.sections??[])for(let i of n.items)t.add(`${n.title??""}::${i.id}`);for(let n of this.parsed.keys())t.has(n)||this.parsed.delete(n)}get disabled(){return this.locked}set disabled(e){this.locked=y(e),this.requestUpdate("disabled")}get open(){return this.opened}set open(e){let t=y(e)&&!this.unavailable()&&this.getAttribute("mode")!=="panel";if(t!==this.opened&&(this.opened=t,this.cleanup(),this.requestUpdate("open"),t&&this.isConnected)){let n=this.ownerDocument;n.addEventListener("pointerdown",this.onOutside,!0),n.addEventListener("keydown",this.onEscape),n.defaultView?.addEventListener("resize",this.position),n.addEventListener("scroll",this.position,!0),this.position()}}close(){this.endPreview(!0),this.closeMenu(),this.open=!1}dismiss(){clearTimeout(this.previewStartTimer),this.previewStartTimer=void 0,this.closeMenu(),this.open=!1}canPreview(){return this.model?.preview===!0&&!this.model.command&&!this.unavailable()&&this.getAttribute("mode")!=="panel"}startPreview(e){if(!this.canPreview()||this.menu||(clearTimeout(this.previewEndTimer),this.previewing===e))return;clearTimeout(this.previewStartTimer);let t=()=>{let i=this.model;!i||!this.canPreview()||(this.previewing=e,this.fire(this.constructor.previewEvent,{gallery:i.id,itemId:e}))},n=this.constructor;this.previewing!==void 0?t():this.previewStartTimer=setTimeout(t,n.previewDelayMs)}endPreview(e=!1){if(clearTimeout(this.previewStartTimer),this.previewStartTimer=void 0,clearTimeout(this.previewEndTimer),this.previewEndTimer=void 0,this.previewing===void 0)return;let t=()=>{this.previewEndTimer=void 0;let i=this.model;this.previewing!==void 0&&(this.previewing=void 0,this.fire(this.constructor.previewEndEvent,{gallery:i?.id??""}))},n=this.constructor;e?t():this.previewEndTimer=setTimeout(t,n.previewEndDelayMs)}findItem(e){for(let t of this.model?.sections??[]){let n=t.items.find(i=>i.id===e);if(n)return n}return this.model?.inline?.find(t=>t.id===e)}openMenu(e,t,n){this.unavailable()||!this.findItem(e)?.actions?.length||(this.endPreview(!0),this.menu={itemId:e,x:t,y:n},this.ownerDocument.addEventListener("pointerdown",this.onMenuOutside,!0),this.requestUpdate())}closeMenu(){this.menu&&(this.menu=void 0,this.ownerDocument.removeEventListener("pointerdown",this.onMenuOutside,!0),this.requestUpdate())}onMenuOutside=e=>{e.composedPath().some(t=>t.classList?.contains("tile-menu"))||this.closeMenu()};onTileContextMenu(e,t){this.findItem(t)?.actions?.length&&(e.preventDefault(),e.stopPropagation(),this.openMenu(t,e.clientX,e.clientY))}onMenuKey(e){let t=Array.from(e.currentTarget.querySelectorAll("button")),n=t.indexOf(e.target);if(e.key==="Escape"){e.preventDefault(),e.stopPropagation();let i=this.menu?.itemId;this.closeMenu();let o=this.constructor;this.querySelector(`[${o.itemAttribute}="${i}"]`)?.focus()}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault(),e.stopPropagation();let i=e.key==="ArrowDown"?1:-1;t[(n+i+t.length)%t.length]?.focus()}else e.key==="Tab"&&this.closeMenu()}menuTemplate(){let e=this.menu,t=e?this.findItem(e.itemId):void 0;return!e||!t?.actions?.length?"":c`<div
			class="tile-menu"
			role="menu"
			aria-label=${t.label}
			style="left:${e.x}px;top:${e.y}px"
			@keydown=${this.onMenuKey}
		>
			${t.actions.map(n=>c`<button
						type="button"
						role="menuitem"
						class="tile-menu-item"
						data-gallery-action=${n.id}
						@click=${()=>this.pick(e.itemId,n.id)}
						>${n.label}</button
					>`)}
		</div>`}get trigger(){return this.ensureRendered(),this.querySelector(".trigger")}get popup(){this.ensureRendered();let e=this.querySelector(".popup");if(e)return e;let t=this.constructor.popupAttribute,n=this.state?.id;return n===void 0?this.closedPopup.removeAttribute(t):this.closedPopup.setAttribute(t,n),this.closedPopup}closedPopup=Object.assign(this.ownerDocument.createElement("div"),{className:"popup",hidden:!0});triggerIcon(){let e=this.model?.command?.icon??this.getAttribute("icon");if(!e)return null;let t=this.iconNode??=Se(this.ownerDocument);return Tt(t,e)?t:null}iconNode;emptyIcon;stripFit=new ii;connectedCallback(){this.setAttribute("data-office-gallery",""),ti(this),super.connectedCallback(),this.markHost()}markHost(){this.isConnected&&(this.toggleAttribute("data-command",!!this.model?.command),this.toggleAttribute("data-command-large",!!this.model?.command?.large))}disconnectedCallback(){super.disconnectedCallback(),this.stripFit.disconnect(),this.close(),this.cleanup(),clearTimeout(this.previewStartTimer),clearTimeout(this.previewEndTimer)}unavailable(){let e=this.model;return this.locked||!e||e.disabled===!0||!e.sections.some(t=>t.items.length>0)}pick(e,t){let n=this.model;this.unavailable()||!n||!(n.sections.some(i=>i.items.some(o=>o.id===e))||n.footer?.some(i=>i.id===e))||(this.dismiss(),this.getAttribute("mode")!=="panel"&&this.trigger.focus(),this.fire(this.constructor.pickEvent,t===void 0?{gallery:n.id,itemId:e}:{gallery:n.id,itemId:e,action:t}),this.endPreview(!0))}onTrigger(){if(this.model?.command){this.pick(this.model.sections[0]?.items[0]?.id??"");return}this.open=!this.open}onKey(e){let t=this.getAttribute("mode")==="panel";if(t||this.open){let o=e.target.closest(".tile"),r=o?.closest(".section"),a=Array.from((t?r:this.popup)?.querySelectorAll(".tile:not(:disabled)")??[]),s=o?a.indexOf(o):-1,l=this.model?.sections[Array.from(this.querySelectorAll(".section")).indexOf(r)]?.columns??1,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:l,ArrowUp:-l}[e.key],f=e.key==="Home"?0:e.key==="End"?a.length-1:d===void 0?-1:(s+d+a.length)%a.length;if(s>=0&&f>=0){e.preventDefault(),e.stopPropagation(),a[f]?.focus(),t&&!this.hasAttribute("compact")&&a[f]?.click();return}if(t)return}let n=this.trigger;e.key==="Escape"&&this.open&&(e.stopPropagation(),e.preventDefault(),this.close(),n.focus()),e.key==="ArrowDown"&&e.target===n&&(e.stopPropagation(),e.preventDefault(),this.open=!0,this.popup.querySelector("button:not(:disabled)")?.focus()),(e.key==="Enter"||e.key===" ")&&e.stopPropagation()}onTileKey(e,t){if(e.key!=="ContextMenu"&&!(e.key==="F10"&&e.shiftKey)||!this.findItem(t)?.actions?.length)return;e.preventDefault(),e.stopPropagation();let n=e.currentTarget.getBoundingClientRect();this.openMenu(t,n.left,n.bottom)}onOutside=e=>{e.composedPath().includes(this)||this.close()};onEscape=e=>{e.key==="Escape"&&(e.stopPropagation(),this.close(),this.trigger.focus())};position=()=>{let e=this.ownerDocument.defaultView,t=this.querySelector(".popup");if(!e||!t)return;let n=ri(t,this.trigger.getBoundingClientRect());if(!n)return;let{left:i,top:o}=n,r=t.getBoundingClientRect();r.width>0&&(r.left!==i||r.top!==o)&&(t.style.left=`${2*i-r.left}px`,t.style.top=`${2*o-r.top}px`)};cleanup(){let e=this.ownerDocument;e.removeEventListener("pointerdown",this.onOutside,!0),e.removeEventListener("keydown",this.onEscape),e.defaultView?.removeEventListener("resize",this.position),e.removeEventListener("scroll",this.position,!0)}tile(e,t,n,i,o,r=!1){let{itemAttribute:a,compactAttribute:s}=this.constructor,l=this.parsedPreview(e,t);return O`<button
			type="button"
			class="tile"
			${B(s??"")}
			${B(a)}=${t.id}
			?disabled=${o}
			aria-pressed=${String(t.applied===!0)}
			aria-label=${t.label}
			title=${t.title??t.label}
			style=${r?`--office-gallery-preview-width:${n}px;--office-gallery-preview-height:${i}px`:`width:${n+6}px;height:${i+6}px;--office-gallery-preview-width:${n}px;--office-gallery-preview-height:${i}px`}
			@click=${()=>this.pick(t.id)}
			@pointerenter=${d=>{d.pointerType!=="touch"&&this.startPreview(t.id)}}
			@pointerleave=${()=>this.endPreview()}
			@focus=${d=>{d.currentTarget.matches(":focus-visible")&&this.startPreview(t.id)}}
			@blur=${()=>this.endPreview()}
			@contextmenu=${d=>this.onTileContextMenu(d,t.id)}
			@keydown=${d=>this.onTileKey(d,t.id)}
		>${l}${r||this.getAttribute("mode")==="panel"&&!this.hasAttribute("compact")?c`<span class="tile-label">${t.label}</span>`:""}</button>`}lightTemplate(){let e=this.constructor,t=this.model,n=this.unavailable();if(this.getAttribute("mode")==="panel")return c`<div
				class="gallery-panel"
				role="group"
				aria-label=${t?.label??""}
				@keydown=${this.onKey}
				>${(t?.sections??[]).map(g=>this.section(g,n))}</div
			>`;let i=this.getAttribute("mode")==="inline"&&!this.hasAttribute("chevron-only"),o=this.hasAttribute("chevron-only"),r=t?.command,a=t?.label??"",s=t?.sections[0],l=t?.inline??s?.items??[],d=r?r.hint??a:i?t?.moreLabel??`More ${a}`:a,f=this.triggerIcon()??(this.emptyIcon??=Se(this.ownerDocument)),h=O`<button
			type="button"
			class="trigger${r?" command":""}${r?.large?" command-large":""}"
			${B(e.compactAttribute??"")}
			${B(e.triggerAttribute)}=${w(t?.id)}
			title=${n?t?.disabledReason??d:d}
			aria-label=${r?a:d}
			aria-description=${w(n?t?.disabledReason:void 0)}
			aria-haspopup=${w(r?void 0:"dialog")}
			aria-expanded=${w(r||!t?void 0:String(this.opened))}
			?disabled=${!t||n}
			@click=${this.onTrigger}
		>${r||!i&&!o?c`${f}<span>${a}</span>`:""}${r?"":c`<span aria-hidden="true">⌄</span>`}</button>`,p=O`<div
			class="popup"
			role="dialog"
			aria-label=${a}
			${B(e.popupAttribute)}=${w(t?.id)}
		>${(t?.sections??[]).map(g=>this.section(g,n))}${this.footer(n)}</div>`;return c`<span class="gallery-view" @keydown=${this.onKey}>
			<div class="strip" ?hidden=${!i} style=${i?"":"display:none"}>
				${i?D(l,g=>g.id,g=>this.tile("inline",g,s?.tileWidth??40,s?.tileHeight??30,n)):""}
			</div>
			${h}${this.opened?p:""}${this.menuTemplate()}${t?.footer?.some(g=>g.input==="color")?c`<input
							type="color"
							class="footer-color-input"
							tabindex="-1"
							aria-hidden="true"
							@change=${this.onColorInput}
						/>`:""}
		</span>`}footer(e){let t=(this.model?.footer??[]).filter(n=>n.input!=="eyedropper"||Vt(this.ownerDocument)!==void 0);return t.length===0?"":c`<div class="footer" role="group">
			${t.map(n=>c`<button
						type="button"
						class="footer-item"
						data-gallery-footer=${n.id}
						?disabled=${e}
						@click=${()=>this.onFooter(n)}
						>${n.label}</button
					>`)}
		</div>`}onFooter(e){if(e.input==="color"){let t=this.querySelector(".footer-color-input");if(!t)return;t.dataset.galleryFooterInput=e.id,t.value=/^#[0-9a-f]{6}$/iu.test(e.value??"")?e.value:"#000000",this.dismiss(),t.click();return}if(e.input==="eyedropper"){let t=Vt(this.ownerDocument);if(!t)return;this.dismiss(),new t().open().then(n=>this.pickColor(e.id,n.sRGBHex)).catch(()=>{});return}this.pick(e.id)}pickColor(e,t){let n=t.trim().toLowerCase();/^#[0-9a-f]{6}$/u.test(n)&&this.pick(e,n)}onColorInput=e=>{let t=e.currentTarget,n=t.dataset.galleryFooterInput;n&&this.pickColor(n,t.value)};section(e,t){let n=e.list===!0;return c`<section class="section${n?" list":""}">
			${e.title?c`<div class="heading">${e.title}</div>`:""}
			<div
				class="grid"
				style="grid-template-columns:repeat(${n?1:e.columns}, minmax(0, 1fr))"
			>
				${D(e.items,i=>i.id,i=>this.tile(e.title??"",i,e.tileWidth,e.tileHeight,t,n))}
			</div>
		</section>`}render(){return c`<slot></slot>`}updated(){if(this.model&&this.unavailable()&&this.opened&&this.close(),this.detachedFirstRender)return;$t(this.lightTemplate(),this,{host:this}),this.markHost(),this.stripFit.observe(this.getAttribute("mode")==="inline"?this.querySelector(":scope > .gallery-view > .strip"):null),this.opened&&this.position();let t=this.querySelector(".tile-menu");t&&!t.contains(this.ownerDocument.activeElement)&&t.querySelector("button")?.focus()}};function Vt(e){let t=e.defaultView;return typeof t?.EyeDropper=="function"?t.EyeDropper:void 0}var si=k("office-ui-gallery",()=>ai),li=`:host {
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
`,Kt={chartType:"Chart type",grouping:"Grouping",title:"Chart title",data:"Chart data",dataHint:"One row per line, values separated by tabs or commas. The first row names the series.",preview:"Preview"},Gt={width:96,height:60},ci={width:360,height:220},di=class extends ${static styles=x(li);static properties={changeOnly:{type:Boolean,attribute:"change-only",reflect:!0}};choice={type:"",grouping:"",title:""};typeList=[];groupingList=[];grouped=[];text=Kt;draw;constructor(){super(),this.changeOnly=!1}get types(){return this.typeList}set types(e){this.typeList=e,!this.choice.type&&e[0]&&(this.choice={...this.choice,type:e[0].id}),this.requestUpdate("types")}get groupings(){return this.groupingList}set groupings(e){this.groupingList=e,!this.choice.grouping&&e[0]&&(this.choice={...this.choice,grouping:e[0].id}),this.requestUpdate("groupings")}get groupedTypes(){return this.grouped}set groupedTypes(e){this.grouped=e,this.requestUpdate("groupedTypes")}get labels(){return this.text}set labels(e){this.text={...Kt,...e},this.requestUpdate("labels")}get drawPreview(){return this.draw}set drawPreview(e){this.draw=e,this.requestUpdate("drawPreview")}get value(){return{...this.choice}}set value(e){this.choice={...e},this.requestUpdate("value")}edit(e){this.choice={...this.choice,...e},this.requestUpdate("value"),this.fire("office-chart-change",this.value)}picked(e){let t=e.detail.itemId;this.typeList.some(n=>n.id===t)&&this.edit({type:t})}svg(e,t){try{return this.draw?.(e,ci,t)??""}catch{return""}}updated(){let e=this.renderRoot.querySelector("office-ui-gallery");e&&(e.state={id:"chart-type",label:this.text.chartType,sections:[{columns:this.changeOnly?3:4,tileWidth:Gt.width,tileHeight:Gt.height,items:this.typeList.map(n=>({id:n.id,label:n.label,applied:n.id===this.choice.type,preview:this.svg({...this.choice,type:n.id,title:""},!0)}))}]});let t=this.renderRoot.querySelector(".preview");if(t){let n=Ae(this.ownerDocument,this.svg(this.choice,!1));t.replaceChildren(...n?[n]:[])}}render(){si(this.ownerDocument.defaultView?.customElements);let e=this.text,t=this.groupingList.length>0&&this.grouped.includes(this.choice.type);return c`<office-ui-gallery
				mode="panel"
				@office-gallery-pick=${n=>this.picked(n)}
			></office-ui-gallery
			>${t?c`<label class="field"
							><span>${e.grouping}</span
							><select
								data-key="grouping"
								aria-label=${e.grouping}
								@change=${n=>this.edit({grouping:n.target.value})}
								>${this.groupingList.map(n=>c`<option
											value=${n.id}
											?selected=${n.id===this.choice.grouping}
											>${n.label}</option
										>`)}</select
							></label
						>`:v}${this.changeOnly?v:c`<label class="field"
							><span>${e.title}</span
							><input
								data-key="title"
								type="text"
								aria-label=${e.title}
								.value=${this.choice.title}
								@input=${n=>this.edit({title:n.target.value})}
						/></label>`}${this.choice.data===void 0||this.changeOnly?v:c`<label class="field"
							><span>${e.data}</span
							><textarea
								data-key="data"
								rows="5"
								spellcheck="false"
								aria-label=${e.data}
								.value=${this.choice.data}
								@input=${n=>this.edit({data:n.target.value})}
							></textarea
							><small>${e.dataHint}</small></label
						>`} <div class="preview" role="img" aria-label=${e.preview}></div>`}},ls=k("office-ui-chart-picker",()=>di),fi=`/* The box is a native modal <dialog>, so it enters the top layer and sits above any other modal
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
`,ui=0,hi=class extends ${static resultEvent="office-message-dialog-result";static styles=x(fi);static properties={kind:{type:String},tone:{type:String},heading:{type:String},message:{type:String},confirmLabel:{type:String,attribute:"confirm-label"},cancelLabel:{type:String,attribute:"cancel-label"},inputLabel:{type:String,attribute:"input-label"},passwordPrompt:{type:Boolean,attribute:!1},value:{type:String},placeholder:{type:String}};settled=!1;returnFocus=null;uid=`office-message-${++ui}`;constructor(){super(),this.kind="confirm",this.tone="default",this.heading="",this.message="",this.confirmLabel="OK",this.cancelLabel="Cancel",this.inputLabel="",this.passwordPrompt=!1,this.value="",this.placeholder="",this.addEventListener("keydown",e=>this.onKey(e))}connectedCallback(){let e=oe(this.ownerDocument);this.returnFocus=e instanceof HTMLElement&&e!==this.ownerDocument.body?e:null,super.connectedCallback(),this.settled=!1,queueMicrotask(()=>{this.isConnected&&this.focusInitial()})}disconnectedCallback(){super.disconnectedCallback(),this.finish(!1);let e=this.returnFocus;this.returnFocus=null,e?.isConnected&&e.focus?.()}get input(){return this.renderRoot.querySelector("input")}openModal(){let e=this.renderRoot.querySelector("dialog.box");if(!(!e||e.open))try{e.showModal(),this.setAttribute("data-modal","")}catch{e.setAttribute("open",""),this.removeAttribute("data-modal")}}initialFocus(){return this.kind==="prompt"?this.input:this.renderRoot.querySelector(this.tone==="danger"&&this.kind==="confirm"?".cancel":".confirm")}focusInitial(){this.ensureRendered(),this.openModal();let e=this.renderRoot.querySelector(".box");(this.initialFocus()??e)?.focus(),this.kind==="prompt"&&this.input?.select()}takePassword(){let e=this.input;if(!this.passwordPrompt||e?.type!=="password")return"";let t=e.value;return e.value="",t}resultDetail(e){let t=e&&this.kind==="prompt"&&!this.passwordPrompt?this.input?.value??this.value:"";return{confirmed:e,value:t}}finish(e){if(this.settled)return;this.settled=!0;let{resultEvent:t}=this.constructor;this.fire(t,this.resultDetail(e))}dismiss(e){this.finish(!1)}accept(){this.finish(!0)}onKey(e){if(e.key==="Escape")e.preventDefault(),e.stopPropagation(),this.dismiss("escape");else if(e.key==="Enter"&&!e.isComposing){if(e.composedPath()[0]instanceof HTMLButtonElement)return;e.preventDefault(),e.stopPropagation(),this.accept()}else if(e.key==="Tab"){let t=this.renderRoot.querySelector(".box");if(!t)return;let n=Et(t),i=oe(this.ownerDocument),o=n.findIndex(a=>a===i),r=n.length-1;(o<0||!e.shiftKey&&o===r||e.shiftKey&&o===0)&&(e.preventDefault(),n[o<0||!e.shiftKey?0:r]?.focus())}}render(){let e=`${this.uid}-title`,t=`${this.uid}-body`;return c`
			<dialog
				class="box"
				role="alertdialog"
				aria-modal="true"
				aria-labelledby=${e}
				aria-describedby=${t}
				tabindex="-1"
				@click=${n=>{n.target===n.currentTarget&&this.dismiss("backdrop")}}
				@cancel=${n=>{n.preventDefault(),this.dismiss("escape")}}
			>
				<div class="content">${this.renderContent(e,t)}</div>
			</dialog>
		`}renderContent(e,t){let n=this.tone==="danger"?"confirm danger":"confirm primary",i=c`<button
			class=${n}
			type="button"
			@click=${()=>this.finish(!0)}
			>${this.confirmLabel}</button
		>`;return c`<h2 id=${e}>${this.heading}</h2>
			<p class="message" id=${t}>${this.message}</p>
			${this.kind==="prompt"?c`<label
							>${this.inputLabel?c`<span>${this.inputLabel}</span>`:v}<input
								type=${this.passwordPrompt?"password":"text"}
								.value=${this.value}
								placeholder=${this.placeholder}
								aria-label=${this.inputLabel||this.heading}
								aria-describedby=${t}
								autocomplete="off"
						/></label>`:v}
			<div class="actions">
				${this.confirmFirst?i:v}${this.kind==="alert"?v:c`<button class="cancel" type="button" @click=${()=>this.finish(!1)}
								>${this.cancelLabel}</button
							>`}${this.confirmFirst?v:i}
			</div>`}get confirmFirst(){return!1}},pi=k("office-ui-message-dialog",()=>hi),Cn=[],Oe=!1;function bi(e){let t=typeof document>"u"?void 0:document;if(!e)return t?.body??null;if(e instanceof ShadowRoot)return e;if(e instanceof Document)return e.body;if(e instanceof Element){if(e.shadowRoot)return e.shadowRoot;let n=e.closest("[data-office-theme]");if(n)return n.shadowRoot??n;let i=e.getRootNode();return i instanceof ShadowRoot?i:e.ownerDocument.body??null}return t?.body??null}function gi(e,t){let n=e.ownerDocument??(e instanceof Document?e:null),i=n?.defaultView?.customElements?.get(t),o=n?.createElement(t)??null;return!o||!i||!(o instanceof i)?null:o}function vi(e,t){if(e.signal?.aborted)return t(e.fallback);let n=bi(e.host);if(!n)return t(e.fallback);e.define();let i=gi(n,e.tag);if(!i)return t(e.fallback);e.configure(i);let{resultEvent:o}=i.constructor,r=l=>{i.removeEventListener(o,s),e.signal?.removeEventListener("abort",a),i.remove(),t(l)},a=()=>r(e.fallback),s=l=>{l.stopPropagation();let d=l.detail;r(e.result(d))};i.addEventListener(o,s),e.signal?.addEventListener("abort",a,{once:!0}),n.appendChild(i)}function An(){if(Oe)return;let e=Cn.shift();if(!e)return;Oe=!0;let t=!1;e.run(()=>{t||(t=!0,Oe=!1,An())})}function mi(e){return new Promise(t=>{Cn.push({run:n=>{let i=!1,o=r=>{i||(i=!0,t(r),n())};try{vi(e,o)}catch{o(e.fallback)}}}),An()})}function Ke(e,t){let n;return mi({tag:"office-ui-message-dialog",define:pi,host:t.host,...t.signal?{signal:t.signal}:{},fallback:{confirmed:!1,value:""},result:i=>{if(!n)return i;let o=n.takePassword();return{confirmed:i.confirmed,value:i.confirmed?o:""}},configure:i=>{let o=i;if(e==="prompt"&&t.password){if(typeof o.takePassword!="function")throw new Error("Masked prompts are unavailable.");n=o,o.passwordPrompt=!0}o.kind=e,o.tone=t.tone??"default",o.heading=t.title,o.message=t.message,t.confirmLabel&&(o.confirmLabel=t.confirmLabel),t.cancelLabel&&(o.cancelLabel=t.cancelLabel),t.label&&(o.inputLabel=t.label),o.value=n?"":t.defaultValue??"",o.placeholder=t.placeholder??""}})}async function cs(e){return(await Ke("confirm",e)).confirmed}async function ds(e){let t=await Ke("prompt",e);return t.confirmed?t.value:null}async function fs(e){await Ke("alert",e)}function q(e){if(Array.isArray(e))return!0;if(typeof e!="object"||e===null)return!1;let t=Object.getPrototypeOf(e);return t===Object.prototype||t===null}function P(e,t){return q(e)?e[t]:void 0}function fe(e,t){return q(e)&&Object.hasOwn(e,t)}function _e(e,t,n,i,o,r){if(!(t===i&&Object.is(e,n))){if(e===void 0&&q(n)){r.created.push(o);for(let a of Object.keys(n))_e(void 0,!1,P(n,a),!0,[...o,a],r);return}if(q(e)&&q(n)&&Array.isArray(e)===Array.isArray(n)){let a=new Set([...Object.keys(e),...Object.keys(n)]);for(let s of a)_e(P(e,s),fe(e,s),P(n,s),fe(n,s),[...o,s],r);return}r.changed.push(o)}}var yi=(e,t)=>e.every((n,i)=>t[i]===n);function wi(e,t,n){let i={changed:[],created:[]};for(let[o,r]of Object.entries(n))_e(P(t,o),fe(t,o),r,!0,[o],i);for(let o of i.created){let r=`created:${JSON.stringify(o)}`;e.has(r)||e.set(r,{path:o,present:!1,value:void 0,created:!0})}for(let o of i.changed){if([...e.values()].some(l=>!l.created&&yi(l.path,o)))continue;let a=t;for(let l of o.slice(0,-1))a=P(a,l);let s=o[o.length-1];e.set(JSON.stringify(o),{path:o,present:fe(a,s),value:P(a,s)})}}function He(e,t,n){let[i,...o]=t,r=Array.isArray(e)?[...e]:{...q(e)?e:{}},a=r;return o.length>0?a[i]=He(a[i],o,n):n.present?a[i]=n.value:Array.isArray(r)?a[i]=void 0:delete a[i],r}function ki(e){return q(e)&&Object.keys(e).length===0}function Wt(e,t){let n={},i=a=>Object.hasOwn(n,a)?n[a]:P(e,a),o=[...t];for(let a of o.filter(s=>!s.created)){let[s,...l]=a.path;s!==void 0&&(n[s]=l.length===0?a.present?a.value:void 0:He(i(s),l,a))}let r=o.filter(a=>a.created).sort((a,s)=>s.path.length-a.path.length);for(let a of r){let[s,...l]=a.path;if(s===void 0)continue;let d=i(s);for(let f of l)d=P(d,f);ki(d)&&(n[s]=l.length===0?void 0:He(i(s),l,a))}return n}function Y(e){return e.trim().toLowerCase()}function us(e){let t,n=r=>t&&t.key===r.key&&(r.value===t.last||t.colors.has(Y(r.color)))?t:void 0,i=r=>{let a=t;if(t=void 0,!a||r&&a.key===r.key)return!1;let s=a.leaves.size>0?e.lookup(a.key):void 0;return s!==void 0&&e.preview(Wt(s,a.leaves.values()),a.key),!0},o=(r,a)=>{let s=e.read(),l=s?n(s):void 0;if(!l&&(i(s)||!a)||!s)return;t=void 0;let d=s.value;if(l&&l.leaves.size>0){let g=Wt(s.value,l.leaves.values());e.preview(g,l.key),d={...s.value,...g}}let f=l?l.start:s.color,h=Y(r)!==Y(f);(h||a)&&e.remember(r);let p=h?e.patch(d,r):void 0;p&&e.commit(p,s.key,r)};return{input(r){let a=e.read(),s=a?n(a):void 0;if(s||i(a),!a)return;s??={key:a.key,start:a.color,colors:new Set([Y(a.color)]),leaves:new Map,last:a.value},t=s,s.last=a.value,s.colors.add(Y(r));let l=e.patch(a.value,r);l&&(wi(s.leaves,a.value,l),e.preview(l,s.key))},change:r=>o(r,!0),blur(r){t&&o(r,!1)}}}function Sn(){return typeof document>"u"?void 0:document.fonts}function xi(e,t=Sn()){if(!t)return!1;try{let n=e.replace(/\\/g,"\\\\").replace(/"/g,'\\"');return t.check(`12px "${n}"`)}catch{return!1}}async function hs(e,t=Sn()){if(!t)return new Set;try{return await t.ready,new Set(e.filter(n=>xi(n,t)))}catch{return new Set}}var $i=`:host {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	overflow-y: auto;
	max-height: 70%;
	pointer-events: none;
}
:host([hidden]) {
	display: none !important;
}
[hidden] {
	display: none !important;
}
svg {
	flex: none;
	width: var(--office-icon-size);
	height: var(--office-icon-size);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.header,
.toast,
.overflow {
	pointer-events: auto;
}
.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 var(--office-space-1);
	color: var(--office-muted-foreground);
	font: 600 var(--office-font-size-xs)/1.4 var(--office-font);
}
.toast {
	box-sizing: border-box;
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	gap: var(--office-space-2);
	padding: var(--office-space-2) var(--office-space-2-5);
	margin-top: var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: var(--office-foreground);
	box-shadow: var(--office-shadow-lg);
	font: var(--office-font-size-sm)/1.4 var(--office-font);
}
.toast svg {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	margin-top: var(--office-space-px);
}
.toast[data-severity='warning'] svg {
	color: var(--office-warning);
}
.toast[data-severity='info'] svg {
	color: var(--office-info);
}
.message {
	flex: 1;
	min-width: 0;
	margin: 0;
	overflow-wrap: anywhere;
}
/* Under the message, on its own row. */
details {
	flex-basis: 100%;
	min-width: 0;
	margin: 0 0 0 calc(var(--office-icon-size-md) + var(--office-space-2));
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
summary {
	cursor: pointer;
	color: var(--office-foreground);
}
summary:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
details ul {
	max-height: 12em;
	overflow-y: auto;
	margin: var(--office-space-1) 0 0;
	padding-inline-start: var(--office-space-4);
}
.overflow {
	margin: var(--office-space-2) 0 0;
	text-align: center;
	color: var(--office-muted-foreground);
	font: var(--office-font-size-xs) var(--office-font);
}
button {
	box-sizing: border-box;
	flex: none;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-width: var(--office-control-height);
	min-height: var(--office-control-height);
	padding: var(--office-space-0) var(--office-space-1);
	border: 0;
	border-radius: var(--office-radius);
	background: transparent;
	color: var(--office-muted-foreground);
	font: inherit;
	cursor: pointer;
	touch-action: manipulation;
}
button:hover {
	background: var(--office-surface);
	color: var(--office-foreground);
}
.dismiss-all {
	font-weight: 500;
	text-decoration: underline;
	text-underline-offset: var(--office-space-0);
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
@media (pointer: coarse) {
	button {
		min-width: var(--office-target-size-touch);
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.toast {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	.toast svg,
	button {
		color: ButtonText;
	}
	button:hover {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	button:focus-visible {
		outline-color: Highlight;
	}
}
`,Ci=5,Ai=class extends ${static requestEvent="office-toasts-request";static testIdPrefix="office-toast";static styles=x($i);model={toasts:[]};get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}willUpdate(e){let{testIdPrefix:t}=this.constructor;this.setAttribute("data-testid",`${t}s`),this.toggleAttribute("hidden",this.model.toasts.length===0)}render(){let{requestEvent:e,testIdPrefix:t}=this.constructor,n=this.model,i=n.toasts.slice(0,Ci),o=(n.overflowCount??0)+n.toasts.length-i.length,r=n.labels??{};return c`
			<div>
				<div class="header">
					<span>${r.title??"Compatibility"}</span>
					<button
						type="button"
						class="dismiss-all"
						data-testid="${t}s-dismiss-all"
						@click=${()=>this.fire(e,{id:"dismissAll"})}
						>${r.dismissAll??"Dismiss all"}</button
					>
				</div>
				${i.map(a=>c`<div
							class="toast"
							role="status"
							data-testid=${t}
							data-code=${w(a.code)}
							data-severity=${a.severity}
						>
							${L(a.severity==="warning"?"warning":"info","icon")}
							<p class="message">${a.message}</p>
							<button
								type="button"
								data-testid="${t}-dismiss"
								aria-label=${r.dismiss??"Dismiss"}
								@click=${()=>this.fire(e,{id:"dismiss",toastId:a.id})}
								>${L("close","icon")}</button
							>
							${a.details?.length?c`<details data-testid="${t}-details">
											<summary>${r.details??"Details"}</summary>
											<ul>
												${a.details.map(s=>c`<li>${s}</li>`)}
											</ul>
										</details>`:""}
						</div>`)}
				${o>0?c`<p class="overflow">+${o}</p>`:""}
			</div>
		`}},ps=k("office-ui-toasts",()=>Ai),Si=`:host {
	position: fixed;
	z-index: 1100;
	display: block;
}
:host([hidden]) {
	display: none !important;
}
.toolbar {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-0);
	padding: var(--office-space-1);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-popover);
	box-shadow: var(--office-shadow-lg);
	font: var(--office-font-size-xs)/1.2 var(--office-font);
}
button {
	box-sizing: border-box;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-2);
	border: 0;
	border-radius: var(--office-radius);
	background: transparent;
	color: var(--office-foreground);
	font: inherit;
	white-space: nowrap;
	cursor: pointer;
	touch-action: manipulation;
}
button:hover {
	background: var(--office-surface);
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
@media (pointer: coarse) {
	button {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.toolbar {
		border-color: CanvasText;
		background: Canvas;
	}
	button {
		color: ButtonText;
	}
	button:hover {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	button:focus-visible {
		outline-color: Highlight;
	}
}
`,Ti=class extends ${static requestEvent="office-paste-options-request";static dismissEvent="office-paste-options-dismiss";static testIdPrefix="office-paste-options";static styles=x(Si);model={left:0,top:0,options:[]};get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}disarm;dismiss(){this.fire(this.constructor.dismissEvent,void 0)}connectedCallback(){super.connectedCallback();let e=this.ownerDocument.defaultView;if(!e)return;let t=i=>{let o=this.renderRoot.querySelector(".toolbar");o&&i.composedPath().includes(o)&&(!(i instanceof KeyboardEvent)||i.key!=="Escape")||this.dismiss()},n=e.setTimeout(()=>{e.addEventListener("pointerdown",t,!0),e.addEventListener("keydown",t,!0)},0);this.disarm=()=>{e.clearTimeout(n),e.removeEventListener("pointerdown",t,!0),e.removeEventListener("keydown",t,!0)}}disconnectedCallback(){super.disconnectedCallback(),this.disarm?.(),this.disarm=void 0}choose(e){this.fire(this.constructor.requestEvent,{format:e.id}),this.dismiss()}willUpdate(){let{left:e,top:t}=this.model;this.hostWrite(()=>{this.style.left=`calc(${e}px + ${ie("--office-space-1")})`,this.style.top=`calc(${t}px + ${ie("--office-space-1")})`})}render(){return c`
			<div
				class="toolbar"
				role="toolbar"
				tabindex="-1"
				aria-label=${this.model.label??"Paste Options"}
				@mousedown=${e=>e.stopPropagation()}
			>
				${D(this.model.options,e=>e.id,e=>c`<button
							type="button"
							data-format=${e.id}
							title=${e.label}
							@click=${()=>this.choose(e)}
							>${e.label}</button
						>`)}
			</div>
		`}},bs=k("office-ui-paste-options",()=>Ti),Ei=`:host {
	display: block;
	flex: none;
}
:host([hidden]) {
	display: none !important;
}
[hidden] {
	display: none !important;
}
svg {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
	color: var(--office-notice-accent);
}
.banner {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-3);
	padding: var(--office-space-1-5) var(--office-space-4);
	border-bottom: var(--office-border-width) solid var(--office-notice-border);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
	font: var(--office-font-size-sm)/1.4 var(--office-font);
}
.text {
	flex: 1 1 auto;
	min-width: 0;
	margin: 0;
}
.form {
	display: flex;
	flex: none;
	align-items: center;
	gap: var(--office-space-2);
}
.sr-only {
	position: absolute;
	width: var(--office-space-px);
	height: var(--office-space-px);
	margin: calc(-1 * var(--office-space-px));
	padding: 0;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}
button,
input {
	font: inherit;
}
button {
	box-sizing: border-box;
	flex: none;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-3);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font-weight: 500;
	cursor: pointer;
	touch-action: manipulation;
}
button.primary {
	border-color: color-mix(in srgb, var(--office-notice-accent) 50%, transparent);
}
button:hover {
	background: color-mix(in srgb, var(--office-notice-accent) 15%, transparent);
}
button:disabled {
	opacity: 0.6;
	cursor: not-allowed;
}
button:focus-visible,
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
input {
	box-sizing: border-box;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid
		color-mix(in srgb, var(--office-notice-accent) 40%, transparent);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
}
.error {
	flex: none;
	color: var(--office-danger);
}
@media (pointer: coarse) {
	button,
	input {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.banner {
		border-bottom-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	svg,
	.error {
		color: CanvasText;
	}
	button,
	input {
		border-color: ButtonText;
		color: ButtonText;
		background: ButtonFace;
	}
	button:focus-visible,
	input:focus-visible {
		outline-color: Highlight;
	}
}
`,zi=class extends ${static requestEvent="office-read-only-request";static testIdPrefix="office-readonly";static styles=x(Ei);model={kind:null,message:""};get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}promptWasOpen=!1;send(e){this.fire(this.constructor.requestEvent,e)}get input(){return this.renderRoot.querySelector("input")}onSubmit(e){e.preventDefault(),this.send({id:"submitPassword",password:this.input?.value??""})}willUpdate(){let{testIdPrefix:e}=this.constructor;this.setAttribute("data-testid",`${e}-banner`),this.model.kind?this.setAttribute("data-kind",this.model.kind):this.removeAttribute("data-kind")}updated(e){let t=this.model.passwordPromptOpen===!0;t&&!this.promptWasOpen?this.input?.focus():!t&&this.promptWasOpen&&this.input&&(this.input.value=""),this.promptWasOpen=t}render(){let{testIdPrefix:e}=this.constructor,t=this.model,n=t.labels??{},i=t.passwordPromptOpen===!0,o=t.passwordError??null;return c`
			<div class="banner" role="status" part="banner">
				${L("lock","icon")}
				<p class="text"
					><strong>${n.title??"Read-only recommended"}</strong>: <span>${t.message}</span></p
				>
				<button
					type="button"
					class="primary"
					data-testid="${e}-edit-anyway"
					?hidden=${i}
					@click=${()=>this.send({id:"editAnyway"})}
					>${n.editAnyway??"Edit anyway"}</button
				>
				<button
					type="button"
					data-testid="${e}-dismiss"
					?hidden=${i}
					@click=${()=>this.send({id:"dismiss"})}
					>${n.dismiss??"Dismiss"}</button
				>
				<form
					class="form"
					data-testid="${e}-password-form"
					?hidden=${!i}
					@submit=${this.onSubmit}
				>
					<label class="sr-only" for="password">${n.passwordLabel??"Password"}</label>
					<input
						id="password"
						type="password"
						autocomplete="off"
						data-testid="${e}-password-input"
						placeholder=${n.passwordPlaceholder??"Password"}
						aria-invalid=${String(o!==null)}
						aria-describedby=${w(o?"error":void 0)}
						?disabled=${t.checkingPassword===!0}
					/>
					<button
						type="submit"
						class="primary"
						data-testid="${e}-unlock"
						?disabled=${t.checkingPassword===!0}
						>${n.unlock??"Unlock"}</button
					>
					<button
						type="button"
						data-testid="${e}-password-cancel"
						@click=${()=>this.send({id:"cancelPassword"})}
						>${n.cancel??"Cancel"}</button
					>
					<span
						class="error"
						id="error"
						role="alert"
						data-testid="${e}-password-error"
						?hidden=${o===null}
						>${o??""}</span
					>
				</form>
			</div>
		`}},gs=k("office-ui-read-only-banner",()=>zi),Li=`:host {
	display: block;
	flex: none;
}
:host([hidden]) {
	display: none !important;
}
svg {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.icon {
	color: var(--office-notice-accent);
}
.bar {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-3);
	padding: var(--office-space-1-5) var(--office-space-4);
	border-bottom: var(--office-border-width) solid var(--office-notice-border);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
	font: var(--office-font-size-sm)/1.4 var(--office-font);
}
:host([data-kind='risk']) .bar {
	border-bottom-color: color-mix(in srgb, var(--office-danger) 40%, transparent);
	background: color-mix(in srgb, var(--office-danger) 12%, var(--office-background));
	color: var(--office-foreground);
}
:host([data-kind='risk']) .icon {
	color: var(--office-danger);
}
.text {
	flex: 1 1 auto;
	min-width: 0;
	margin: 0;
	display: flex;
	flex-wrap: wrap;
	column-gap: var(--office-space-3);
}
button {
	box-sizing: border-box;
	flex: none;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-3);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	font-weight: 500;
	cursor: pointer;
	touch-action: manipulation;
}
button.action {
	border-color: color-mix(in srgb, var(--office-notice-accent) 50%, transparent);
	background: var(--office-background);
	color: var(--office-foreground);
}
button.close {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	padding: var(--office-space-1);
	min-width: var(--office-control-height);
}
button:hover {
	background: color-mix(in srgb, var(--office-notice-accent) 15%, transparent);
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
/* A phone: the message and the close button on the first row, the actions on a row of their own. */
@media (max-width: 36rem) {
	.bar {
		flex-wrap: wrap;
		row-gap: var(--office-space-2);
	}
	.text {
		flex: 1 1
			calc(
				100% - var(--office-icon-size-md) - var(--office-target-size-touch) - 2 *
					var(--office-space-3)
			);
	}
	button.close {
		order: 1;
	}
	::slotted(*),
	button.action {
		order: 2;
	}
}
@media (pointer: coarse) {
	button {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.bar {
		border-bottom-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	.icon {
		color: CanvasText;
	}
	button {
		border-color: ButtonText;
		color: ButtonText;
		background: ButtonFace;
	}
	button:focus-visible {
		outline-color: Highlight;
	}
}
`,Bi=class extends ${static requestEvent="office-message-bar-request";static testIdPrefix="office-message-bar";static styles=x(Li);model={kind:"info",title:"",message:""};get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}send(e){this.fire(this.constructor.requestEvent,e)}willUpdate(){let{testIdPrefix:e}=this.constructor;this.setAttribute("data-testid",`${e}-bar`),this.setAttribute("data-kind",this.model.kind)}render(){let{testIdPrefix:e}=this.constructor,t=this.model;return c`
			<div class="bar" role="status" part="bar">
				${L(t.kind==="info"?"help":"shield","icon")}
				<p class="text"
					>${t.title?c`<strong>${t.title}</strong>`:""}<span>${t.message}</span></p
				><slot></slot>
				${t.actionLabel?c`<button
								type="button"
								class="action"
								data-testid="${e}-action"
								@click=${()=>this.send({id:"action"})}
								>${t.actionLabel}</button
							>`:""}
				<button
					type="button"
					class="close"
					data-testid="${e}-close"
					aria-label=${t.closeLabel??"Close"}
					title=${t.closeLabel??"Close"}
					@click=${()=>this.send({id:"close"})}
					>${L("close","close-icon")}</button
				>
			</div>
		`}},vs=k("office-ui-message-bar",()=>Bi),Di=`/* Tokens: --office-checkbox-size, --office-radio-dot-size and their -touch variants. */
:host {
	display: inline-grid;
	box-sizing: border-box;
	width: var(--office-checkbox-size);
	height: var(--office-checkbox-size);
	flex: none;
	place-items: center;
	border: var(--office-border-width) solid var(--office-checkbox-border);
	border-radius: 50%;
	background: var(--office-checkbox-background);
	cursor: pointer;
	vertical-align: middle;
}
:host([checked]) {
	border-color: var(--office-checkbox-accent);
}
:host(:focus-visible) {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
:host([disabled]) {
	opacity: 0.5;
	cursor: not-allowed;
}
.dot {
	display: none;
	width: var(--office-radio-dot-size);
	height: var(--office-radio-dot-size);
	border-radius: 50%;
	background: var(--office-checkbox-accent);
}
:host([checked]) .dot {
	display: block;
}

@media (pointer: coarse), (max-width: 767px) {
	:host {
		width: var(--office-checkbox-size-touch);
		height: var(--office-checkbox-size-touch);
	}
	.dot {
		width: var(--office-radio-dot-size-touch);
		height: var(--office-radio-dot-size-touch);
	}
}
@media (forced-colors: active) {
	:host {
		border-color: CanvasText;
		background: Canvas;
		forced-color-adjust: auto;
	}
	:host([checked]) {
		border-color: Highlight;
	}
	.dot {
		background: Highlight;
	}
	:host([disabled]) {
		border-color: GrayText;
	}
	:host([disabled]) .dot {
		background: GrayText;
	}
	:host(:focus-visible) {
		outline-color: Highlight;
	}
}
`;function Yt(e,t){let n=e.name;return!n||!t?[e]:[...t.querySelectorAll(e.localName)].filter(i=>i.name===n&&i.form===e.form)}function Tn(e,t){let n="";for(let i of e.childNodes)i!==t&&(i.nodeType===3?n+=i.textContent??"":i instanceof Element&&!i.localName.includes("-")&&!/^(select|input|textarea)$/u.test(i.localName)&&(n+=Tn(i,t)));return n}function Zt(e){let t=e.filter(i=>!y(i.disabled)),n=t.find(i=>y(i.checked))??t[0];for(let i of e)i.tabIndex=i===n?0:-1}var Fi=class extends ${static formAssociated=!0;static styles=x(Di);static properties={checked:C,disabled:C,value:St,name:{type:String,reflect:!0}};internals;defaultChecked=!1;scope=null;autoNamed=!1;constructor(){super(),this.checked=!1,this.disabled=!1,this.value="on",this.name="";try{this.internals=this.attachInternals()}catch{this.internals=void 0}this.addEventListener("click",e=>{y(this.disabled)?e.preventDefault():this.select(!0)}),this.addEventListener("keydown",e=>this.onKey(e)),this.addEventListener("focus",()=>this.syncName())}get form(){return this.internals?.form??null}connectedCallback(){this.defaultChecked=y(this.checked);let e=this.getRootNode();this.scope=e instanceof Document||e instanceof ShadowRoot?e:null,super.connectedCallback(),this.syncName()}disconnectedCallback(){super.disconnectedCallback(),this.scope&&Zt(Yt(this,this.scope).filter(e=>e!==this))}formResetCallback(){this.checked=this.defaultChecked}formDisabledCallback(e){this.disabled=e}select(e){y(this.checked)||(this.checked=!0,e&&(this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0})),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))))}syncName(){if(this.hasAttribute("aria-labelledby")||this.hasAttribute("aria-label")&&!this.autoNamed)return;let e=this.closest("label")??this.internals?.labels?.[0],t=e?Tn(e,this).replace(/\s+/gu," ").trim():"";t&&(this.autoNamed=!0,this.setAttribute("aria-label",t))}peers(){return Yt(this,this.scope??this.getRootNode())}onKey(e){if(y(this.disabled)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key===" "){e.preventDefault(),this.select(!0);return}let t=this.peers().filter(a=>!y(a.disabled)),n=t.indexOf(this),i=t.length-1,o=e.key==="ArrowRight"||e.key==="ArrowDown"?(n+1)%t.length:e.key==="ArrowLeft"||e.key==="ArrowUp"?(n+i)%t.length:e.key==="Home"?0:e.key==="End"?i:-1;if(o<0||n<0)return;e.preventDefault(),e.stopPropagation();let r=t[o];r.select(!0),r.focus()}willUpdate(){let e=y(this.checked),t=y(this.disabled);if(this.setAttribute("role","radio"),this.setAttribute("aria-checked",String(e)),this.setAttribute("aria-disabled",String(t)),this.internals?.setFormValue?.(e&&!t?this.value:null),this.isConnected){if(this.scope=this.getRootNode(),e)for(let n of this.peers())n!==this&&y(n.checked)&&(n.checked=!1);Zt(this.peers())}else this.setAttribute("tabindex",t?"-1":"0")}render(){return c`<span class="dot"></span>`}},Oi=k("office-ui-radio",()=>Fi),Pi=`:host {
	display: block;
}
label {
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	min-height: var(--office-ribbon-row-height);
	padding: 0 var(--office-space-1);
	color: var(--office-foreground);
	font: inherit;
	font-size: var(--office-font-size-sm);
	white-space: nowrap;
	cursor: pointer;
}
:host([disabled]) label {
	color: var(--office-muted-foreground);
	cursor: not-allowed;
}

@media (pointer: coarse), (max-width: 767px) {
	label {
		min-height: var(--office-target-size-touch);
		font-size: var(--office-font-size-sm);
	}
}
`,Mi=class extends ${static requestEvent="office-toggle";static idAttribute="command";static detailKey="command";static checkboxTag="office-ui-checkbox";static styles=x(Pi);static properties={label:{type:String},checked:C,disabled:C};static get observedAttributes(){return[...super.observedAttributes,"title","aria-description"]}constructor(){super(),this.label="",this.checked=!1,this.disabled=!1}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),(e==="title"||e==="aria-description")&&this.requestUpdate()}onLabelClick(e){e.preventDefault();let t=this.renderRoot.querySelector('[part="checkbox"]');e.target!==t&&t?.click()}onChange(e){e.stopPropagation();let t=e.target,n=t.checked;t.checked=y(this.checked);let{requestEvent:i,idAttribute:o,detailKey:r}=this.constructor,a=this.getAttribute(o);!y(this.disabled)&&a&&this.fire(i,{[r]:a,checked:n})}render(){let e=this.constructor.checkboxTag,t=B(e);return O`
			<label @click=${this.onLabelClick}>
				<${t}
					part="checkbox"
					aria-label=${this.label}
					aria-description=${this.getAttribute("aria-description")??v}
					title=${this.getAttribute("title")??this.label}
					?checked=${y(this.checked)}
					?disabled=${y(this.disabled)}
					@input=${n=>n.stopPropagation()}
					@change=${this.onChange}
				></${t}
				>${this.label}</label
			>
		`}},ms=k("office-ui-ribbon-toggle",()=>Mi,[Le]),Ri=`/* Tokens: --office-field-*. */
:host {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	box-sizing: border-box;
	width: 100%;
	height: var(--office-field-height-lg);
	padding: 0 var(--office-space-3);
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-field-radius);
	background: var(--office-field-background);
	color: var(--office-field-placeholder);
	font: inherit;
}
:host(:focus-within) {
	border-color: var(--office-field-border-focus);
	/* A recoloured hairline border is not an indicator: against the border it replaces it stays
	   under 3:1 (WCAG 1.4.11). The box takes the shared ring, inset so it keeps its footprint. */
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
:host([variant='titlebar']) {
	height: var(--office-field-height);
	gap: var(--office-space-1-5);
	padding-inline: var(--office-space-3-5);
	border-color: var(--office-field-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
}
:host([variant='titlebar']:focus-within) {
	border-color: var(--office-field-border-focus);
	color: var(--office-foreground);
}
:host([disabled]) {
	opacity: 0.5;
	cursor: not-allowed;
}
svg {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	flex: none;
}
:host([variant='titlebar']) svg {
	width: var(--office-icon-size);
	height: var(--office-icon-size);
}
input {
	min-width: 0;
	width: 100%;
	height: 100%;
	flex: 1;
	padding: 0;
	border: 0;
	outline: 0;
	background: transparent;
	color: var(--office-field-foreground);
	font: inherit;
	font-size: var(--office-font-size);
}
:host([variant='titlebar']) input {
	font-size: var(--office-font-size-xs);
	color: var(--office-foreground);
}
input::placeholder {
	color: var(--office-field-placeholder);
	opacity: 0.8;
}
input::-webkit-search-cancel-button {
	display: none;
}

@media (forced-colors: active) {
	:host {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	:host(:focus-within) {
		outline: var(--office-focus-width) solid Highlight;
		outline-offset: var(--office-focus-offset);
	}
	input {
		color: CanvasText;
	}
}
`,Ui=class extends ${static shadowRootOptions={...Ct.shadowRootOptions,delegatesFocus:!0};static styles=x(Ri);static properties={value:{type:String},placeholder:{type:String,reflect:!0},disabled:C,variant:{type:String,reflect:!0}};static get observedAttributes(){return[...super.observedAttributes,"aria-label"]}constructor(){super(),this.value="",this.placeholder=null,this.disabled=!1,this.variant=""}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e==="aria-label"&&this.requestUpdate()}get input(){return this.renderRoot.querySelector("input")}focus(e){this.input?.focus(e)}select(){this.input?.select()}onInput(e){e.stopPropagation(),this.value=e.target.value,this.dispatchEvent(new Event("input",{bubbles:!0,composed:!0}))}onChange(e){e.stopPropagation(),this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}render(){return c`
			<svg
				part="icon"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				aria-hidden="true"
			>
				<circle cx="11" cy="11" r="8"></circle>
				<path d="m21 21-4.35-4.35"></path>
			</svg>
			<input
				part="input"
				type="search"
				placeholder=${this.placeholder??""}
				aria-label=${this.getAttribute("aria-label")??this.placeholder??""}
				.value=${this.value}
				?disabled=${y(this.disabled)}
				@input=${this.onInput}
				@change=${this.onChange}
			/>
		`}},En=k("office-ui-search",()=>Ui),qi=`/* Tokens: --office-* (backstage look). */
:host {
	display: block;
	min-width: 0;
	color: var(--office-foreground);
	font-family: var(--office-font);
	font-size: var(--office-font-size-md);
}
h2 {
	margin: 0 0 var(--office-space-3);
	font-size: var(--office-font-size-xl);
	font-weight: var(--office-font-weight-medium);
}
p {
	margin: 0 0 var(--office-space-3);
	color: var(--office-muted-foreground);
}
button {
	min-height: var(--office-control-height-lg);
	padding: 0 var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: inherit;
	font: inherit;
	cursor: pointer;
}
button:hover:enabled {
	background: var(--office-surface);
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
button.primary:hover:enabled {
	background: var(--office-accent-hover);
}
button:disabled {
	opacity: 0.55;
	cursor: default;
}
button:focus-visible,
[role='option']:focus-visible,
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.signin {
	max-width: 36em;
	padding: var(--office-space-6) 0;
}
.bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-2);
	margin-bottom: var(--office-space-3);
}
.bar .grow {
	flex: 1;
	min-width: 0;
}
.account {
	color: var(--office-muted-foreground);
}
.tabs {
	display: flex;
	flex-wrap: wrap;
	gap: var(--office-space-1);
}
.tabs button {
	border-color: transparent;
	background: transparent;
}
.tabs button[aria-pressed='true'] {
	border-bottom: var(--office-border-width-thick) solid var(--office-accent);
	border-radius: 0;
	font-weight: var(--office-font-weight-bold);
}
office-ui-search {
	flex: 1 1 12em;
	max-width: 24em;
}
.link {
	display: flex;
	gap: var(--office-space-2);
	flex: 1 1 16em;
	max-width: 32em;
}
.link input {
	flex: 1;
	min-width: 0;
	min-height: var(--office-control-height-lg);
	padding: 0 var(--office-space-2);
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-radius);
	background: var(--office-field-background);
	color: inherit;
	font: inherit;
}
nav ol {
	display: flex;
	flex-wrap: wrap;
	gap: var(--office-space-1);
	margin: 0 0 var(--office-space-2);
	padding: 0;
	list-style: none;
}
nav li + li::before {
	content: '/';
	margin-inline-end: var(--office-space-1);
	color: var(--office-muted-foreground);
}
nav button {
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1);
	border: 0;
	background: transparent;
}
nav button[aria-current='page'] {
	font-weight: var(--office-font-weight-bold);
}
.head,
.row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 9em 6em;
	gap: var(--office-space-3);
	align-items: center;
	padding: 0 var(--office-space-3);
}
.head {
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
ul {
	margin: 0;
	padding: 0;
	list-style: none;
}
.row {
	min-height: var(--office-target-size);
	border-bottom: var(--office-border-width) solid var(--office-border);
	cursor: pointer;
}
.row:hover,
.row[aria-selected='true'] {
	background: var(--office-surface);
}
.row[aria-disabled='true'] {
	opacity: 0.5;
	cursor: default;
}
.row[aria-busy='true'] {
	background: var(--office-selected);
}
.name {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	min-width: 0;
}
.title {
	min-width: 0;
}
.title b {
	display: block;
	overflow: hidden;
	font-weight: var(--office-font-weight-medium);
	text-overflow: ellipsis;
	white-space: nowrap;
}
.title small {
	display: block;
	overflow: hidden;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
	text-overflow: ellipsis;
	white-space: nowrap;
}
.icon {
	display: inline-flex;
	flex: none;
	align-items: center;
	justify-content: center;
	width: var(--office-icon-size-lg);
	height: var(--office-icon-size-lg);
	border-radius: var(--office-radius-sm);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	font-size: var(--office-font-size-xs);
	font-weight: var(--office-font-weight-bold);
}
.icon.docx {
	background: var(--office-word-brand);
	color: var(--office-app-brand-foreground);
}
.icon.xlsx {
	background: var(--office-excel-brand);
	color: var(--office-app-brand-foreground);
}
.icon.pptx {
	background: var(--office-powerpoint-brand);
	color: var(--office-app-brand-foreground);
}
.icon.vsdx {
	background: var(--office-visio-brand);
	color: var(--office-app-brand-foreground);
}
.icon.folder {
	background: var(--office-warning);
	color: var(--office-warning-foreground);
}
.icon.other {
	background: var(--office-muted-foreground);
	color: var(--office-background);
}
.cell {
	overflow: hidden;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
	text-overflow: ellipsis;
	white-space: nowrap;
}
.status {
	display: flex;
	align-items: center;
	gap: var(--office-space-3);
	margin-top: var(--office-space-3);
}
.error {
	margin-top: var(--office-space-3);
	padding: var(--office-space-2) var(--office-space-3);
	border: var(--office-border-width) solid var(--office-danger);
	border-radius: var(--office-radius);
	color: var(--office-danger);
}
.error:empty {
	display: none;
}
.empty {
	padding: var(--office-space-6) var(--office-space-3);
	color: var(--office-muted-foreground);
}
.skeleton {
	height: var(--office-target-size);
	margin-top: var(--office-space-1);
	border-radius: var(--office-radius);
	background: var(--office-surface);
	animation: pulse 1.2s ease-in-out infinite;
}
@keyframes pulse {
	50% {
		opacity: 0.5;
	}
}
.more {
	margin-top: var(--office-space-3);
}
@media (max-width: 600px) {
	.head {
		display: none;
	}
	.row {
		grid-template-columns: minmax(0, 1fr) auto;
		min-height: var(--office-target-size-touch);
	}
	.row .size {
		display: none;
	}
	.link input {
		font-size: var(--office-font-size-touch);
	}
}
@media (prefers-reduced-motion: reduce) {
	.skeleton {
		animation: none;
	}
}
@media (forced-colors: active) {
	.row[aria-selected='true'] {
		outline: var(--office-focus-width) solid Highlight;
	}
}
`,Ii={signInHeading:"Sign in to {provider}",signInText:"Sign in to open and save your files in {provider}.",signIn:"Sign in",signOut:"Sign out",providers:"Places",recent:"Recent",myFiles:"My files",location:"Location",searchPlaceholder:"Search files",openLink:"Open from a link",openLinkPlaceholder:"Paste a sharing link",openLinkButton:"Open",files:"Files",name:"Name",modified:"Modified",size:"Size",loadMore:"Load more",loading:"Loading",empty:"There are no files here.",emptySearch:"No files match your search.",unsupported:"This file cannot be opened here",opening:"Opening {name}",openingPercent:"Opening {name} ({percent}%)",cancel:"Cancel",folder:"Folder",failed:"Something went wrong."};function ue(e,t){return e.replace(/\{(\w+)\}/g,(n,i)=>t[i]??n)}var _i={docx:"W",xlsx:"X",pptx:"P",vsdx:"V"};function Hi(e){return e.type==="folder"?"":e.kind?_i[e.kind]:"\u2022"}function Ni(e){if(e===void 0)return"";if(e<1024)return`${e} B`;let t=["KB","MB","GB","TB"],n=e/1024,i=0;for(;n>=1024&&i<t.length-1;)n/=1024,i++;return`${n>=10?Math.round(n):Math.round(n*10)/10} ${t[i]}`}function ji(e,t){if(e===void 0)return"";try{return new Intl.DateTimeFormat(t,{dateStyle:"medium"}).format(e)}catch{return new Date(e).toISOString().slice(0,10)}}function ae(e,t){return e instanceof Error&&e.message?e.message:t}function Vi(e,t,n){let{text:i}=e,o=e.accepted(t),r=e.opening===t.id,a=t.type==="file"&&(!o||e.opening!==void 0&&!r),s=e.view==="files"?void 0:t.location;return c`<li
		class="row"
		role="option"
		data-index=${n}
		data-entry=${t.id}
		tabindex=${n===e.focusIndex?0:-1}
		aria-selected=${n===e.focusIndex?"true":"false"}
		aria-disabled=${a?"true":"false"}
		aria-busy=${r?"true":"false"}
		title=${w(t.type==="file"&&!o?i.unsupported:void 0)}
		@click=${()=>e.select(n,t)}
		><span class="name"
			><span
				class="icon ${t.type==="folder"?"folder":t.kind??"other"}"
				aria-hidden="true"
				>${Hi(t)}</span
			><span class="title"
				><b>${t.name}</b>${s?c`<small>${s}</small>`:v}</span
			></span
		><span class="cell">${ji(t.modified,e.locale)}</span
		><span class="cell size">${t.type==="folder"?"":Ni(t.size)}</span></li
	>`}function Ki(e){let{text:t}=e;return e.loading&&e.entries.length===0?c`<div aria-hidden="true"
			><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div
		></div>`:e.entries.length===0&&!e.error?c`<div class="empty">${e.view==="search"?t.emptySearch:t.empty}</div>`:c`
		<div class="head" aria-hidden="true"
			><span>${t.name}</span><span>${t.modified}</span
			><span class="size">${t.size}</span></div
		>
		<ul role="listbox" aria-label=${t.files} @keydown=${e.keydown}
			>${e.entries.map((n,i)=>Vi(e,n,i))}</ul
		>
		${e.next?c`<button class="more" type="button" ?disabled=${e.loading} @click=${e.loadMore}
						>${t.loadMore}</button
					>`:v}
	`}function Gi(e,t){let{text:n}=e,i={provider:t.label};return c`<div class="signin"
		><h2>${ue(n.signInHeading,i)}</h2><p>${ue(n.signInText,i)}</p
		><button type="button" class="primary" @click=${e.signIn}>${n.signIn}</button
		><div class="error" role="alert">${e.error}</div></div
	>`}function Wi(e,t,n){let{text:i}=e,o=(l,d)=>c`<button
			type="button"
			data-view=${l}
			aria-pressed=${e.view===l?"true":"false"}
			@click=${()=>e.show(l)}
			>${d}</button
		>`,r=e.providers.length>1?c`<div class="tabs" role="group" aria-label=${i.providers}
					>${e.providers.map(l=>c`<button
								type="button"
								data-provider=${l.id}
								aria-pressed=${l===t?"true":"false"}
								@click=${()=>e.choose(l.id)}
								>${l.label}</button
							>`)}</div
				>`:v,a=t.search?c`<office-ui-search
				placeholder=${i.searchPlaceholder}
				.value=${e.query}
				@input=${e.search}
			></office-ui-search>`:v,s=t.signOut?c`<button type="button" data-action="sign-out" @click=${e.signOut}
				>${i.signOut}</button
			>`:v;return c`<div class="bar"
		>${r}<div class="tabs"
			>${t.recent?o("recent",i.recent):v}${o("files",i.myFiles)}</div
		>${a}<span class="grow"></span><span class="account">${n.name}</span> ${s}</div
	>`}function Yi(e){let{text:t}=e;return c`<form class="bar link" @submit=${e.openLink}
		><input
			type="text"
			aria-label=${t.openLink}
			placeholder=${t.openLinkPlaceholder}
		/><button type="submit" ?disabled=${e.opening!==void 0}
			>${t.openLinkButton}</button
		></form
	>`}function Zi(e){let{text:t,progress:n}=e;if(!e.opening)return v;let o=e.entries.find(s=>s.id===e.opening)?.name??t.openLink,r=n?.total&&n.total>0?Math.min(100,Math.round(n.loaded/n.total*100)):void 0,a=r===void 0?ue(t.opening,{name:o}):ue(t.openingPercent,{name:o,percent:String(r)});return c`<div class="status"
		><span role="status" data-progress=${w(r)}>${a}</span
		><button type="button" data-action="cancel" @click=${e.cancel}>${t.cancel}</button></div
	>`}function Qi(e){return c`<nav aria-label=${e.text.location}
		><ol
			>${e.path.map((t,n)=>c`<li
						><button
							type="button"
							data-crumb=${n}
							aria-current=${w(e.view==="files"&&n===e.path.length-1?"page":void 0)}
							@click=${()=>e.enter(n)}
							>${n===0?e.text.myFiles:t.name}</button
						></li
					>`)}</ol
		></nav
	>`}function Ji(e,t,n){return c`<div aria-busy=${e.loading?"true":"false"}
		>${Wi(e,t,n)}${t.openLink?Yi(e):v}${e.view==="files"?Qi(e):v}${Ki(e)}${Zi(e)} <div class="error" role="alert">${e.error}</div></div
	>`}var Xi=["docx","xlsx","pptx","vsdx"],eo="\0link",to=class extends ${static styles=x(qi);static properties={providers:{attribute:!1},accept:{attribute:!1},labels:{attribute:!1},searchDelay:{type:Number,attribute:"search-delay"},locale:{type:String},active:{state:!0},view:{state:!0},path:{state:!0},entries:{state:!0},next:{state:!0},loading:{state:!0},error:{state:!0},query:{state:!0},opening:{state:!0},progress:{state:!0},focusIndex:{state:!0}};listAbort;openAbort;searchTimer;accountKey="";subscriptions=[];constructor(){super(),this.providers=[],this.accept=Xi,this.labels={},this.searchDelay=300,this.locale=void 0,this.active=void 0,this.view="files",this.path=[],this.entries=[],this.next=void 0,this.loading=!1,this.error="",this.query="",this.opening=void 0,this.progress=void 0,this.focusIndex=0}get text(){return{...Ii,...this.labels}}get provider(){return this.providers.find(e=>e.id===this.active)??this.providers[0]}connectedCallback(){super.connectedCallback(),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe(),this.listAbort?.abort(),this.openAbort?.abort(),clearTimeout(this.searchTimer),this.accountKey=""}willUpdate(e){e.has("providers")&&this.isConnected&&this.subscribe(),(e.has("providers")||e.has("active"))&&this.syncAccount()}subscribe(){this.unsubscribe();for(let e of this.providers)this.subscriptions.push(e.subscribe?.(()=>this.onAccountChange(e))??(()=>{}))}unsubscribe(){for(let e of this.subscriptions)e();this.subscriptions=[]}onAccountChange(e){e===this.provider&&this.syncAccount(),this.requestUpdate()}syncAccount(){let e=this.provider,t=e?`${e.id}\0${e.account()?.name??""}`:"";t!==this.accountKey&&(this.accountKey=t,this.listAbort?.abort(),this.openAbort?.abort(),this.entries=[],this.next=void 0,this.error="",this.query="",this.opening=void 0,this.loading=!1,this.path=[{id:void 0,name:this.text.myFiles}],this.view=e?.recent?"recent":"files",e?.account()&&this.load())}async fetch(e,t,n){let i={signal:t,...n===void 0?{}:{page:n}};return this.view==="recent"?e.recent(i):this.view==="search"?e.search(this.query.trim(),i):e.list(this.path[this.path.length-1]?.id,i)}async load(e=!1){let t=this.provider;if(!t)return;this.listAbort?.abort();let n=new AbortController;this.listAbort=n,this.loading=!0,this.error="",e||(this.entries=[],this.next=void 0,this.focusIndex=0);try{let i=await this.fetch(t,n.signal,e?this.next:void 0);if(n.signal.aborted)return;this.entries=e?[...this.entries,...i.entries]:i.entries,this.next=i.next}catch(i){n.signal.aborted||(this.error=ae(i,this.text.failed))}finally{this.listAbort===n&&(this.loading=!1)}}show(e){this.view=e,this.load()}enter(e){let t=this.path.slice(0,e+1);this.path=t,this.show("files")}async signIn(){this.error="";try{await this.provider?.signIn(),this.syncAccount()}catch(e){this.error=ae(e,this.text.failed)}this.requestUpdate()}async signOut(){try{await this.provider?.signOut?.(),this.syncAccount()}catch(e){this.error=ae(e,this.text.failed)}this.requestUpdate()}onSearchInput(e){this.query=e.target.value,clearTimeout(this.searchTimer),this.searchTimer=setTimeout(()=>{this.query.trim()?this.show("search"):this.view==="search"&&this.show(this.provider?.recent?"recent":"files")},this.searchDelay)}accepted(e){return e.type==="folder"||e.kind!==void 0&&this.accept.includes(e.kind)}activate(e){if(e.type==="folder")return this.path=this.view==="files"?[...this.path,e]:[this.path[0],e],this.show("files");this.opening||!this.accepted(e)||this.run(e.id,t=>this.provider.open(e,t))}async openLink(e){this.opening||!e.trim()||await this.run(eo,t=>this.provider.openLink(e.trim(),t))}async run(e,t){let n=new AbortController;this.openAbort=n,this.opening=e,this.progress=void 0,this.error="";try{let i=await t({signal:n.signal,onProgress:(o,r)=>{n.signal.aborted||(this.progress=r===void 0?{loaded:o}:{loaded:o,total:r})}});if(n.signal.aborted)return;this.fire("office-cloud-file-open",{providerId:this.provider.id,file:i})}catch(i){n.signal.aborted||(this.error=ae(i,this.text.failed))}finally{this.openAbort===n&&(this.opening=void 0,this.progress=void 0)}}onKeydown(e){let t=this.entries.length-1,n={ArrowDown:this.focusIndex+1,ArrowUp:this.focusIndex-1,Home:0,End:t};if(e.key in n)e.preventDefault(),this.focusIndex=Math.max(0,Math.min(t,n[e.key])),this.renderRoot.querySelector(`[data-index="${this.focusIndex}"]`)?.focus();else if(e.key==="Enter"||e.key===" "){let i=this.entries[this.focusIndex];if(!i)return;e.preventDefault(),this.activate(i)}}viewModel(){return{text:this.text,providers:this.providers,locale:this.locale,view:this.view,path:this.path,entries:this.entries,next:this.next,loading:this.loading,error:this.error,query:this.query,opening:this.opening,progress:this.progress,focusIndex:this.focusIndex,accepted:e=>this.accepted(e),select:(e,t)=>{this.focusIndex=e,this.activate(t)},show:e=>this.show(e),enter:e=>this.enter(e),loadMore:()=>{this.load(!0)},choose:e=>{this.active=e},signIn:()=>{this.signIn()},signOut:()=>{this.signOut()},search:e=>this.onSearchInput(e),openLink:e=>{e.preventDefault();let t=e.currentTarget.querySelector("input");t&&this.openLink(t.value)},cancel:()=>this.openAbort?.abort(),keydown:e=>this.onKeydown(e)}}render(){let e=this.provider;if(!e)return v;let t=e.account(),n=this.viewModel();return t?Ji(n,e,t):Gi(n,e)}},no=k("office-ui-cloud-files",()=>to,[En]),io=`:host {
	display: block;
	min-width: 0;
}
.places {
	display: flex;
	flex-wrap: wrap;
	gap: var(--office-space-1);
	margin-bottom: var(--office-space-4);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.places button {
	position: relative;
	padding: var(--office-space-2) var(--office-space-3);
	border: 0;
	border-radius: var(--office-radius-sm) var(--office-radius-sm) 0 0;
	background: transparent;
	color: var(--office-muted-foreground);
	font: inherit;
	font-size: var(--office-font-size-md);
	font-weight: var(--office-font-weight-medium);
	cursor: pointer;
}
.places button:hover {
	color: var(--office-foreground);
	box-shadow: inset 0 calc(-1 * var(--office-border-width-thick)) 0 var(--office-border);
}
.places button[aria-selected='true'] {
	color: var(--office-foreground);
}
.places button[aria-selected='true']::after {
	position: absolute;
	right: var(--office-space-2);
	bottom: calc(-1 * var(--office-border-width));
	left: var(--office-space-2);
	height: var(--office-border-width-thick);
	border-radius: var(--office-border-width);
	background: var(--office-accent);
	content: '';
}
.places button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.panel {
	min-width: 0;
}
slot[hidden] {
	display: none;
}
@media (forced-colors: active) {
	.places button[aria-selected='true']::after {
		background: Highlight;
	}
}
`,Qt={thisDevice:"This device",places:"Places"},Pe="device",Jt={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1},oo=class extends ${static styles=x(io);static properties={providers:{attribute:!1},accept:{attribute:!1},labels:{attribute:!1},locale:{type:String},selected:{type:String}};constructor(){super(),this.providers=[],this.accept=void 0,this.labels={},this.locale=void 0,this.selected=Pe}get places(){let e=this.labels.thisDevice??Qt.thisDevice;return[{id:Pe,label:e},...this.providers.map(t=>({id:t.id,label:t.label}))]}get place(){return this.places.some(e=>e.id===this.selected)?this.selected:Pe}choose(e,t=!1){e!==this.place&&(this.selected=e,this.fire("office-open-place-change",{place:e})),t&&this.updateComplete.then(()=>this.renderRoot.querySelector(`[data-place="${CSS.escape(e)}"]`)?.focus())}onKeydown(e){let{places:t}=this,n=t.findIndex(o=>o.id===this.place),i=e.key==="Home"?0:e.key==="End"?t.length-1:e.key in Jt?(n+Jt[e.key]+t.length)%t.length:-1;i<0||(e.preventDefault(),this.choose(t[i].id,!0))}render(){if(!this.providers.length)return c`<slot></slot>`;let e=this.place,t=this.providers.find(n=>n.id===e);return c`<div
				class="places"
				role="tablist"
				aria-label=${this.labels.places??Qt.places}
				@keydown=${this.onKeydown}
				>${this.places.map(n=>c`<button
							type="button"
							role="tab"
							id=${`place-${n.id}`}
							data-place=${n.id}
							aria-selected=${n.id===e?"true":"false"}
							aria-controls="panel"
							tabindex=${n.id===e?0:-1}
							@click=${()=>this.choose(n.id)}
							>${n.label}</button
						>`)}</div
			><div id="panel" class="panel" role="tabpanel" aria-labelledby=${`place-${e}`}
				>${t?c`<office-ui-cloud-files
								.providers=${[t]}
								.accept=${this.accept??["docx","xlsx","pptx","vsdx"]}
								.labels=${this.labels}
								.locale=${this.locale}
							></office-ui-cloud-files>`:v}<slot ?hidden=${t!==void 0}></slot
			></div>`}},ys=k("office-ui-open-places",()=>oo,[no]),ro=`:host {
	display: block;
	min-width: 0;
	color: var(--office-foreground);
}
.heading {
	margin: 0;
	font-size: var(--office-font-size-lg);
	font-weight: var(--office-font-weight-bold);
}
.description {
	margin: var(--office-space-1) 0 var(--office-space-3);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-md);
}
.services {
	display: grid;
	gap: var(--office-space-2);
	margin: 0;
	padding: 0;
	list-style: none;
}
.service {
	display: flex;
	align-items: center;
	gap: var(--office-space-3);
	padding: var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
}
.badge {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	width: var(--office-control-height);
	height: var(--office-control-height);
	border-radius: var(--office-radius-sm);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	font-weight: var(--office-font-weight-bold);
}
.details {
	display: grid;
	flex: 1;
	min-width: 0;
}
.name {
	font-weight: var(--office-font-weight-bold);
}
.account,
.managed {
	overflow: hidden;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
	text-overflow: ellipsis;
	white-space: nowrap;
}
.error {
	color: var(--office-danger);
	font-size: var(--office-font-size-sm);
}
button {
	flex: none;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: inherit;
	cursor: pointer;
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
button:hover:not(:disabled) {
	background: var(--office-backstage-item-hover);
}
button.primary:hover:not(:disabled) {
	background: var(--office-accent-hover);
}
button:disabled {
	cursor: default;
	opacity: 0.6;
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (max-width: 30rem) {
	.service {
		flex-wrap: wrap;
	}
}
`,ao={heading:"Connected services",description:"Link your storage to open and save files from every app.",notConnected:"Not connected",connect:"Connect",disconnect:"Disconnect",managed:"Managed by your organization",failed:"Could not update {provider}. Try again."},so=class extends ${static styles=x(ro);static properties={providers:{attribute:!1},labels:{attribute:!1},headingLevel:{type:Number,attribute:"heading-level"},busy:{state:!0},failed:{state:!0}};subscriptions=[];constructor(){super(),this.providers=[],this.labels={},this.headingLevel=2,this.busy=null,this.failed=null}connectedCallback(){super.connectedCallback(),this.subscribe()}disconnectedCallback(){super.disconnectedCallback(),this.unsubscribe()}willUpdate(e){e.has("providers")&&this.isConnected&&this.subscribe()}label(e,t){let n=this.labels[e]??ao[e];return t?n.replaceAll("{provider}",t.label):n}subscribe(){this.unsubscribe();for(let e of this.providers)this.subscriptions.push(e.subscribe?.(()=>this.requestUpdate())??(()=>{}))}unsubscribe(){for(let e of this.subscriptions.splice(0))e()}async toggle(e){let t=!e.account();this.busy=e.id,this.failed=null;try{t?await e.signIn():await e.signOut?.(),this.fire("office-connected-service-change",{providerId:e.id,connected:!!e.account()})}catch{this.failed=e.id}finally{this.busy=null,this.requestUpdate()}}row(e){let t=e.account(),n=this.busy===e.id,i=t?e.signOut?this.label("disconnect"):null:this.label("connect");return c`<li class="service" data-provider=${e.id}>
			<span class="badge" aria-hidden="true">${e.label.slice(0,1)}</span>
			<span class="details">
				<span class="name">${e.label}</span>
				<span class="account"
					>${t?`${t.name}${t.email&&t.email!==t.name?` (${t.email})`:""}`:this.label("notConnected")}</span
				>
				${this.failed===e.id?c`<span class="error" role="alert">${this.label("failed",e)}</span>`:v}
			</span>
			${i?c`<button
							type="button"
							class=${t?"secondary":"primary"}
							?disabled=${n}
							aria-busy=${n?"true":"false"}
							aria-label=${`${i} ${e.label}`}
							@click=${()=>{this.toggle(e)}}
						>
							${i}
						</button>`:c`<span class="managed">${this.label("managed")}</span>`}
		</li>`}render(){if(!this.providers.length)return v;let e=Math.min(6,Math.max(1,Math.round(this.headingLevel)||2));return c`<section aria-labelledby="heading">
			<div id="heading" class="heading" role="heading" aria-level=${e}
				>${this.label("heading")}</div
			>
			<p class="description">${this.label("description")}</p>
			<ul class="services">
				${this.providers.map(t=>this.row(t))}
			</ul>
		</section>`}},ws=k("office-ui-connected-services",()=>so),j={uploadingStart:"Saving\u2026",uploading:"Saving\u2026 {percent}%",checking:"Checking for changes\u2026",downloading:"Getting the latest version\u2026 {percent}%",downloadingUnknown:"Getting the latest version\u2026",merging:"Combining edits\u2026"},Xt=(e,t)=>String(Math.max(0,Math.min(100,Math.round(e/t*100))));function ks(e,t=n=>n){switch(e.phase){case"uploading":return e.loaded>0&&e.total>0?t(j.uploading).replace("{percent}",Xt(e.loaded,e.total)):t(j.uploadingStart);case"checking":return t(j.checking);case"downloading":return e.total?t(j.downloading).replace("{percent}",Xt(e.loaded,e.total)):t(j.downloadingUnknown);case"merging":return t(j.merging)}}function xs(e,t){return!e||e.phase!==t.phase?!0:(t.phase==="uploading"||t.phase==="downloading")&&(e.phase==="uploading"||e.phase==="downloading")&&t.total&&e.total?Math.floor(t.loaded/t.total*10)!==Math.floor(e.loaded/e.total*10):!1}var lo=`:host {
	display: block;
	box-sizing: border-box;
	min-width: 0;
	min-height: 0;
	color: var(--office-foreground);
	background: var(--office-background);
	font-family: var(--office-font);
	font-size: var(--office-font-size-sm);
	line-height: var(--office-line-height);
}
:host([hidden]) {
	display: none;
}
* {
	box-sizing: border-box;
}
.panel {
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
}
header {
	display: flex;
	flex: none;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-2);
	padding: var(--office-space-2-5) var(--office-space-2-5) var(--office-space-1-5);
}
h3 {
	margin: 0;
	font-size: var(--office-font-size-md);
	font-weight: var(--office-font-weight-bold);
}
.options-row {
	display: flex;
	flex: none;
	align-items: end;
	gap: var(--office-space-1-5);
	padding: 0 var(--office-space-2-5) var(--office-space-1-5);
}
.picker {
	flex: 1;
	min-width: 0;
}
.picker > span,
.caption {
	display: block;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.picker > span {
	margin-bottom: var(--office-space-1);
}
.tabs {
	display: flex;
	flex: none;
	gap: var(--office-space-px);
	padding: 0 var(--office-space-2-5);
	overflow-x: auto;
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.tabs button {
	padding: var(--office-space-1-5) var(--office-space-2);
	border: 0;
	border-bottom: var(--office-border-width-thick) solid transparent;
	border-radius: 0;
	background: transparent;
	white-space: nowrap;
}
.tabs button[aria-selected='true'] {
	border-bottom-color: var(--office-accent);
	font-weight: var(--office-font-weight-bold);
}
.content {
	display: grid;
	flex: 1;
	align-content: start;
	gap: var(--office-space-1);
	min-height: 0;
	padding: var(--office-space-1-5) var(--office-space-2-5) var(--office-space-3);
	overflow-y: auto;
}
section {
	padding-bottom: var(--office-space-1-5);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.section-toggle {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
	width: 100%;
	padding: var(--office-space-1-5) 0;
	border: 0;
	background: transparent;
	font-weight: var(--office-font-weight-bold);
	text-align: left;
}
.section-toggle::before {
	content: '';
	width: 0;
	height: 0;
	border-top: var(--office-space-1) solid transparent;
	border-bottom: var(--office-space-1) solid transparent;
	border-left: var(--office-space-1-5) solid currentColor;
	transition: transform 0.12s;
}
.section-toggle[aria-expanded='true']::before {
	transform: rotate(90deg);
}
.fields {
	display: grid;
	gap: var(--office-space-1-5);
	padding: var(--office-space-px) 0 var(--office-space-1) var(--office-space-3);
}
.fields[hidden] {
	display: none;
}
.radio-group {
	display: grid;
	gap: var(--office-space-1);
	margin: 0;
	padding: 0;
	border: 0;
}
.radio-group legend {
	position: absolute;
	width: var(--office-space-px);
	height: var(--office-space-px);
	overflow: hidden;
	clip: rect(0 0 0 0);
}
.choice,
.field-checkbox {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
}
.choice .caption,
.field-checkbox .caption {
	color: inherit;
	font-size: var(--office-font-size-sm);
}
.field {
	display: grid;
	grid-template-columns: 1fr minmax(0, calc(var(--office-space-6) * 4 + var(--office-space-4))) auto;
	align-items: center;
	gap: var(--office-space-1-5);
}
.field-checkbox {
	display: flex;
}
.unit {
	min-width: var(--office-space-3-5);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.slider {
	display: grid;
	padding-right: var(--office-space-5);
}
.slider input {
	width: 100%;
}
select,
input[type='number'],
input[type='text'] {
	display: block;
	width: 100%;
	min-height: var(--office-input-height);
	padding: var(--office-space-1) var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-surface);
	color: inherit;
	font: inherit;
}
input[type='color'] {
	justify-self: start;
	width: calc(var(--office-space-5) * 2 + var(--office-space-1));
	height: var(--office-input-height);
	padding: 0;
	border: var(--office-border-width) solid var(--office-border);
	background: transparent;
}
button {
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-surface);
	color: inherit;
	font: inherit;
	cursor: pointer;
}
button:hover:not(:disabled) {
	background: var(--office-selected);
}
button:disabled,
input:disabled,
select:disabled {
	opacity: 0.5;
	cursor: default;
}
.text-options[aria-pressed='true'] {
	border-color: var(--office-accent);
	background: var(--office-selected);
}
.file-button {
	justify-self: start;
}
.close {
	min-width: var(--office-target-size);
	min-height: var(--office-target-size);
	border: 0;
	background: transparent;
	font-size: var(--office-font-size-xl);
	line-height: 1;
}
.note {
	margin: var(--office-space-px) 0 0;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
button:focus-visible,
input:focus-visible,
select:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (pointer: coarse), (max-width: 767px) {
	select,
	input[type='number'],
	input[type='text'],
	.close,
	.tabs button {
		min-height: var(--office-target-size-touch);
	}
	.choice,
	.field-checkbox {
		min-height: var(--office-control-height-lg);
	}
}
@media (forced-colors: active) {
	section,
	button,
	input,
	select {
		border-color: CanvasText;
	}
	.tabs button[aria-selected='true'] {
		border-bottom-color: Highlight;
	}
}

/* Forced colours: selected, current and pressed states keep a system highlight. */
@media (forced-colors: active) {
	.text-options[aria-pressed='true'] {
		forced-color-adjust: none;
		border-color: Highlight;
		background: Highlight;
		color: HighlightText;
	}
}
`,he=e=>c`<span class="caption">${e}</span>`;function co(e,t){return e.kind==="checkbox"?!!t.checked:e.kind==="number"?t.value.trim()===""?"":Number(t.value):t.value}function fo(e,t){let n=B(t.tags.radio);return c`<fieldset class="radio-group" data-chart-format-field=${e.id}
		><legend>${t.tr(e.label)}</legend>${e.choices.map(i=>c`<label class="choice" title=${i.hint?t.tr(i.hint):v}
					>${O`<${n}
					name=${`cfp-${e.id}`}
					.value=${i.value}
					data-chart-format-choice=${i.value}
					.checked=${N(i.value===e.value)}
					?disabled=${t.locked||!!i.disabled||!!e.disabled}
					@change=${o=>{o.currentTarget.checked&&t.change(e.id,i.value)}}
				></${n}>`}${he(t.tr(i.label))}</label
				>`)}</fieldset
	>`}function uo(e,t){let n=i=>{let o=i.currentTarget,r=o.files?.[0];if(!r)return;let a=new FileReader;a.addEventListener("load",()=>{typeof a.result=="string"&&t.change(e.id,a.result)}),a.readAsDataURL(r),o.value=""};return c`<div
		class="field field-file"
		data-chart-format-field=${e.id}
		data-chart-format-file-set=${String(e.value)}
		>${he(t.tr(e.label))}<button
			type="button"
			class="file-button"
			?disabled=${t.locked||!!e.disabled}
			@click=${i=>i.currentTarget.nextElementSibling?.click()}
			>${t.tr(e.button)}</button
		><input type="file" accept=${e.accept} hidden @change=${n}
	/></div>`}function en(e,t,n){let i=t.locked||!!e.disabled,o=a=>t.change(e.id,co(e,a.currentTarget));if(e.kind==="select"){let a=B(t.tags.select);return O`<${a}
			aria-label=${n}
			data-value=${e.value}
			?disabled=${i}
			@change=${o}
		>${e.choices.map(s=>c`<option
					value=${s.value}
					.selected=${N(s.value===e.value)}
					?disabled=${!!s.disabled}
					>${t.tr(s.label)}</option
				>`)}</${a}>`}if(e.kind==="checkbox"){let a=B(t.tags.checkbox);return O`<${a}
			aria-label=${n}
			.checked=${N(e.value)}
			?disabled=${i}
			@change=${o}
		></${a}>`}let r=e.kind==="number"?e:void 0;return c`<input
		type=${e.kind==="color"?"color":r?"number":"text"}
		aria-label=${n}
		data-value=${String(e.value)}
		min=${r?.min??v}
		max=${r?.max??v}
		step=${r?r.step??"any":v}
		placeholder=${r?.auto?t.autoLabel:v}
		inputmode=${r?"decimal":v}
		?disabled=${i}
		@change=${o}
	/>`}function ho(e,t,n){let i=e.value===""?e.min??0:e.value,o=i;return c`<div class="slider" data-chart-format-slider=${e.id}
		>${$n({label:n,value:i,valueText:`${i}${e.unit??""}`,min:e.min??0,max:e.max??100,...e.step===void 0?{}:{step:e.step},disabled:t.locked||!!e.disabled,onInput:r=>{o=r,t.preview(e.id,r,`${r}${e.unit??""}`)},onChange:()=>t.change(e.id,o)})}</div
	>`}function po(e,t){if(e.kind==="radio")return fo(e,t);if(e.kind==="file")return uo(e,t);let n=t.tr(e.label),i=e.hint?t.tr(e.hint):v;if(e.kind==="checkbox")return c`<label
			class="field field-checkbox"
			data-chart-format-field=${e.id}
			title=${i}
			>${en(e,t,n)}${he(n)}</label
		>`;let o=e.kind==="number"&&e.unit?c`<span class="unit">${e.unit}</span>`:v;return c`<label
			class="field field-${e.kind}"
			data-chart-format-field=${e.id}
			title=${i}
			>${he(n)}${en(e,t,n)}${o}</label
		>${e.kind==="number"&&e.slider?ho(e,t,n):v}`}var zn=[["linear","Linear"],["exp","Exponential"],["log","Logarithmic"],["poly","Polynomial"],["power","Power"],["movingAvg","Moving average"]],Ln=()=>zn.map(([e,t])=>b(e,`trendline.${e}`,t)),Ge=(e,t,n,i,o,r)=>({id:e,kind:"number",label:u(t,n),value:i,min:o,max:r,step:1});function tn(e,t){let n=[{id:`${e}type`,kind:"select",label:u("trendline.type","Trendline"),value:t?.trendlineType??"none",choices:[b("none","marker.none","None"),...Ln()]}];if(!t)return n;let i=(o,r,a,s,l)=>Ge(`${e}${o}`,`trendline.${o}`,r,a,s,l);return t.trendlineType==="poly"&&n.push(i("order","Polynomial order",t.order??2,2,6)),t.trendlineType==="movingAvg"&&n.push(i("period","Period",t.period??2,2,1e5)),n.push(i("forward","Forecast forward",t.forward??0,0,1e5),i("backward","Forecast backward",t.backward??0,0,1e5)),t.trendlineType!=="movingAvg"&&n.push({id:`${e}equation`,kind:"checkbox",label:u("trendline.equation","Display equation"),value:t.displayEquation??!1},{id:`${e}rSquared`,kind:"checkbox",label:u("trendline.rSquared","Display R-squared"),value:t.displayRSquared??!1}),n}function bo(e){let t=[{id:"trendlines",title:u("section.trendlines","Trendlines"),fields:tn("trendline.",e[0])}];return e.slice(1).forEach((n,i)=>t.push({id:`trendline-${i+1}`,title:{key:"chartFormat.section.trendlineN",fallback:"Trendline {{n}}",params:{n:i+2}},fields:tn(`trendline.${i+1}.`,n)})),e.length>0&&t[t.length-1].fields.push({id:"trendline.add",kind:"select",label:u("trendline.add","Add trendline"),value:"none",choices:[b("none","marker.none","None"),...Ln()]}),t}function go(e,t,n,i){let o=String(i),r=zn.some(([p])=>p===o);if(n==="trendline.add")return r?{op:"trendline",seriesIndex:t,index:e.length,edit:{type:o}}:null;let a=/^trendline\.(?:(\d+)\.)?(\w+)$/u.exec(n);if(!a)return null;let s=a[1]===void 0?0:Number(a[1]),l=a[2],d=p=>({op:"trendline",seriesIndex:t,index:s,edit:p}),f=e[s];if(l==="type")return o==="none"?f?d(null):null:r&&(f||s===e.length)?d({type:o}):null;if(!f)return null;if(l==="equation")return d({displayEquation:!!i});if(l==="rSquared")return d({displayRSquared:!!i});let h=i===""||typeof i=="boolean"?NaN:Number(i);return!["order","period","forward","backward"].includes(l)||!Number.isFinite(h)||h<0?null:d({[l]:h})}var Bn=[["fixedVal","Fixed value"],["percentage","Percentage"],["stdDev","Standard deviation"],["stdErr","Standard error"],["cust","Custom source"]],nn=(e,t)=>({id:`errorBars.${e}Values`,kind:"text",label:u(`errorBars.${e}Values`,e==="plus"?"Positive error value":"Negative error value"),value:wt(t[e])});function vo(e){let t=e.errorBars,n=[{id:"errorBars.type",kind:"select",label:u("errorBars.amount","Error amount"),value:t?.valueType??"none",disabled:e.multipleErrorBars,choices:[b("none","marker.none","None"),...Bn.map(([o,r])=>b(o,o==="cust"?"errorBars.custom":`errorBars.${o}`,r))]}];t&&!e.multipleErrorBars&&(n.push({id:"errorBars.side",kind:"select",label:u("errorBars.direction","Error bar direction"),value:t.barType??"both",choices:[["both","Both"],["plus","Plus"],["minus","Minus"]].map(([o,r])=>b(o,`errorBars.${o}`,r))},{id:"errorBars.cap",kind:"checkbox",label:u("errorBars.cap","End caps"),value:!t.noEndCap}),t.valueType==="cust"?(t.barType!=="minus"&&n.push(nn("plus",t)),t.barType!=="plus"&&n.push(nn("minus",t))):t.valueType!=="stdErr"&&n.push(Ge("errorBars.value","errorBars.value","Error value",t.value??1,0,1e5)));let i=e.multipleErrorBars?u("analysis.multipleErrorBars","Ambiguous error bars are preserved and cannot be edited here."):t?.valueType==="cust"?e.resolveRange?e.workbookRanges?u("errorBars.customHint","Enter values such as 1, 2, 3 or a range such as Sheet1!$C$2:$C$4."):u("errorBars.customCachedHint","Enter values such as 1, 2, 3, or a range of cells this chart already plots."):u("errorBars.customValuesHint","Enter values such as 1, 2, 3."):void 0;return{id:"errorBars",title:u("section.errorBars","Error bars"),fields:n,...i?{note:i}:{}}}function mo(e){let t=[];e.marker&&t.push({id:"markers",title:u("section.markers","Markers"),fields:[{id:"marker.symbol",kind:"select",label:u("marker.symbol","Marker"),value:e.marker.symbol??"auto",choices:xe.map(i=>b(i,`marker.${i}`,i))},Ge("marker.size","marker.size","Marker size",e.marker.size??5,2,72)]});let n=e.analysis;return n&&(n.trendlines&&t.push(...bo(n.trendlines)),t.push(vo(n))),t}var se=e=>Ce("1",{pointCount:e});function yo(e,t,n,i){if(!/^(marker|trendline|errorBars)\./u.test(n))return;if(!e||t.kind!=="series")return null;let o=t.seriesIndex,r=String(i),a=i===""||typeof i=="boolean"?NaN:Number(i);if(n.startsWith("marker."))return e.marker?n==="marker.symbol"?xe.some(h=>h===r)?{op:"marker",seriesIndex:o,edit:{symbol:r}}:null:n==="marker.size"&&Number.isInteger(a)&&a>=2&&a<=72?{op:"marker",seriesIndex:o,edit:{size:a}}:null:null;let s=e.analysis;if(!s)return null;if(n.startsWith("trendline."))return go(s.trendlines??[],o,n,i);if(s.multipleErrorBars)return null;let l=h=>({op:"errorBars",seriesIndex:o,direction:"y",edit:h}),d=s.errorBars,f=s.pointCount??1;if(n==="errorBars.type")return r==="none"?d?l(null):null:Bn.some(([h])=>h===r)?r==="cust"?d?.valueType==="cust"?null:l({valueType:"cust",plus:se(f),minus:se(f)}):l({valueType:r}):null;if(!d)return null;if(n==="errorBars.cap")return l({noEndCap:!i});if(n==="errorBars.side"){if(!["both","plus","minus"].includes(r))return null;let h={barType:r};return d.valueType==="cust"&&(r!=="minus"&&!d.plus&&(h.plus=se(f)),r!=="plus"&&!d.minus&&(h.minus=se(f))),l(h)}if(n==="errorBars.plusValues"||n==="errorBars.minusValues"){if(d.valueType!=="cust")return null;let h=Ce(r,{pointCount:f,...s.resolveRange?{resolveRange:s.resolveRange}:{}});return h?l(n==="errorBars.plusValues"?{plus:h}:{minus:h}):null}return n==="errorBars.value"&&Number.isFinite(a)&&a>=0?l({value:a}):null}var pe=e=>e===""||typeof e=="boolean"||!Number.isFinite(Number(e))?null:Number(e);function wo(e,t,n,i){let o=n.startsWith("text."),r=o?n.slice(5):n,a=/^(shadow|glow)\.(enabled|color|transparency|blur|distance|angle|radius)$/u.exec(r),s=g=>o?{op:"text",target:t,edit:{effect:g}}:{op:"effect",target:t,edit:g};if(r==="softEdge.size"&&!o){let g=pe(i);return g===null||g<0||g>100?null:s(g===0?{kind:"softEdge",remove:!0}:{kind:"softEdge",radiusEmu:I(g)})}if(!a)return;let l=a[1]==="shadow"?"outerShadow":"glow",d=a[2],f=o?e.text?.effects:e.effects,h=a[1]==="shadow"?f?.shadow:f?.glow;if(d==="enabled")return s(i?ut(l==="outerShadow"?{shadow:Vn}:{glow:Kn})[0]:{kind:l,remove:!0});if(d==="color"){let g=_(String(i),h?.transparency??0);return g?s(l==="outerShadow"?{kind:l,color:g}:{kind:"glow",color:g}):null}let p=pe(i);return p===null||p<0?null:d==="transparency"?p<=100?s({kind:l,transparency:p}):null:l==="glow"?d==="radius"&&p<=150?s({kind:l,radiusEmu:I(p)}):null:d==="angle"?p<=359?s({kind:l,directionAngle:Math.round(p*6e4)}):null:d==="blur"?p<=100?s({kind:l,blurRadiusEmu:I(p)}):null:d==="distance"&&p<=200?s({kind:l,distanceEmu:I(p)}):null}function ko(e,t,n,i){let o=e.threeD??{},r=String(i),a=pe(i),s=/^threeD\.bevel(Top|Bottom)(Width|Height)?$/u.exec(n);if(s){let h=s[1]==="Top"?"bevelTop":"bevelBottom",p=o[h]??{type:"circle",width:6,height:6};return s[2]?a===null||a<0||a>1584?null:{op:"threeD",target:t,edit:H({[h]:{...p,[s[2]==="Width"?"width":"height"]:a}})}:{op:"threeD",target:t,edit:H({[h]:r==="none"?null:{...p,type:r}})}}if(n==="threeD.material"||n==="threeD.lighting")return{op:"threeD",target:t,edit:H({[n==="threeD.material"?"material":"lighting"]:r})};let l=/^threeD\.(depth|contour)(Color|Size)$/u.exec(n);if(!l)return null;let d=l[1]==="depth"?"depth":"contour",f=o[d]??{size:0};return l[2]==="Color"?_(r)?{op:"threeD",target:t,edit:H({[d]:{...f,color:r}})}:null:a===null||a<0||a>1584?null:{op:"threeD",target:t,edit:H({[d]:{...f,size:a}})}}function xo(e,t,n,i){let o=String(i),r=pe(i),a=e.text??{},s=p=>({op:"text",target:t,edit:p});if(n==="text.rotation")return i===""?s({rotation:null}):r===null||r<-90||r>90?null:s({rotation:r});if(n==="text.anchor")return["t","ctr","b"].includes(o)?s({anchor:o}):null;if(n==="text.direction")return["horz","vert","vert270","wordArtVert"].includes(o)?s({direction:o}):null;if(n==="text.fill.transparency"||n==="text.outline.transparency")return r===null||r<0||r>100?null:s(n==="text.fill.transparency"?{fillTransparency:r}:{lineTransparency:r});let l=n.startsWith("text.fill."),d=l?"text.fill.":"text.outline.",f=n.slice(d.length);if(!n.startsWith(d))return null;let h=l?a.fill:a.outline;if(f==="kind"&&o==="automatic")return s(l?{fill:null}:{line:null});if(f==="kind"&&o==="none")return s(l?{fill:{kind:"none"}}:{line:{fill:{kind:"none"}}});if(f==="color"||f==="kind"&&o==="solid"){let p=_(f==="color"?o:h?.color??"#000000",h?.transparency??0);return p?s(l?{fill:{kind:"solid",color:p}}:{line:{fill:{kind:"solid",color:p}}}):null}if(l&&f==="kind"&&o==="gradient"){let p=ne(a.fill?.gradient??ee(a.fill?.color));return p?s({fill:p}):null}if(l&&/^gradient(Type|Start|End|Angle)$/u.test(f)){let p=Dn(a.fill?.gradient??ee(a.fill?.color),f.slice(8),i),g=p&&ne(p);return g?s({fill:g}):null}return!l&&f==="width"?r===null||r<0||r>1584?null:s({line:{widthEmu:I(r)}}):null}function $o(e,t,n,i){try{if(n.startsWith("text.")&&!e.support.text||n.startsWith("threeD.")&&!e.support.threeD||/^(shadow|glow|softEdge)\./u.test(n)&&e.support.effects===!1||(n.startsWith("fill.pattern")||n==="fill.kind"&&i==="pattern")&&!e.support.pattern||/^line\.(compound|join|beginArrow|endArrow)$/u.test(n)&&e.support.lineDetails===!1)return null;let o=yo(e.series,t,n,i);if(o!==void 0)return o;let r=wo(e,t,n,i);if(r!==void 0)return r;if(n.startsWith("threeD."))return ko(e,t,n,i);if(n.startsWith("text."))return xo(e,t,n,i);if(n==="fill.kind"&&i==="pattern")return{op:"pattern",target:t,edit:{}};if(n.startsWith("fill.pattern")){let a=String(i);if(n==="fill.patternPreset")return/^[A-Za-z][A-Za-z0-9]*$/u.test(a)?{op:"pattern",target:t,edit:{preset:a}}:null;let s=_(a);return s?n==="fill.patternForeground"?{op:"pattern",target:t,edit:{foreground:s}}:n==="fill.patternBackground"?{op:"pattern",target:t,edit:{background:s}}:null:null}return n==="line.width"&&i===""?{op:"lineOptions",target:t,edit:{widthEmu:null}}:n==="line.compound"?["sng","dbl","thickThin","thinThick","tri"].includes(String(i))?{op:"lineOptions",target:t,edit:{compound:String(i)}}:null:n==="line.join"?["round","bevel","miter"].includes(String(i))?{op:"lineOptions",target:t,edit:{join:{kind:String(i)}}}:null:n==="line.beginArrow"||n==="line.endArrow"?["none","arrow","triangle","stealth","diamond","oval"].includes(String(i))?{op:"lineOptions",target:t,edit:n==="line.beginArrow"?{headEnd:{type:String(i)}}:{tailEnd:{type:String(i)}}}:null:n==="series.axis"?t.kind==="series"&&e.support.secondaryAxis&&["primary","secondary"].includes(String(i))?{op:"secondaryAxis",seriesIndex:t.seriesIndex,secondary:i==="secondary"}:null:void 0}catch{return null}}function We(e,t){let n=t.stops,i=[{id:`${e}.gradientType`,kind:"select",label:u("gradientType","Type"),value:t.type,choices:[b("linear","gradientType.linear","Linear"),b("radial","gradientType.radial","Radial")]},{id:`${e}.gradientStart`,kind:"color",label:u("gradientStart","Start color"),value:F(n[0]?.color,"#FFFFFF")},{id:`${e}.gradientEnd`,kind:"color",label:u("gradientEnd","End color"),value:F(n[n.length-1]?.color)}];return t.type==="linear"&&i.push({id:`${e}.gradientAngle`,kind:"number",label:u("angle","Angle"),value:Math.round(t.angle??0),min:0,max:359,step:1,unit:"\xB0"}),i}function Co(e,t){return[{id:"fill.patternPreset",kind:"select",label:u("pattern","Pattern"),value:e.preset,choices:[...t]},{id:"fill.patternForeground",kind:"color",label:u("foreground","Foreground"),value:F(e.foreground)},{id:"fill.patternBackground",kind:"color",label:u("background","Background"),value:F(e.background,"#FFFFFF")}]}var Ao="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAABoUlEQVR42j3S504CQRQF4Hn/19BojCUxMYiiomIBFKmCIh1sgL389sMxJpPZnXPvKXd2QyW70qlt37UOn0f5m/Jmq5L8HJcm/dN2dev25mA6yObSc+PeSa++E6vhvp2xvPUbu3atjmpozdIGGpyWhQwPHhYHBzU7zvB6l+3wOo3sJRpqgwQHYi+3Z93LFJSqAj0ZRIJoeL07Z/7n8DTMqT12j9vVzZjn/eFi1Nx/6BzpsKMRZt5vpIgG7F59Ow4QTY2I/z2toL3dF3DKp8t0NTAMylRRo7DEuuPccub35+GcaX08FqkEA+izWHGnhKAsAO14y/bB1R5cTyDjTI+7s0itSgIBrhUHAneN5IGBarOUiMMVMoscBCVGwmXIgyAnOXPW8msB9WtSbhTW+ZgEEyK0DCS18jGSLxPB0Kklncmz06Gbkr7I91I8XlICCsJ5NrTEatjcoZpI0KvmViVUjbdnEllm1wr1ackIKrpUo+aemgHscBeKz9wK8REHRTNWHFckO3L8ZZjQnf0av//P7B7PDxf+/2o1IA4HNEeiGij+AIB5gfnxhkAIAAAAAElFTkSuQmCC";function So(e){let t=[{id:"fill.picture",kind:"file",label:u("pictureSource","Picture source"),accept:"image/png,image/jpeg,image/gif,image/bmp",button:u("insertPicture","Insert..."),value:!!(e?.src||e?.relId)}];return(e?.src||e?.relId)&&t.push({id:"fill.pictureTransparency",kind:"number",label:u("transparency","Transparency"),value:Math.round(e.transparency??0),min:0,max:100,step:1,unit:"%"},{id:"fill.pictureTile",kind:"checkbox",label:u("pictureTile","Tile picture as texture"),value:!!e.tile}),t}var ge=e=>{if(e===""||typeof e=="boolean")return null;let t=typeof e=="number"?e:Number(e);return Number.isFinite(t)?t:null};function X(e,t=0){return _(e,t)}function Me(e){return ne(e)}function ee(e="#4472C4"){return{type:"linear",angle:90,stops:[{color:e,position:0},{color:"#FFFFFF",position:100}]}}var To=/^(fill|line)\.gradient(Type|Start|End|Angle)$/u;function Dn(e,t,n){let i=e.stops.map(o=>({...o}));switch(t){case"Type":return n==="linear"||n==="radial"?{...e,type:n,stops:i}:null;case"Start":case"End":{let o=t==="Start"?i[0]:i[i.length-1];return!o||!X(String(n))?null:(o.color=String(n),{...e,stops:i})}default:{let o=ge(n);return o===null?null:{...e,stops:i,angle:(o%360+360)%360}}}}function Eo(e,t,n,i){let o=ge(i),r=String(i),a=To.exec(n);if(a){let s=a[1]==="fill"?e.fill:e.line,l=Dn(s.gradient??ee(s.color),a[2],i),d=l&&Me(l);return d?a[1]==="fill"?{op:"fill",target:t,fill:d}:{op:"line",target:t,line:{fill:d},merge:!0}:null}switch(n){case"fill.kind":{if(r==="none")return{op:"fill",target:t,fill:{kind:"none"}};if(r==="automatic")return{op:"fill",target:t,fill:void 0};if(r==="solid"){let s=X(e.fill.color??"#4472C4",e.fill.transparency);return s&&{op:"fill",target:t,fill:{kind:"solid",color:s}}}if(r==="gradient"){let s=Me(e.fill.gradient??ee(e.fill.color));return s&&{op:"fill",target:t,fill:s}}return r==="picture"?!e.support.picture||e.fill.kind==="picture"?null:{op:"picture",target:t,edit:{src:Ao,tile:!0}}:null}case"fill.picture":return e.support.picture&&r.startsWith("data:image/")?{op:"picture",target:t,edit:{src:r,tile:!!e.fill.picture?.tile}}:null;case"fill.pictureTile":return e.support.picture&&e.fill.kind==="picture"?{op:"picture",target:t,edit:{tile:!!i}}:null;case"fill.pictureTransparency":return!e.support.picture||e.fill.kind!=="picture"||o===null||o<0||o>100?null:{op:"picture",target:t,edit:{transparency:o}};case"fill.color":{let s=X(r,e.fill.transparency);return s&&{op:"fill",target:t,fill:{kind:"solid",color:s}}}case"fill.transparency":case"line.transparency":return o===null||o<0||o>100?null:{op:"transparency",target:t,paint:n==="fill.transparency"?"fill":"line",percent:o};case"line.kind":{if(r==="none")return{op:"line",target:t,line:{fill:{kind:"none"}},merge:!0};if(r==="automatic")return{op:"line",target:t,line:void 0};if(r==="solid"){let s=X(e.line.color??"#000000",e.line.transparency);return s&&{op:"line",target:t,line:{fill:{kind:"solid",color:s}},merge:!0}}if(r==="gradient"){let s=Me(e.line.gradient??ee(e.line.color));return s&&{op:"line",target:t,line:{fill:s},merge:!0}}return null}case"line.color":{let s=X(r,e.line.transparency);return s&&{op:"line",target:t,line:{fill:{kind:"solid",color:s}},merge:!0}}case"line.width":return o===null||o<0||o>1584?null:{op:"line",target:t,line:{widthEmu:Math.round(o*12700)},merge:!0};case"line.dash":return{op:"line",target:t,line:{dash:r},merge:!0};case"line.cap":return{op:"line",target:t,line:{cap:r},merge:!0};default:return null}}var zo=new Set(["hundreds","thousands","tenThousands","hundredThousands","millions","tenMillions","hundredMillions","billions","trillions"]),Z=(e,t)=>{let n={};return n[e]=t,n};function Lo(e,t){let n=ge(t),i=String(t);switch(e){case"axis.title":return{title:i};case"axis.numberFormatSourceLinked":return{numberFormatSourceLinked:!!t};case"axis.baseTimeUnit":case"axis.majorTimeUnit":case"axis.minorTimeUnit":{let o=e.slice(5);return i===""?{[o]:null}:["days","months","years"].includes(i)?{[o]:i}:null}case"axis.min":case"axis.max":{let o=e==="axis.min"?"min":"max";return t===""?Z(o,null):n===null?null:Z(o,n)}case"axis.majorUnit":case"axis.minorUnit":{let o=e==="axis.majorUnit"?"majorUnit":"minorUnit";return t===""?Z(o,null):n===null||n<=0?null:Z(o,n)}case"axis.crosses":return i==="autoZero"||i==="min"||i==="max"?{crosses:i}:i==="value"?{crosses:0}:null;case"axis.crossesAt":return n===null?null:{crosses:n};case"axis.displayUnits":return i==="none"?{displayUnits:null}:zo.has(i)?{displayUnits:i}:null;case"axis.logScale":return{logBase:t?10:null};case"axis.logBase":return n===null||n<2||n>1e3?null:{logBase:n};case"axis.reverseOrder":return{reverse:!!t};case"axis.majorTickMark":case"axis.minorTickMark":return i==="none"||i==="in"||i==="out"||i==="cross"?Z(e==="axis.majorTickMark"?"majorTickMark":"minorTickMark",i):null;case"axis.tickLabelPosition":return i==="nextTo"||i==="high"||i==="low"||i==="none"?{tickLabelPosition:i}:null;case"axis.numberFormat":return{numberFormat:i.trim()};default:return null}}var Bo={"labels.showSeriesName":"showSeriesName","labels.showCategory":"showCategoryName","labels.showValue":"showValue","labels.showPercent":"showPercent","labels.showLegendKey":"showLegendKey"},Do={"series.gapWidth":["gapWidth",0,500],"series.overlap":["overlap",-100,100],"series.firstSliceAngle":["firstSliceAngle",0,360],"series.holeSize":["holeSize",10,90]};function Fo(e,t,n,i){let o=$o(e,t,n,i);if(o!==void 0)return o;if(n.startsWith("fill.")||n.startsWith("line."))return Eo(e,t,n,i);if(n.startsWith("axis.")){if(t.kind!=="axis")return null;let a=Lo(n,i);return a&&{op:"axis",axisIndex:t.axisIndex,edit:a}}if(n==="legend.position")return["t","b","l","r","tr"].includes(String(i))?{op:"legend",edit:{position:String(i)}}:null;if(n==="legend.noOverlap")return{op:"legend",edit:{overlay:!i}};if(n.startsWith("labels.")&&t.kind==="dataLabels"){let a=t.seriesIndex,s=a===void 0?{}:{seriesIndex:a},l=Bo[n];if(l){let d={};return d[l]=!!i,{op:"dataLabels",...s,edit:d}}return n==="labels.position"&&i!==""?{op:"dataLabels",...s,edit:{position:String(i)}}:null}let r=Do[n];if(r&&t.kind==="series"){let a=ge(i),[s,l,d]=r;if(a===null||!Number.isInteger(a)||a<l||a>d)return null;let f={};return f[s]=a,{op:"groupOptions",seriesIndex:t.seriesIndex,edit:f}}return null}var Oo=[["solid","Solid"],["sysDot","Round Dot"],["sysDash","Square Dot"],["dash","Dash"],["dashDot","Dash Dot"],["lgDash","Long Dash"],["lgDashDot","Long Dash Dot"],["lgDashDotDot","Long Dash Dot Dot"]],Po=[["sng","Single"],["dbl","Double"],["thickThin","Thick Thin"],["thinThick","Thin Thick"],["tri","Triple"]],Mo=[["flat","Flat"],["sq","Square"],["rnd","Round"]],Ro=[["round","Round"],["bevel","Bevel"],["miter","Miter"]],on=[["none","None"],["arrow","Open Arrow"],["triangle","Arrow"],["stealth","Stealth Arrow"],["diamond","Diamond Arrow"],["oval","Oval Arrow"]],V=(e,t)=>t.map(([n,i])=>b(n,`${e}.${n}`,i));function Uo(e,t){if(!e.support.fill)return;if(t.slots?.fill)return{id:"fill",title:u("section.fill","Fill"),fields:[],slot:t.slots.fill};let n=e.fill.kind,i=t.patternPresets??[],o=e.support,r={id:"fill",title:u("section.fill","Fill"),fields:[{id:"fill.kind",kind:"radio",label:u("section.fill","Fill"),value:n,choices:[b("none","fill.none","No fill"),b("solid","fill.solid","Solid fill"),...o.gradient?[b("gradient","fill.gradient","Gradient fill")]:[],...o.picture?[b("picture","fill.picture","Picture or texture fill")]:[],...o.pattern&&i.length>0?[b("pattern","fill.pattern","Pattern fill")]:[],b("automatic","fill.automatic","Automatic")]}]};return n==="solid"?r.fields.push({id:"fill.color",kind:"color",label:u("color","Color"),value:F(e.fill.color)},{id:"fill.transparency",kind:"number",label:u("transparency","Transparency"),value:Ve(e.fill.transparency),min:0,max:100,step:1,unit:"%"}):n==="gradient"&&e.fill.gradient?r.fields.push(...We("fill",e.fill.gradient)):n==="pattern"&&e.fill.pattern?r.fields.push(...Co(e.fill.pattern,i)):n==="picture"&&r.fields.push(...So(e.fill.picture)),r}function qo(e,t){let n=!e.support.fill,i=e.line,o=e.support.lineDetails!==!1,r={id:"line",title:n?u("section.line","Line"):u("section.border","Border"),fields:[{id:"line.kind",kind:"radio",label:n?u("section.line","Line"):u("section.border","Border"),value:i.kind,choices:[b("none","line.none","No line"),b("solid","line.solid","Solid line"),...o?[b("gradient","line.gradient","Gradient line")]:[],b("automatic","fill.automatic","Automatic")]}]};return i.kind==="none"||(i.kind==="solid"?r.fields.push({id:"line.color",kind:"color",label:u("color","Color"),value:F(i.color)},{id:"line.transparency",kind:"number",label:u("transparency","Transparency"),value:Ve(i.transparency),min:0,max:100,step:1,unit:"%"}):i.kind==="gradient"&&i.gradient&&r.fields.push(...We("line",i.gradient)),r.fields.push({id:"line.width",kind:"number",label:u("width","Width"),value:i.width??"",min:0,max:1584,step:.25,unit:"pt",auto:!0}),o&&r.fields.push({id:"line.compound",kind:"select",label:u("compound","Compound type"),value:i.compound??"sng",choices:V("compound",Po)}),r.fields.push({id:"line.dash",kind:"select",label:u("dash","Dash type"),value:i.dash??"solid",choices:V("dash",Oo)},{id:"line.cap",kind:"select",label:u("cap","Cap type"),value:i.cap??"flat",choices:V("cap",Mo)}),!o)||(r.fields.push({id:"line.join",kind:"select",label:u("join","Join type"),value:i.join??"round",choices:V("join",Ro)}),(n||t.kind==="axis")&&r.fields.push({id:"line.beginArrow",kind:"select",label:u("beginArrow","Begin Arrow type"),value:i.beginArrow??"none",choices:V("arrow",on)},{id:"line.endArrow",kind:"select",label:u("endArrow","End Arrow type"),value:i.endArrow??"none",choices:V("arrow",on)})),r}function Io(e,t,n={}){let i=Uo(e,n),o=e.support.line===!1?[]:[qo(e,t)];return[...i?[i]:[],...o]}var le=(e,t,n,i,o={})=>({id:e,kind:"number",label:u(t,n),value:i??"",auto:!0,...o}),_o=[["none","None"],["in","Inside"],["out","Outside"],["cross","Cross"]],rn=()=>_o.map(([e,t])=>b(e,`tick.${e}`,t));function Ho(e){let t=e.kind==="val"||e.kind==="date",n=[];if(e.title!==void 0&&n.push({id:"axis.title",kind:"text",label:u("axis.title","Axis title"),value:e.title}),e.timeUnitsEditable)for(let[o,r]of[["baseTimeUnit","Base unit"],["majorTimeUnit","Major time unit"],["minorTimeUnit","Minor time unit"]])n.push({id:`axis.${o}`,kind:"select",label:u(`axis.${o}`,r),value:e[o]??"",choices:[b("","automatic","Auto"),b("days","axis.days","Days"),b("months","axis.months","Months"),b("years","axis.years","Years")]});t&&n.push(le("axis.min","minimum","Minimum",e.min),le("axis.max","maximum","Maximum",e.max),le("axis.majorUnit","majorUnit","Major unit",e.majorUnit,{min:0}),le("axis.minorUnit","minorUnit","Minor unit",e.minorUnit,{min:0}));let i=e.crossesAt!==void 0?"value":e.crosses??"autoZero";return n.push({id:"axis.crosses",kind:"select",label:t?u("crossesValue","Horizontal axis crosses"):u("crossesCategory","Vertical axis crosses"),value:i,choices:[b("autoZero","crosses.auto","Automatic"),b("min","crosses.min","At minimum"),b("max","crosses.max","At maximum"),b("value","crosses.value","At value")]}),i==="value"&&n.push({id:"axis.crossesAt",kind:"number",label:u("crossesAt","Axis value"),value:e.crossesAt??0}),e.kind==="val"&&(n.push({id:"axis.displayUnits",kind:"select",label:u("displayUnits","Display units"),value:e.displayUnits??"none",choices:[b("none","units.none","None"),b("hundreds","units.hundreds","Hundreds"),b("thousands","units.thousands","Thousands"),b("tenThousands","units.tenThousands","Ten Thousands"),b("hundredThousands","units.hundredThousands","Hundred Thousands"),b("millions","units.millions","Millions"),b("tenMillions","units.tenMillions","Ten Millions"),b("hundredMillions","units.hundredMillions","Hundred Millions"),b("billions","units.billions","Billions"),b("trillions","units.trillions","Trillions")]},{id:"axis.logScale",kind:"checkbox",label:u("logScale","Logarithmic scale"),value:!!e.logScale}),e.logScale&&n.push({id:"axis.logBase",kind:"number",label:u("logBase","Base"),value:e.logBase??10,min:2,max:1e3,step:1})),n.push({id:"axis.reverseOrder",kind:"checkbox",label:t?u("reverseValues","Values in reverse order"):u("reverseCategories","Categories in reverse order"),value:e.reverse}),[{id:"axisOptions",title:u("section.axisOptions","Axis Options"),fields:n},{id:"tickMarks",title:u("section.tickMarks","Tick Marks"),fields:[{id:"axis.majorTickMark",kind:"select",label:u("majorTick","Major type"),value:e.majorTickMark??"out",choices:rn()},{id:"axis.minorTickMark",kind:"select",label:u("minorTick","Minor type"),value:e.minorTickMark??"none",choices:rn()}]},{id:"labels",title:u("section.labels","Labels"),fields:[{id:"axis.tickLabelPosition",kind:"select",label:u("labelPosition","Label Position"),value:e.tickLabelPosition??"nextTo",choices:[b("nextTo","labelPos.nextTo","Next to Axis"),b("high","labelPos.high","High"),b("low","labelPos.low","Low"),b("none","labelPos.none","None")]}]},{id:"number",title:u("section.number","Number"),fields:[{id:"axis.numberFormat",kind:"text",label:u("formatCode","Format Code"),value:e.numberFormat??""},...e.numberFormatSourceLinked===void 0?[]:[{id:"axis.numberFormatSourceLinked",kind:"checkbox",label:u("axis.linkedFormat","Linked to source"),value:e.numberFormatSourceLinked}]]}]}var Q=(e,t,n,i,o,r,a="%",s=!1)=>({id:e,kind:"number",label:u(t,n),value:i,min:o,max:r,step:1,unit:a,...s?{slider:s}:{}});function No(e){let t=e.chartType,n=!!e.sliders,i=[];e.secondaryAxis!==void 0&&i.push({id:"series.axis",kind:"radio",label:u("plotSeriesOn","Plot Series On"),value:e.secondaryAxis?"secondary":"primary",choices:[b("primary","axis.primary","Primary Axis"),b("secondary","axis.secondary","Secondary Axis")]}),t==="bar"||t==="bar3D"?(t==="bar"&&i.push(Q("series.overlap","seriesOverlap","Series Overlap",e.overlap??0,-100,100,"%",n)),i.push(Q("series.gapWidth","gapWidth","Gap Width",e.gapWidth??150,0,500,"%",n))):t==="pie"||t==="pie3D"||t==="doughnut"?(i.push(Q("series.firstSliceAngle","firstSliceAngle","Angle of first slice",e.firstSliceAngle??0,0,360,"\xB0")),t==="doughnut"&&i.push(Q("series.holeSize","holeSize","Doughnut Hole Size",e.holeSize??50,10,90))):t==="ofPie"&&i.push(Q("series.gapWidth","gapWidth","Gap Width",e.gapWidth??100,0,500));let o={id:"seriesOptions",title:u("section.seriesOptions","Series Options"),fields:i};return i.length===0&&(o.note=u("noSeriesOptions","This chart type has no series spacing options")),[o]}function jo(e){let t=[{id:"legend.position",kind:"radio",label:u("legendPosition","Legend Position"),value:e.position??"r",choices:[b("t","legendPos.top","Top"),b("b","legendPos.bottom","Bottom"),b("l","legendPos.left","Left"),b("r","legendPos.right","Right"),b("tr","legendPos.topRight","Top Right")]}];return e.overlaySupported!==!1&&t.push({id:"legend.noOverlap",kind:"checkbox",label:u("legendNoOverlap","Show the legend without overlapping the chart"),value:e.overlay===!1}),[{id:"legendOptions",title:u("section.legendOptions","Legend Options"),fields:t}]}function Vo(e){return e==="pie"||e==="pie3D"||e==="ofPie"?[["ctr","center","Center"],["inEnd","insideEnd","Inside End"],["outEnd","outsideEnd","Outside End"],["bestFit","bestFit","Best Fit"]]:e==="bar"?[["ctr","center","Center"],["inEnd","insideEnd","Inside End"],["inBase","insideBase","Inside Base"],["outEnd","outsideEnd","Outside End"]]:e==="line"||e==="scatter"||e==="bubble"?[["ctr","center","Center"],["l","left","Left"],["r","right","Right"],["t","above","Above"],["b","below","Below"]]:[]}function Ko(e){let t=(s,l,d,f)=>({id:s,kind:"checkbox",label:u(l,d),value:!!f}),n=[t("labels.showSeriesName","labelSeriesName","Series Name",e.showSeriesName),t("labels.showCategory","labelCategoryName","Category Name",e.showCategory),t("labels.showValue","labelValue","Value",e.showValue)],i=e.chartType;(i==="pie"||i==="pie3D"||i==="doughnut"||i==="ofPie")&&n.push(t("labels.showPercent","labelPercentage","Percentage",e.showPercent)),n.push(t("labels.showLegendKey","labelLegendKey","Legend key",e.showLegendKey));let o=e.positions,r=Vo(i).filter(([s])=>o===void 0||o.includes(s));r.length>0&&n.push({id:"labels.position",kind:"radio",label:u("labelPosition","Label Position"),value:e.position??"",choices:r.map(([s,l,d])=>b(s,`dataLabelPos.${l}`,d))});let a=e.seriesScoped?u("labelsOneSeries","Label options apply to this series only"):u("labelsAllSeries","Label options apply to every series");return[{id:"labelOptions",title:u("section.labelOptions","Label Options"),fields:n,note:a}]}function Fn(e,t){switch(t.kind){case"series":{let n=e.seriesOptions?.(t.seriesIndex);return n&&[...No(n),...mo(n)]}case"axis":{let n=e.axisOptions?.(t.axisIndex);return n&&Ho(n)}case"legend":{let n=e.legendOptions?.();return n&&jo(n)}case"dataLabels":{let n=e.labelOptions?.(t.seriesIndex);return n&&Ko(n)}default:return}}var T=(e,t,n)=>n?{...u(e,t),params:n}:u(e,t);function an(e){if(!e)return T("target.axis","Axis");if(e.kind==="ser")return T("target.depthAxis","Depth (Series) Axis");let t=e.kind==="val",n=e.vertical?"Vertical":"Horizontal",i=e.secondary?`secondary${n}`:n.toLowerCase(),o=`${e.secondary?"Secondary ":""}${n} (${t?"Value":"Category"}) Axis`;return T(`target.axis.${i}${t?"Value":"Category"}`,o)}function Go(e,t){switch(e.kind){case"plotArea":return T("target.plotArea","Plot Area");case"title":return T("target.title","Chart Title");case"legend":return T("target.legend","Legend");case"axis":return an(t.axis(e.axisIndex));case"majorGridlines":case"minorGridlines":{let n=e.kind==="majorGridlines";return{...T(n?"target.majorGridlines":"target.minorGridlines",n?"{{axis}} Major Gridlines":"{{axis}} Minor Gridlines"),paramTexts:{axis:an(t.axis(e.axisIndex))}}}case"series":return T("target.series",'Series "{{name}}"',{name:t.seriesName(e.seriesIndex)});case"dataLabels":return e.seriesIndex===void 0?T("target.dataLabels","Data Labels"):T("target.seriesDataLabels",'Series "{{name}}" Data Labels',{name:t.seriesName(e.seriesIndex)});default:return T("target.chartArea","Chart Area")}}function Wo(e){switch(e.kind){case"plotArea":return T("title.plotArea","Format Plot Area");case"title":return T("title.title","Format Chart Title");case"legend":return T("title.legend","Format Legend");case"axis":return T("title.axis","Format Axis");case"majorGridlines":return T("title.majorGridlines","Format Major Gridlines");case"minorGridlines":return T("title.minorGridlines","Format Minor Gridlines");case"series":return T("title.series","Format Data Series");case"dataLabels":return T("title.dataLabels","Format Data Labels");default:return T("title.chartArea","Format Chart Area")}}function Yo(e,t){return e.map(n=>({key:pt(n),target:n,label:Go(n,t)}))}var Zo={key:"chartArea",target:{kind:"chartArea"},label:T("target.chartArea","Chart Area")};function Qo(){return[{id:"textFill",label:u("tab.textFill","Text Fill & Outline")},{id:"textEffects",label:u("tab.textEffects","Text Effects")},{id:"textBox",label:u("tab.textBox","Textbox")}]}var sn=(e,t)=>({id:e,kind:"number",label:u("transparency","Transparency"),value:Ve(t),min:0,max:100,step:1,unit:"%"});function Jo(e){let t=e.fill??{kind:"automatic"},n={id:"textFill",title:u("section.textFill","Text Fill"),fields:[{id:"text.fill.kind",kind:"radio",label:u("section.textFill","Text Fill"),value:t.kind,choices:[b("none","fill.none","No fill"),b("solid","fill.solid","Solid fill"),b("gradient","fill.gradient","Gradient fill"),b("automatic","fill.automatic","Automatic")]}]};t.kind==="solid"?n.fields.push({id:"text.fill.color",kind:"color",label:u("color","Color"),value:F(t.color)},sn("text.fill.transparency",t.transparency)):t.kind==="gradient"&&t.gradient&&n.fields.push(...We("text.fill",t.gradient));let i=e.outline??{kind:"automatic"},o={id:"textOutline",title:u("section.textOutline","Text Outline"),fields:[{id:"text.outline.kind",kind:"radio",label:u("section.textOutline","Text Outline"),value:i.kind,choices:[b("none","line.none","No line"),b("solid","line.solid","Solid line"),b("automatic","fill.automatic","Automatic")]}]};return i.kind==="solid"&&o.fields.push({id:"text.outline.color",kind:"color",label:u("color","Color"),value:F(i.color)},sn("text.outline.transparency",i.transparency),{id:"text.outline.width",kind:"number",label:u("width","Width"),value:i.width??.75,min:0,max:1584,step:.25,unit:"pt"}),[n,o]}function Xo(e){return{id:"textBox",title:u("section.textBox","Text Box"),fields:[{id:"text.anchor",kind:"select",label:u("verticalAlignment","Vertical alignment"),value:e.anchor??"ctr",choices:[b("t","anchor.top","Top"),b("ctr","anchor.middle","Middle"),b("b","anchor.bottom","Bottom")]},{id:"text.direction",kind:"select",label:u("textDirection","Text direction"),value:e.direction??"horz",choices:[b("horz","direction.horizontal","Horizontal"),b("vert","direction.rotate90","Rotate all text 90\xB0"),b("vert270","direction.rotate270","Rotate all text 270\xB0"),b("wordArtVert","direction.stacked","Stacked")]},{id:"text.rotation",kind:"number",label:u("customAngle","Custom angle"),value:e.rotation??"",min:-90,max:90,step:1,unit:"\xB0",auto:!0}]}}function er(e,t){return t==="textEffects"?[yn("text.",e.effects?.shadow),wn("text.",e.effects?.glow)]:t==="textBox"?[Xo(e)]:Jo(e)}function tr(e,t){return(t?e?.targets.find(i=>i.key===t):void 0)??(t?e?.resolve?.(t):void 0)??e?.targets[0]??Zo}var Ne=e=>e.support.text&&e.text!==void 0,On=e=>e.support.effects!==!1&&e.effects!==void 0;function nr(e){switch(e.kind){case"series":return u("tab.seriesOptions","Series Options");case"axis":return u("tab.axisOptions","Axis Options");case"legend":return u("tab.legendOptions","Legend Options");default:return u("tab.labelOptions","Label Options")}}function ir(e,t,n="chart"){let i=e.element(t);if(n==="text"&&Ne(i))return Qo();let o=[{id:"fillLine",label:u("tab.fillLine","Fill & Line")}];return On(i)&&o.push({id:"effects",label:u("tab.effects","Effects")}),Fn(e,t)&&o.push({id:"options",label:nr(t)}),o}function ln(e,t,n,i){switch(i){case"textFill":case"textEffects":case"textBox":return n.text?er(n.text,i):[];case"effects":return On(n)?Gn(n):[];case"options":return Fn(e,t)??[];default:return Io(n,t,e)}}function or(e,t,n="fillLine",i="chart"){let o=tr(e,t),r=e.element(o.target),a=i==="text"&&Ne(r)?"text":"chart",s=ir(e,o.target,a),l=s.some(h=>h.id===n)?n:s[0].id,d=!!e.flat&&a==="chart",f=d?s.flatMap(h=>ln(e,o.target,r,h.id)):ln(e,o.target,r,l);return{title:Wo(o.target),targetKey:o.key,target:o.target,targets:[...e.targets],picker:e.picker??u("chartOptions","Chart Options"),tabs:d?[]:s,activeTab:d?"fillLine":l,sections:f,mode:a,textOptions:Ne(r)}}var cn=e=>Math.round((1-e)*100),Pn=e=>e.element.replace(/Chart$/u,"");function rr(e,t,n,i,o){let r=t?.group;if(!t||!r)return;let a={chartType:Pn(r)};for(let s of["overlap","gapWidth","firstSliceAngle","holeSize"])r[s]!==void 0&&(a[s]=r[s]);if(i&&$e(e,n)&&(a.secondaryAxis=mt(e,n)),i&&gt(e,n)&&(a.marker={...t.series.marker}),i&&bt(e,n)){let s=t.series.trendlines??[],l=(t.series.errorBars??[]).filter(h=>(h.direction??"y")==="y"),d=t.series.values??t.series.yValues,f=yt(e);a.analysis={multipleTrendlines:s.length>1,multipleErrorBars:l.length>1,trendlines:structuredClone(s),pointCount:Math.max(1,d?.cache?.pointCount??d?.cache?.points.length??1),resolveRange:o?h=>o(h)??f(h):f,...o?{workbookRanges:!0}:{},...s[0]?{trendline:structuredClone(s[0])}:{},...l[0]?{errorBars:structuredClone(l[0])}:{}}}return a}function dn(e,t){let n={shadow:null,glow:null,softEdge:0};for(let i of e?.effects??[])if(i.kind==="outerShadow"){let o=i.color&&t(i.color);n.shadow={color:o?.hex??"#000000",transparency:cn(o?.alpha??1),blur:(i.blurRadiusEmu??0)/12700,distance:(i.distanceEmu??0)/12700,angle:(i.directionAngle??0)/6e4}}else if(i.kind==="glow"){let o=i.color&&t(i.color);n.glow={color:o?.hex??"#4472C4",transparency:cn(o?.alpha??1),radius:(i.radiusEmu??0)/12700}}else i.kind==="softEdge"&&(n.softEdge=(i.radiusEmu??0)/12700);return n}function ar(e,t,n){let i=vt(e,t),o=l=>l?n(l)?.hex:void 0,r={};i.bevelTop&&(r.bevelTop={type:i.bevelTop.preset,width:i.bevelTop.widthEmu/12700,height:i.bevelTop.heightEmu/12700}),i.bevelBottom&&(r.bevelBottom={type:i.bevelBottom.preset,width:i.bevelBottom.widthEmu/12700,height:i.bevelBottom.heightEmu/12700});let a=o(i.depthColor),s=o(i.contourColor);return r.depth={size:(i.depthEmu??0)/12700,...a?{color:a}:{}},r.contour={size:(i.contourWidthEmu??0)/12700,...s?{color:s}:{}},i.material!==void 0&&(r.material=i.material),i.lighting!==void 0&&(r.lighting=i.lighting),r}function sr(e,t,n,i,o,r){let a={effects:dn(ft(e,t),n)};if(r&&(a.threeD=ar(e,t,n)),ke(t)){let s=ht(e,t),l=i(s.fill??void 0),d=o(s.line??void 0),f={fill:{...l,kind:l.kind==="picture"||l.kind==="pattern"?"automatic":l.kind},outline:{...d,kind:d.kind==="gradient"?"automatic":d.kind},effects:dn(s.effects,n)};s.rotation!==void 0&&(f.rotation=s.rotation),s.direction!==void 0&&(f.direction=s.direction),s.anchor!==void 0&&(f.anchor=s.anchor),a.text=f}return a}var lr=(e,t)=>{if(e.position)return e.position==="l"||e.position==="r";let n=t.plotArea.groups.some(i=>i.barDirection==="bar");return e.kind==="val"?!n:n},cr=(e,t)=>e?.tx?.text||e?.tx?.value||`Series ${t+1}`;function dr(e){let t=[{kind:"chartArea"}];return e.title&&t.push({kind:"title"}),e.plotArea.axes.forEach((n,i)=>{n.deleted||(t.push({kind:"axis",axisIndex:i}),n.majorGridlines&&t.push({kind:"majorGridlines",axisIndex:i}),n.minorGridlines&&t.push({kind:"minorGridlines",axisIndex:i}))}),e.legend&&t.push({kind:"legend"}),t.push({kind:"plotArea"}),e.plotArea.groups.some(n=>n.dataLabels&&!n.dataLabels.deleted)&&t.push({kind:"dataLabels"}),te(e).forEach((n,i)=>{t.push({kind:"series",seriesIndex:i},{kind:"dataLabels",seriesIndex:i})}),t}function fr(e){let t=te(e);return{axis:n=>{let i=e.plotArea.axes[n];if(!i)return;let o=e.plotArea.axes.slice(0,n).some(r=>r.kind===i.kind);return{kind:i.kind,vertical:lr(i,e),secondary:o}},seriesName:n=>cr(t[n]?.series,n)}}var ur=e=>Yo(dr(e),fr(e)),hr=e=>Math.round((1-e)*100);function je(e,t,n){switch(e?.kind){case"none":return{kind:"none"};case"solid":{let i=t(e.color);return i?{kind:"solid",color:i.hex,transparency:hr(i.alpha)}:{kind:"solid"}}case"gradient":return{kind:"gradient",gradient:ot(e,t)};case"pattern":return{kind:"pattern",pattern:{preset:e.preset,foreground:e.foreground?t(e.foreground)?.hex??"#000000":"#000000",background:e.background?t(e.background)?.hex??"#FFFFFF":"#FFFFFF"}};case"picture":{let i=e.effects?.find(r=>r.kind==="alphaModFix"),o=e.relId?n?.[e.relId]:void 0;return{kind:"picture",picture:{...e.relId?{relId:e.relId}:{},...o?{src:o}:{},tile:!!e.layout?.tile,transparency:i?.kind==="alphaModFix"?Math.round((1-i.amount)*100):0}}}default:return{kind:"automatic"}}}function fn(e,t){let n=je(e?.fill,t);return{kind:n.kind==="pattern"||n.kind==="picture"?"automatic":n.kind,...n.color===void 0?{}:{color:n.color},...n.transparency===void 0?{}:{transparency:n.transparency},...n.gradient===void 0?{}:{gradient:n.gradient},...e?.widthEmu===void 0?{}:{width:Math.round(e.widthEmu/12700*100)/100},...e?.dash===void 0?{}:{dash:e.dash},...e?.cap===void 0?{}:{cap:e.cap},...e?.compound===void 0?{}:{compound:e.compound},...e?.join===void 0?{}:{join:e.join.kind},...e?.headEnd?.type===void 0?{}:{beginArrow:e.headEnd.type},...e?.tailEnd?.type===void 0?{}:{endArrow:e.tailEnd.type}}}function pr(e,t=!1){let n={kind:e.kind,reverse:e.scaling.orientation==="maxMin",logScale:e.scaling.logBase!==void 0,numberFormat:e.numberFormat&&!e.numberFormat.sourceLinked?e.numberFormat.formatCode:""},i=(o,r)=>{r!==void 0&&(n[o]=r)};return i("min",e.scaling.min),i("max",e.scaling.max),i("logBase",e.scaling.logBase),i("majorUnit",e.majorUnit),i("minorUnit",e.minorUnit),i("crosses",e.crosses),i("crossesAt",e.crossesAt),i("displayUnits",e.displayUnits?.builtInUnit),i("majorTickMark",e.majorTickMark),i("minorTickMark",e.minorTickMark),i("tickLabelPosition",e.tickLabelPosition),t&&(n.title=e.title?.text??"",e.numberFormat&&(n.numberFormatSourceLinked=e.numberFormat.sourceLinked??!0),e.kind==="date"&&(n.timeUnitsEditable=!0,i("baseTimeUnit",e.baseTimeUnit),i("majorTimeUnit",e.majorTimeUnit),i("minorTimeUnit",e.minorTimeUnit))),n}function br(e,t={}){let n=l=>{let d=nt(l,t.theme);return d&&{hex:d.hex,alpha:d.alpha}},i=te(e),o=t.advanced!==!1,r=l=>rr(e,i[l],l,o,t.resolveRange),a=l=>{let d=l.kind==="axis"||l.kind==="majorGridlines"||l.kind==="minorGridlines"||l.kind==="series"&&i[l.seriesIndex]!==void 0&&ct(i[l.seriesIndex].group),f;try{f=dt(e,l)}catch{f=void 0}return{...l.kind==="series"&&r(l.seriesIndex)?{series:r(l.seriesIndex)}:{},...o?sr(e,l,n,h=>je(h,n,e.pictureSources),h=>fn(h,n),!d):{},support:{fill:!d,gradient:!0,pattern:o&&!d,picture:o&&!d&&t.pictures===!0,threeD:o&&!d,text:o&&ke(l),lineDetails:o,effects:o,secondaryAxis:l.kind==="series"&&o&&$e(e,l.seriesIndex)},fill:je(f?.fill,n,e.pictureSources),line:fn(f?.line,n)}},s=l=>{let d=l===void 0?void 0:i[l];if(l!==void 0&&!d)return;let f=d?.group??e.plotArea.groups[0],h=f?.dataLabels,p=d?.series.dataLabels,g=m=>p?.[m]??h?.[m],z={seriesScoped:d!==void 0},A=(m,S)=>{S!==void 0&&(z[m]=S)};A("chartType",f&&Pn(f)),A("showSeriesName",g("showSeriesName")),A("showCategory",g("showCategoryName")),A("showValue",g("showValue")),A("showPercent",g("showPercent")),A("showLegendKey",g("showLegendKey")),A("position",g("position"));let G=d?[d.group]:e.plotArea.groups.filter(m=>m.kind!=="surface");return G.length>0&&(z.positions=G.map(m=>rt(m.element,m.grouping)).reduce((m,S)=>m.filter(E=>S.includes(E)))),z};return{targets:ur(e),textOptions:o,patternPresets:["pct5","pct10","pct25","pct50","horz","vert","ltHorz","cross","diagCross"].map(l=>({value:l,label:{key:`chartFormat.pattern.${l}`,fallback:l}})),element:a,seriesOptions:r,axisOptions:l=>{let d=e.plotArea.axes[l];return d&&pr(d,o)},legendOptions:()=>e.legend&&{...e.legend.position===void 0?{}:{position:e.legend.position},overlay:e.legend.overlay??!1},labelOptions:s}}var be,un,gr=e=>be?.[e]??Be;function vr(){return be?Promise.resolve():un??=import("./format-pane-locales-WSWXKGHZ-JTXM46QG.js").then(e=>{be=e.CHART_FORMAT_STRINGS},e=>{throw un=void 0,e})}function mr(e,t){!be&&e!=="en"&&vr().then(t,()=>{})}var Mn=e=>Te(e,Ut,"en");function Re(e,t){let n=Mn(e);return(i,o,r)=>{let a=t?.(i,o,r);return a&&a!==i?a:gr(n)[i]??Be[i]??i}}var hn=e=>e,yr=class extends ${static editEvent="office-chart-format-edit";static targetEvent="office-chart-format-target";static closeEvent="office-chart-format-close";static controlTags={select:"select",radio:"office-ui-radio",checkbox:"office-ui-checkbox"};static styles=x(xn,lo);static properties={disabled:C};static replayed=["source","pictures","chartSpace","theme","target","translateLabel","locale"];sourceValue;spaceValue;themeValue;picturesValue=!1;targetValue="chartArea";translator=hn;localeValue="en";captions=Re("en");paneTab="fillLine";paneMode="chart";collapsed=new Set;forceSync=!1;hostLabel="";synced=new WeakMap;constructor(){super(),this.disabled=!1}connectedCallback(){let e=this;for(let t of this.constructor.replayed){if(!Object.prototype.hasOwnProperty.call(this,t))continue;let n=e[t];delete e[t],e[t]=n}super.connectedCallback()}get source(){return this.sourceValue}set source(e){this.sourceValue=e,this.spaceValue=void 0,this.requestUpdate("source")}get chartSpace(){return this.spaceValue}set chartSpace(e){this.spaceValue=e,this.sourceValue=e&&br(e,this.themeOptions()),this.requestUpdate("chartSpace")}get pictures(){return this.picturesValue}set pictures(e){this.picturesValue=!!e,this.spaceValue&&(this.chartSpace=this.spaceValue)}get theme(){return this.themeValue}set theme(e){this.themeValue=e,this.spaceValue&&(this.chartSpace=this.spaceValue)}get target(){return this.targetValue}set target(e){this.targetValue=e||"chartArea",this.requestUpdate("target")}get translateLabel(){return this.translator}set translateLabel(e){this.translator=e??hn,this.captions=Re(this.localeValue,this.translator),this.requestUpdate("translateLabel")}get locale(){return this.localeValue}set locale(e){this.localeValue=e||"en",this.captions=Re(this.localeValue,this.translator),mr(Mn(this.localeValue),()=>this.requestUpdate()),this.requestUpdate("locale")}themeOptions(){return{...this.themeValue?{theme:this.themeValue}:{},...this.picturesValue?{pictures:!0}:{}}}statics(){return this.constructor}tr=e=>mn(e,(t,n,i)=>this.captions(t,n,i));label(e,t){return this.tr({key:`chartFormat.${e}`,fallback:t})}model(){let e=this.sourceValue;return e&&or(e,this.targetValue,this.paneTab,this.paneMode)}edit(e,t){let n=this.sourceValue,i=this.model();if(this.disabled||!n||!i){this.refreshValues();return}let o=n.element(i.target);this.commit({target:i.targetKey,field:e,value:t,intent:Fo(o,i.target,e,t)}),this.refreshValues()}commit(e){M(this,this.statics().editEvent,e)}refreshValues(){this.forceSync=!0,this.requestUpdate()}pickTarget(e){this.targetValue=e,this.requestUpdate("target"),M(this,this.statics().targetEvent,{target:e})}requestClose(){M(this,this.statics().closeEvent,void 0)}toggleText(){this.paneMode=this.paneMode==="text"?"chart":"text",this.paneTab=this.paneMode==="text"?"textFill":"fillLine",this.requestUpdate()}onKey=e=>{e.stopPropagation(),e.key==="Escape"&&!e.defaultPrevented&&(e.preventDefault(),this.requestClose())};preview=(e,t,n)=>{let i=CSS.escape(e),o=this.renderRoot.querySelector(`[data-chart-format-field="${i}"] input`);o&&(o.value=String(t)),this.renderRoot.querySelector(`[data-chart-format-slider="${i}"] input`)?.setAttribute("aria-valuetext",n)};section(e,t){let n=!this.collapsed.has(e.id),i=()=>{n?this.collapsed.add(e.id):this.collapsed.delete(e.id),this.requestUpdate()},o=e.slot?c`<slot name=${e.slot}></slot>`:c`${D(e.fields,r=>r.id,r=>po(r,t))}${e.note?c`<p class="note">${this.tr(e.note)}</p>`:v}`;return c`<section data-chart-format-section=${e.id}
			><button type="button" class="section-toggle" aria-expanded=${String(n)} @click=${i}
				>${this.tr(e.title)}</button
			><div class="fields" ?hidden=${!n}>${o}</div></section
		>`}render(){let e=this.model(),t=this.label("close","Close"),n=c`<header
			><h3>${e?this.tr(e.title):""}</h3
			><button
				type="button"
				class="close"
				data-chart-format-close
				aria-label=${t}
				title=${t}
				@click=${()=>this.requestClose()}
				>×</button
			></header
		>`;if(!e)return this.hostLabel="",c`<div class="panel">${n}</div>`;this.paneTab=e.activeTab,this.paneMode=e.mode;let i=this.tr(e.title);this.hostLabel=i;let o=this.statics().controlTags,r=this.tr(e.picker),a=B(o.select),s={tags:o,tr:this.tr,change:(f,h)=>this.edit(f,h),preview:this.preview,locked:this.disabled,autoLabel:this.label("automatic","Auto")},l=this.sourceValue?.textOptions===!1?v:c`<button
						type="button"
						class="text-options"
						data-chart-format-text-options
						aria-pressed=${String(e.mode==="text")}
						title=${e.textOptions?this.label("textOptionsHint","Fill, outline, effects and text box of the text"):this.label("textOptionsNone","This element has no text")}
						?disabled=${this.disabled||!e.textOptions}
						@click=${()=>this.toggleText()}
						>${this.label("textOptions","Text Options")}</button
					>`,d=e.tabs.length?c`<div class="tabs" role="tablist" aria-label=${this.label("tabs","Format categories")}
					>${e.tabs.map(f=>c`<button
								type="button"
								role="tab"
								data-chart-format-tab=${f.id}
								aria-selected=${String(f.id===e.activeTab)}
								tabindex=${f.id===e.activeTab?0:-1}
								@click=${()=>{this.paneTab=f.id,this.requestUpdate()}}
								>${this.tr(f.label)}</button
							>`)}</div
				>`:v;return c`<div
			class="panel"
			data-chart-format-pane
			data-chart-format-mode=${e.mode}
			data-chart-format-target-key=${e.targetKey}
			@keydown=${this.onKey}
			>${n}<div class="options-row"
				><label class="picker"
					><span>${r}</span>${O`<${a}
						data-chart-format-target
						aria-label=${r}
						data-value=${e.targetKey}
						?disabled=${this.disabled}
						@change=${f=>this.pickTarget(f.currentTarget.value)}
					>${e.targets.map(f=>c`<option value=${f.key} .selected=${N(f.key===e.targetKey)}
								>${this.tr(f.label)}</option
							>`)}</${a}>`}</label
				>${l}</div
			>${d}<div class="content" role="tabpanel"
				>${D(e.sections,f=>f.id,f=>this.section(f,s))}</div
			></div
		>`}updated(e){super.updated(e),this.setAttribute("role","complementary"),this.hostLabel?this.setAttribute("aria-label",this.hostLabel):this.removeAttribute("aria-label");let t=this.forceSync;this.forceSync=!1;for(let n of this.renderRoot.querySelectorAll("[data-value]")){let i=n.dataset.value??"",o=n.matches(":focus, :focus-within")&&n.value!==(this.synced.get(n)??i);n.value!==i&&(t||!o)&&(n.value=i),this.synced.set(n,i)}}},$s=k("office-ui-chart-format-pane",()=>yr,[Oi,Le]),wr="(max-height: 500px)";function kr(e,t){return t??e}var xr=class{controller;ribbon;load;constructor(e,t=()=>import("./ribbon-tab-cue-GPHQ3I27-2IIHNN5A.js")){this.ribbon=e,this.load=t}ensure(){if(this.controller||!this.ribbon.hasAttribute("overflow-label"))return;let e=this.controller=new AbortController,{signal:t}=e;this.load().then(({wireRibbonTabCue:n})=>{t.aborted||t.addEventListener("abort",n(this.ribbon),{once:!0})},()=>{this.controller===e&&(this.controller=void 0)})}stop(){this.controller?.abort(),this.controller=void 0}};function $r(e){return e.map(t=>({id:t.id,label:t.label,contextual:t.contextual===!0,...t.keytip?{keytip:t.keytip}:{},...t.title?{title:t.title}:{}}))}function Cr(e){return e.map(t=>{let n=t.dataset.ribbonTab;return t.setAttribute("role","tabpanel"),t.setAttribute("aria-label",t.dataset.label??n),{id:n,label:t.dataset.label??n,contextual:t.dataset.contextual!==void 0,...t.dataset.tabKeytip?{keytip:t.dataset.tabKeytip,...t.id?{keytipPanel:t.id}:{}}:{}}})}function Ar(e,t,n){if(n==="Home")return e[0];if(n==="End")return e.at(-1);let i={ArrowRight:1,ArrowLeft:-1}[n];return i?e[(t+i+e.length)%e.length]:void 0}function Sr(e){let t=e?.parentElement;if(!e||!t||t.scrollWidth<=t.clientWidth)return;let n=e.getBoundingClientRect(),i=t.getBoundingClientRect();n.left<i.left?t.scrollLeft-=i.left-n.left:n.right>i.right&&(t.scrollLeft+=n.right-i.right)}var Tr=`:host {
	display: block;
	min-width: 0;
}
.head {
	display: flex;
	align-items: stretch;
	min-width: 0;
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.file {
	flex: none;
	min-height: var(--office-ribbon-tab-height);
	margin: 0 var(--office-space-1) 0 0;
	padding: var(--office-space-1-5) var(--office-space-4);
	border: 0;
	border-radius: 0;
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	font: inherit;
	font-size: var(--office-font-size);
	cursor: pointer;
}
.file:hover {
	background: var(--office-accent-hover);
}
.file[hidden] {
	display: none;
}
[role='tablist'] {
	display: flex;
	flex: 0 1 auto;
	align-items: stretch;
	min-width: 0;
	overflow-x: auto;
	scrollbar-width: none;
	scroll-snap-type: x proximity;
	scroll-padding-inline: var(--office-space-4);
	overscroll-behavior-x: contain;
	-webkit-overflow-scrolling: touch;
}
[role='tablist']::-webkit-scrollbar {
	display: none;
}
[role='tab'] {
	scroll-snap-align: start;
	position: relative;
	flex: none;
	min-height: var(--office-ribbon-tab-height);
	padding: var(--office-space-1-5) var(--office-space-3);
	border: 0;
	border-radius: 0;
	background: transparent;
	color: var(--office-muted-foreground);
	font: inherit;
	font-size: var(--office-font-size);
	cursor: pointer;
}
[role='tab']:hover {
	color: var(--office-foreground);
	background: var(--office-surface);
}
/*
 * When the tabs do not fit (a phone, or a host's add-in tabs) the strip scrolls: the edge with more
 * tabs fades out and the chevron in the end slot pages through them (ribbon-tab-cue.ts sets the
 * attributes). A tab under the fade stays focusable; the arrow keys scroll it into view. The fade is
 * as wide as the chevron (a target); a mask reads only alpha, so its opaque stop is plain black.
 */
:host([data-tabs-end]) [role='tablist'] {
	mask-image: linear-gradient(to right, black calc(100% - var(--office-target-size)), transparent);
}
:host([data-tabs-start]) [role='tablist'] {
	mask-image: linear-gradient(to left, black calc(100% - var(--office-target-size)), transparent);
}
:host([data-tabs-start][data-tabs-end]) [role='tablist'] {
	mask-image: linear-gradient(
		to right,
		transparent,
		black var(--office-target-size),
		black calc(100% - var(--office-target-size)),
		transparent
	);
}
[role='tab'][aria-selected='true'] {
	color: var(--office-accent-ink);
}
[role='tab'][aria-selected='true']::after {
	content: '';
	position: absolute;
	inset: auto 0 0;
	height: var(--office-tab-indicator-width);
	background: var(--office-accent);
}
[role='tab'][data-contextual],
[role='tab'][data-contextual][aria-selected='true'] {
	color: var(--office-ribbon-contextual);
}
[role='tab'][data-contextual][aria-selected='true']::after {
	background: var(--office-ribbon-contextual);
}
[role='tab']:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
/* The File tab is filled with the accent, and \`--office-ring\` is a shade of the accent: the ring
   was drawn in the colour it sat on, so focus showed nothing at all. */
.file:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring-on-accent);
	outline-offset: calc(-1 * var(--office-focus-width));
}
slot[name='end'] {
	display: flex;
	flex: none;
}
::slotted(.tab-scroll-more) {
	flex: none;
	align-self: center;
	inline-size: var(--office-target-size);
	block-size: var(--office-target-size);
	margin-inline: var(--office-space-1);
	padding: 0;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
	font-size: var(--office-font-size-lg);
	cursor: pointer;
}
::slotted(.tab-scroll-more[hidden]) {
	display: none;
}
::slotted(.tab-scroll-more:focus-visible) {
	outline: var(--office-focus-width) solid var(--office-ring);
}
::slotted([slot='search']) {
	align-self: center;
}
/* The auto start margin keeps the actions, and the collapse button after them, at the right end of
   the tab row even while the slot is empty. */
slot[name='actions'] {
	display: flex;
	flex: none;
	align-items: center;
	gap: var(--office-space-1);
	margin-inline: auto var(--office-space-1);
}

.collapse {
	flex: none;
	align-self: center;
	width: var(--office-target-size);
	height: var(--office-target-size);
	margin-inline: 0 var(--office-space-1);
	padding: 0;
	border: 0;
	border-radius: var(--office-radius-sm);
	background: none;
	color: var(--office-muted-foreground);
	cursor: pointer;
}
.collapse[hidden] {
	display: none;
}
.collapse:hover {
	background: var(--office-surface);
}
.collapse:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
}
.collapse .glyph {
	width: var(--office-icon-size);
	height: var(--office-icon-size);
	fill: none;
	stroke: currentColor;
	stroke-width: 1.5;
	transform: rotate(90deg);
}
.collapse[aria-pressed='true'] .glyph {
	transform: rotate(-90deg);
}
:host([collapsed][peek]) {
	position: relative;
}
:host([collapsed][peek]) ::slotted([data-ribbon-tab]:not([hidden])) {
	position: absolute;
	inset: 100% 0 auto;
	z-index: 60;
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-background);
	box-shadow: var(--office-shadow);
}

@media (max-width: 760px), (pointer: coarse) {
	.file,
	[role='tab'] {
		min-height: var(--office-target-size-touch);
	}
	[role='tab'] {
		min-width: var(--office-target-size-touch);
	}
}
@media (pointer: coarse) {
	.collapse {
		width: var(--office-target-size-touch);
		height: var(--office-target-size-touch);
	}
}
@media (max-width: 760px), (pointer: coarse) {
	.file {
		min-width: var(--office-ribbon-file-min-width);
	}
}
/* A phone portrait row cannot hold the tabs and the actions: the tabs keep the first row (File, a
   scrolling tab strip and its chevron) and the actions wrap under them. The strip has no basis, so
   the chevron never wraps onto a row of its own; the zero-height break ends the first row. */
@media (max-width: 520px) {
	.head {
		flex-wrap: wrap;
	}
	.head::after {
		content: '';
		order: 1;
		flex-basis: 100%;
	}
	[role='tablist'] {
		flex: 1 1 0;
	}
	slot[name='actions'] {
		order: 2;
	}
	.collapse {
		order: 3;
	}
}
@media (forced-colors: active) {
	.file {
		border: var(--office-border-width) solid ButtonText;
	}
	[role='tab'][aria-selected='true'],
	[role='tab'][data-contextual][aria-selected='true'] {
		color: CanvasText;
	}
	[role='tab'][aria-selected='true']::after,
	[role='tab'][data-contextual][aria-selected='true']::after {
		background: Highlight;
	}
}
`,Er=class extends ${static styles=x(Tr);static properties={selected:{type:String,noAccessor:!0},label:{type:String},fileLabel:{attribute:"file-label",type:String},noFile:{attribute:"no-file",...C},fileExpanded:{attribute:"file-expanded",type:String},fileKeytip:{attribute:"file-keytip",type:String},collapsible:C,collapsed:C,peek:C,collapseLabel:{attribute:"collapse-label",type:String},items:{attribute:!1},tabs:{state:!0}};tabCue=new xr(this);chosen=null;constructor(){super(),this.label=null,this.fileLabel=null,this.noFile=!1,this.fileExpanded=null,this.fileKeytip=null,this.collapsible=!1,this.collapsed=!1,this.peek=!1,this.collapseLabel=null,this.items=null,this.tabs=[]}get selected(){if(this.items)return this.items.some(n=>n.id===this.chosen)?this.chosen??"":"";let e=this.shown();return e.find(n=>n.dataset.ribbonTab===this.chosen)?.dataset.ribbonTab??e[0]?.dataset.ribbonTab??""}set selected(e){this.chosen=e,this.reflectAttribute("selected",e,{}),this.requestUpdate("selected")}focusFile(){let e=this.fileButton();e?e.focus():this.focusTab()}focusTab(){this.renderRoot.querySelector('[role="tab"][aria-selected="true"]')?.focus()}tabButton(e){return this.renderRoot.querySelector(`[role="tab"][data-tab="${e}"]`)}fileButton(){return this.noFile?null:this.renderRoot.querySelector(".file")}setTabHidden(e,t,n){let i=this.panels().find(r=>r.dataset.ribbonTab===e);if(!i)return;let o=new Set((i.dataset.tabHiddenBy??"").split(" ").filter(Boolean));n?o.add(t):o.delete(t),o.size?i.dataset.tabHiddenBy=[...o].join(" "):delete i.dataset.tabHiddenBy,i.toggleAttribute("data-tab-hidden",o.size>0)}panels(){return[...this.children].filter(e=>e instanceof HTMLElement&&!!e.dataset.ribbonTab)}shown(){return this.panels().filter(e=>e.dataset.tabHidden===void 0)}build(){this.tabs=this.items?$r(this.items):Cr(this.shown())}userCollapsed;shortQuery;applyAuto=()=>{if(!this.collapsible)return;let e=kr(this.shortQuery?.matches??!1,this.userCollapsed);e!==this.collapsed&&(this.collapsed=e,this.peek=!1)};setCollapsed(e){this.userCollapsed=e,e!==this.collapsed&&(this.collapsed=e,this.peek=!1,this.fire("office-ribbon-collapse",{collapsed:e}))}onOutside=e=>{e.composedPath().includes(this)||(this.peek=!1)};onTabDoubleClick(e){this.collapsible&&e.target.closest?.('[role="tab"]')&&this.setCollapsed(!this.collapsed)}onPanelClick(e){if(!this.collapsed||!this.peek)return;let t=e.target.closest?.("button");t&&!t.hasAttribute("aria-haspopup")&&!t.closest('[role="tablist"]')&&(this.peek=!1)}willUpdate(e){if(e.has("items")&&this.build(),e.has("collapsible")&&this.applyAuto(),e.has("peek")){let t=this.ownerDocument;this.peek?t.addEventListener("pointerdown",this.onOutside,!0):t.removeEventListener("pointerdown",this.onOutside,!0)}}choose(e){this.collapsible&&this.collapsed&&(this.peek=!0),!(e===this.selected&&!this.items)&&this.fire("office-ribbon-select",{tab:e},!0)&&(this.selected=e)}onTabClick(e){let t=e.target.closest?.('[role="tab"]');t&&this.choose(t.dataset.tab)}onHostKey=e=>{this.collapsible&&e.key==="F1"&&e.ctrlKey?(e.preventDefault(),this.setCollapsed(!this.collapsed)):e.key==="Escape"&&this.peek&&(this.peek=!1)};onKey(e){let t=[...this.renderRoot.querySelectorAll('[role="tab"]')],n=e.target.closest?.('[role="tab"]'),i=n?t.indexOf(n):t.findIndex(a=>a.dataset.tab===this.selected),o=Ar(t,i,e.key);if(!o)return;e.preventDefault();let r=o.dataset.tab;this.items?.some(a=>a.id===r&&a.activateOnFocus===!1)||this.choose(r),this.items?o.focus():this.focusTab()}watcher;connectedCallback(){this.build(),super.connectedCallback(),this.addEventListener("keydown",this.onHostKey),this.shortQuery=this.ownerDocument.defaultView?.matchMedia?.(wr),this.shortQuery?.addEventListener("change",this.applyAuto),this.tabCue.ensure(),this.applyAuto();let e=this.ownerDocument.defaultView?.MutationObserver;this.watcher=e?new e(()=>this.build()):void 0,this.watcher?.observe(this,{attributes:!0,subtree:!0,attributeFilter:["data-tab-hidden","data-label"]})}disconnectedCallback(){super.disconnectedCallback(),this.removeEventListener("keydown",this.onHostKey),this.watcher?.disconnect(),this.tabCue.stop(),this.shortQuery?.removeEventListener("change",this.applyAuto),this.ownerDocument.removeEventListener("pointerdown",this.onOutside,!0),this.watcher=void 0}revealed;updated(){let e=this.selected;this.isConnected&&this.tabCue.ensure();let t=this.collapsed&&!this.peek;if(!this.items)for(let n of this.panels())n.hidden=t||n.dataset.ribbonTab!==e;this.revealed?.selected===e&&this.revealed.tabs===this.tabs||(this.revealed={selected:e,tabs:this.tabs},Sr(this.tabButton(e)))}render(){let e=this.selected;return c`
			<div class="head" part="head">
				<slot name="quick-access"></slot>
				<button
					class="file"
					part="file"
					type="button"
					aria-haspopup="dialog"
					aria-expanded=${String(this.fileExpanded==="true")}
					data-keytip=${w(this.noFile?void 0:this.fileKeytip??void 0)}
					?hidden=${y(this.noFile)}
					@click=${()=>this.fire("office-ribbon-file",{})}
					>${this.fileLabel??"File"}</button
				>
				<div
					role="tablist"
					part="tabs"
					aria-label=${this.label??"Ribbon"}
					@click=${this.onTabClick}
					@keydown=${this.onKey}
					@dblclick=${this.onTabDoubleClick}
				>
					${this.tabs.map(t=>c`<button
								type="button"
								role="tab"
								id="tab-${t.id}"
								data-tab=${t.id}
								data-contextual=${w(t.contextual?"":void 0)}
								data-keytip=${w(t.keytip)}
								data-keytip-panel=${w(t.keytipPanel)}
								title=${w(t.title)}
								aria-selected=${String(t.id===e)}
								tabindex=${t.id===e?0:-1}
								>${t.label}</button
							>`)}
				</div>
				<slot name="search"></slot>
				<slot name="end"></slot>
				<slot name="actions" part="actions"></slot>
				<button
					class="collapse"
					part="collapse"
					type="button"
					aria-pressed=${String(this.collapsed)}
					aria-label=${this.collapseLabel??"Collapse the ribbon"}
					title=${this.collapseLabel??"Collapse the ribbon"}
					?hidden=${!this.collapsible}
					@click=${()=>this.setCollapsed(!this.collapsed)}
				>
					${L("chevronLeft","glyph")}
				</button>
			</div>
			<slot @slotchange=${this.build} @click=${this.onPanelClick}></slot>
		`}},Cs=k("office-ui-ribbon",()=>Er),zr=`:host {
	display: inline-flex;
	flex: none;
	align-items: center;
	gap: var(--office-space-1-5);
	padding-inline-start: var(--office-space-2);
	color: var(--office-foreground);
	font: inherit;
	font-size: var(--office-font-size);
}
[hidden] {
	display: none !important;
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
.glyph:not([data-painted]) {
	display: none;
}
.mode {
	position: relative;
	display: inline-flex;
	align-items: center;
	height: var(--office-control-height-md);
}
.mode > .glyph {
	position: absolute;
	inset-inline-start: var(--office-space-2);
	pointer-events: none;
}
.mode-select {
	height: var(--office-control-height-md);
	padding: 0 var(--office-space-1-5) 0 calc(var(--office-space-2) * 2 + var(--office-icon-size-md));
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
	cursor: pointer;
}
button {
	position: relative;
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1-5);
	height: var(--office-control-height-md);
	padding: 0 var(--office-space-2-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: transparent;
	color: var(--office-foreground);
	font: inherit;
	white-space: nowrap;
	cursor: pointer;
}
.comments:hover {
	background: var(--office-surface);
}
.comments[aria-pressed='true'] {
	background: var(--office-selected);
}
.badge {
	min-width: var(--office-space-4);
	padding: 0 var(--office-space-1);
	border-radius: var(--office-radius-full);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	font-size: var(--office-font-size-2xs);
	line-height: var(--office-space-4);
	text-align: center;
}
.share {
	padding: 0 var(--office-space-3);
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
.share:hover,
.share[aria-pressed='true'] {
	/* Darkened here rather than read from --office-accent-hover, which resolves where the theme
	   is installed and so would miss a product's own accent. */
	filter: brightness(0.88);
}
.mode-select:focus-visible,
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
/* Narrow windows keep the icons and drop the labels, as Office's simplified layout does. */
@media (max-width: 900px) {
	.label {
		display: none;
	}
	button {
		padding: 0 var(--office-space-1-5);
	}
}

/* Forced colours: selected, current and pressed states keep a system highlight. */
@media (forced-colors: active) {
	.comments[aria-pressed='true'] {
		forced-color-adjust: none;
		border-color: Highlight;
		background: Highlight;
		color: HighlightText;
	}
}
`,Lr=class extends ${static modeEvent="office-ribbon-mode";static commentsEvent="office-ribbon-comments";static shareEvent="office-ribbon-share";static styles=x(zr);static properties={modes:{attribute:!1},mode:{type:String},modeLabel:{attribute:"mode-label",type:String},commentsLabel:{attribute:"comments-label",type:String},commentsTitle:{attribute:"comments-title",type:String},commentsPressed:{attribute:"comments-pressed",...C},commentsCount:{attribute:"comments-count",type:Number},noComments:{attribute:"no-comments",...C},shareLabel:{attribute:"share-label",type:String},shareTitle:{attribute:"share-title",type:String},sharePressed:{attribute:"share-pressed",...C},noShare:{attribute:"no-share",...C}};constructor(){super(),this.modes=[],this.mode="",this.modeLabel="Editing mode",this.commentsLabel="Comments",this.commentsTitle=null,this.commentsPressed=!1,this.commentsCount=0,this.noComments=!1,this.shareLabel="Share",this.shareTitle=null,this.sharePressed=!1,this.noShare=!1}control(e){return this.renderRoot.querySelector(`[part="${e}"]`)}onMode(e){e.stopPropagation();let t=e.target,n=t.value;t.value=this.mode,n!==this.mode&&this.fire(this.events().modeEvent,{mode:n})}events(){return this.constructor}updated(){let e=this.control("mode-select");e&&e.value!==this.mode&&(e.value=this.mode)}render(){let e=this.modes??[],t=Number(this.commentsCount)||0,n=this.commentsTitle??this.commentsLabel,i=this.shareTitle??this.shareLabel;return c`<label class="mode" part="mode" ?hidden=${e.length===0}>${L("pencil","glyph")}<select class="mode-select" part="mode-select" aria-label=${this.modeLabel} title=${this.modeLabel} @change=${this.onMode}>${e.map(o=>c`<option value=${o.value} ?selected=${o.value===this.mode}>${o.label}</option>`)}</select></label><button class="comments" part="comments" type="button" aria-label=${this.commentsLabel} title=${t>0?`${n} (${t})`:n} aria-pressed=${String(y(this.commentsPressed))} ?hidden=${y(this.noComments)} @click=${()=>this.fire(this.events().commentsEvent,{})}>${L("message","glyph")}<span class="label">${this.commentsLabel}</span>${t>0?c`<span class="badge" aria-hidden="true">${t}</span>`:""}</button><button class="share" part="share" type="button" aria-label=${this.shareLabel} title=${i} aria-pressed=${String(y(this.sharePressed))} ?hidden=${y(this.noShare)} @click=${()=>this.fire(this.events().shareEvent,{})}>${L("share","glyph")}<span class="label">${this.shareLabel}</span></button>`}},As=k("office-ui-ribbon-actions",()=>Lr),Br=`/* Fill the ribbon row as a group does, so a group's caption keeps its place inside a section. */
:host {
	display: inline-flex;
	align-self: stretch;
	align-items: stretch;
}
::slotted(*) {
	flex: none;
}
`,Dr={display:"flex",flexDirection:"column",gap:ie("--office-space-0")};function pn(e,t,n){n===void 0?e.removeAttribute(t):e.setAttribute(t,String(n))}function Fr(e,t,n){e.setAttribute(n,t.id),e.setAttribute("label",t.label),e.setAttribute("title",t.title??t.label),e.setAttribute("icon",t.icon),t.badge?e.setAttribute("badge",String(t.badge)):e.removeAttribute("badge"),t.size&&e.setAttribute("size",t.size);for(let i of["disabled","active","compact","hidden","caret"])e.toggleAttribute(i,t[i]===!0);pn(e,"pressed",t.pressed),pn(e,"expanded",t.expanded)}var Or=class extends ${static styles=x(Br);static groupTag="office-ui-ribbon-group";static commandTag="office-ui-button";static groupIdAttribute="data-ribbon-group";static commandIdAttribute="command";#t=[];#e=new Map;#n=new Map;render(){return c`<slot></slot>`}get groups(){return this.#t}set groups(e){this.#t=e??[],this.#i()}connectedCallback(){super.connectedCallback(),this.#i()}#i(){let e=this.constructor,t=this.ownerDocument,n=this.#t,i=new Set(n.map(r=>r.id)),o=new Set(n.flatMap(r=>r.commands.map(a=>a.id)));for(let[r,a]of this.#n)o.has(r)||(a.remove(),this.#n.delete(r));for(let[r,a]of this.#e)i.has(r)||(a.el.remove(),this.#e.delete(r));for(let[r,a]of n.entries()){let s=this.#e.get(a.id);s||(s={el:t.createElement(e.groupTag),columns:new Map},this.#e.set(a.id,s)),s.el.setAttribute(e.groupIdAttribute,a.id),s.el.setAttribute("label",a.label),this.children[r]!==s.el&&this.insertBefore(s.el,this.children[r]??null);let l=new Map;for(let d of a.commands){let f=s.el;if(d.column!==void 0){let g=s.columns.get(d.column);g||(g=t.createElement("div"),Object.assign(g.style,Dr),s.columns.set(d.column,g),s.el.append(g)),f=g}let h=this.#n.get(d.id);h||(h=t.createElement(e.commandTag),this.#n.set(d.id,h)),Fr(h,d,e.commandIdAttribute);let p=l.get(f)??0;f.children[p]!==h&&f.insertBefore(h,f.children[p]??null),l.set(f,p+1)}}}},Ss=k("office-ui-ribbon-section",()=>Or,[Rt,Mt]),Pr=`/* Switch metrics are tokens so a host (a title bar) can size it: --office-switch-width, -height,
 * -border-width, -knob-size, -knob-offset, -knob-travel, -track, -track-on, -thumb, -thumb-on. */
:host {
	--_w: var(--office-switch-width);
	--_h: var(--office-switch-height);
	--_b: var(--office-switch-border-width);
	--_k: var(--office-switch-knob-size);
	--_o: var(--office-switch-knob-offset);
	display: inline-block;
	box-sizing: border-box;
	position: relative;
	width: var(--_w);
	height: var(--_h);
	flex: none;
	border: var(--_b) solid var(--office-switch-border);
	border-radius: var(--office-radius-full);
	background: var(--office-switch-track);
	cursor: pointer;
	vertical-align: middle;
	touch-action: manipulation;
	transition: background-color var(--office-duration);
}
.knob {
	display: block;
	position: absolute;
	top: calc((var(--_h) - 2 * var(--_b) - var(--_k)) / 2);
	left: var(--_o);
	width: var(--_k);
	height: var(--_k);
	border-radius: 50%;
	background: var(--office-switch-thumb);
	box-shadow: var(--office-shadow-sm);
	transition: transform var(--office-duration);
}
:host([checked]) {
	border-color: var(--office-switch-track-on);
	background: var(--office-switch-track-on);
}
:host([checked]) .knob {
	transform: translateX(
		var(--office-switch-knob-travel, calc(var(--_w) - var(--_k) - 2 * var(--_o) - 2 * var(--_b)))
	);
	background: var(--office-switch-thumb-on);
}
:host(:focus-visible) {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
:host([disabled]) {
	opacity: 0.5;
	cursor: not-allowed;
}
svg {
	display: none;
}

@media (pointer: coarse), (max-width: 767px) {
	:host {
		--_w: var(--office-switch-width-touch);
		--_h: var(--office-switch-height-touch);
		--_k: var(--office-switch-knob-size-touch);
	}
}
@media (forced-colors: active) {
	:host {
		border-color: CanvasText;
		background: Canvas;
		forced-color-adjust: none;
	}
	.knob {
		background: CanvasText;
	}
	:host([checked]) {
		border-color: Highlight;
		background: Highlight;
	}
	:host([checked]) .knob {
		background: HighlightText;
	}
}
`,Mr=class extends Pt{static styles=x(Pr);semantics="switch";render(){return c`${this.renderCheck()}<span class="knob" part="knob"></span>`}},Rr=k("office-ui-switch",()=>Mr),Ur={x:0,y:0,label:"",items:[]};function K(e,t,n){let i=e.length;for(let o=1;o<=i;o+=1){let r=((t+n*o)%i+i)%i;if(!e[r]?.disabled)return r}return-1}function qr(e,t,n){let i=n.toLowerCase(),o=[...i].every(a=>a===i[0]),r=o?i[0]:i;for(let a=o?1:0;a<=e.length;a+=1){let s=(t+a+e.length)%e.length,l=e[s];if(l&&!l.disabled&&l.label.trim().toLowerCase().startsWith(r??""))return s}return-1}function bn(e){let t=e.margin??8,n=e.viewportWidth-e.width-t,i=e.viewportHeight-e.height-t;return{left:Math.max(t,e.width>0?Math.min(e.x,n):e.x),top:Math.max(t,e.height>0?Math.min(e.y,i):e.y)}}var Ir=`:host {
	display: contents;
}
:host([data-controlled]) {
	display: block;
	position: fixed;
	z-index: var(--office-z-popover);
	color: var(--office-popover-foreground);
	font: var(--office-font-size-sm) / var(--office-line-height) var(--office-font);
}
:host([data-controlled][hidden]) {
	display: none;
}

/* Children mode: a popover panel around the slotted menu items. */
.panel {
	position: fixed;
	inset: auto;
	margin: 0;
	min-width: var(--office-context-menu-min-width);
	padding: var(--office-space-1);
	box-sizing: border-box;
	background: var(--office-background);
	color: var(--office-foreground);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--_office-look-menu-radius, var(--office-radius));
	box-shadow: var(--_office-look-menu-shadow, var(--office-shadow));
	font-family: var(--office-font);
}
.panel[hidden] {
	display: none;
}

/* Controlled mode: the host is the fixed box; rows are drawn here from \`state\`. */
.menu {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	min-width: var(--office-menu-min-width);
	max-height: calc(100vh - 2 * var(--office-space-2));
	overflow-y: auto;
	padding: var(--office-space-1-5) 0;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: inherit;
	box-shadow: var(--office-shadow-lg);
	-webkit-user-select: none;
	user-select: none;
}
.menu:focus {
	outline: none;
}
.item {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
	width: 100%;
	min-height: var(--office-field-height);
	padding: var(--office-space-1-5) var(--office-space-3);
	border: 0;
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: start;
	white-space: nowrap;
	cursor: pointer;
}
.item:hover:not(:disabled),
.item:focus:not(:disabled) {
	background: var(--office-selected);
	outline: none;
}
.item:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.item:disabled {
	opacity: 0.45;
	cursor: default;
}
.item.danger {
	color: var(--office-danger);
}
.item svg {
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	flex: none;
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.check {
	flex: none;
	width: var(--office-icon-size);
	text-align: center;
}
.shortcut {
	margin-inline-start: auto;
	padding-inline-start: var(--office-space-4);
	color: var(--office-muted-foreground);
}
.separator {
	height: var(--office-border-width);
	margin: var(--office-space-1) 0;
	background: var(--office-border);
}
.heading {
	padding: var(--office-space-1-5) var(--office-space-3) var(--office-space-0);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
	font-weight: var(--office-font-weight-bold);
	letter-spacing: 0.06em;
	text-transform: uppercase;
}

@media (pointer: coarse) {
	.item {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.panel,
	.menu {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
		box-shadow: none;
	}
	.item,
	.item.danger {
		color: CanvasText;
	}
	.item:disabled {
		color: GrayText;
		opacity: 1;
	}
	.item:hover:not(:disabled),
	.item:focus:not(:disabled) {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	.separator {
		background: CanvasText;
	}
	.heading {
		color: CanvasText;
	}
}
`,_r="office-ui-menu-item:not([disabled]):not([hidden])",Hr=700,J=new WeakMap,Nr=(e,t)=>JSON.stringify(e)!==JSON.stringify(t),jr=class extends ${static requestEvent="office-menu-request";static closeEvent="office-menu-close";static markerPattern=/^data-[a-z0-9-]+$/;static styles=x(Ir);static properties={label:{type:String},open:{attribute:"data-open",...C}};model=Ur;controlled=!1;returnFocus=null;outside;active=-1;focused=!1;query="";queryTimer;markers=[];listening=!1;opener=null;constructor(){super(),this.label=null,this.open=!1,this.addEventListener("office-command",()=>this.close())}get panel(){return this.renderRoot.querySelector(".panel")}get rows(){return[...this.renderRoot.querySelectorAll(".item")]}config(){return this.constructor}connectedCallback(){let e=this.hasUpdated;this.controlled&&(this.opener=this.deepActive()),super.connectedCallback(),this.controlled&&e&&this.settle()}disconnectedCallback(){if(super.disconnectedCallback(),this.close(),!this.controlled)return;this.stopListening(),clearTimeout(this.queryTimer),this.focused=!1;let e=this.opener;this.opener=null;let t=this.ownerDocument.activeElement;e?.isConnected&&(!t||t===this.ownerDocument.body)&&e.focus({preventScroll:!0})}typeAhead(e,t,n){return this.query+=n,clearTimeout(this.queryTimer),this.queryTimer=setTimeout(()=>this.query="",Hr),qr(e,t,this.query)}isTypeAhead(e){return e.key.length===1&&e.key!==" "&&!e.ctrlKey&&!e.metaKey&&!e.altKey}items(){return[...this.querySelectorAll(_r)]}openAt(e,t,n=this.deepActive()){let i=this.ownerDocument,o=this.panel;if(!o)return;this.returnFocus=n,o.hasAttribute("popover")?this.open||o.showPopover?.():(this.outside??=l=>{l.composedPath().includes(this)||this.close()},i.addEventListener("pointerdown",this.outside,!0)),this.open=!0;let r=i.defaultView,{left:a,top:s}=bn({x:e,y:t,width:o.offsetWidth,height:o.offsetHeight,viewportWidth:r?.innerWidth??e,viewportHeight:r?.innerHeight??t,margin:4});o.style.left=`${Math.round(a)}px`,o.style.top=`${Math.round(s)}px`,this.items()[0]?.focus()}close(){if(!this.open)return;let e=this.panel;if(e?.hasAttribute("popover"))try{e.hidePopover?.()}catch{}this.closed(!0)}closed(e){this.open&&(this.open=!1,this.outside&&this.ownerDocument.removeEventListener("pointerdown",this.outside,!0),e&&this.returnFocus?.focus?.(),this.returnFocus=null)}onChildKey(e){let t=this.items(),n=t.findIndex(o=>o===e.target||o.contains(e.target)),i=o=>{e.preventDefault(),t[(o+t.length)%t.length]?.focus()};if(e.key==="ArrowDown")i(n+1);else if(e.key==="ArrowUp")i(n-1);else if(e.key==="Home")i(0);else if(e.key==="End")i(t.length-1);else if(e.key==="Escape"||e.key==="Tab")e.key==="Escape"&&e.preventDefault(),this.close();else if(this.isTypeAhead(e)){let o=t.map(a=>({label:a.getAttribute("label")??a.textContent??""})),r=this.typeAhead(o,n,e.key);r>=0&&i(r)}}get state(){return this.model}set state(e){let t=this.model;this.model=e,this.controlled||(this.controlled=!0,this.toggleAttribute("data-controlled",!0),this.isConnected&&(this.opener=this.deepActive())),Nr(e,t)&&this.requestUpdate("state",t)}deepActive(){let e=this.ownerDocument.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e instanceof HTMLElement&&e!==this.ownerDocument.body?e:null}willUpdate(e){if(this.controlled&&e.has("state")){let{items:t,markers:n,zIndex:i}=this.model;this.toggleAttribute("hidden",t.length===0),this.applyMarkers(n??[]),this.hostWrite(()=>{i!==void 0?this.style.zIndex=String(i):this.style.removeProperty("z-index")});let o=t[this.active];this.active=o&&!o.disabled?this.active:K(t,-1,1)}}updated(e){this.controlled&&e.has("state")&&this.settle()}settle(){let{items:e,autoFocus:t}=this.model;if(e.length===0){this.stopListening(),this.focused=!1;return}this.isConnected&&(this.place(),this.listen(),!this.focused&&t!==!1?(this.focused=!0,this.focusRow(K(e,-1,1))):this.focused&&this.active>=0&&this.rows[this.active]?.focus({preventScroll:!0}))}applyMarkers(e){for(let n of this.markers)this.removeAttribute(n);let t=this.config().markerPattern;this.markers=e.filter(n=>t.test(n));for(let n of this.markers)this.setAttribute(n,"true")}place(){let e=this.ownerDocument.defaultView;this.style.left=`${this.model.x}px`,this.style.top=`${this.model.y}px`;let t=this.getBoundingClientRect(),{left:n,top:i}=bn({x:this.model.x,y:this.model.y,width:t.width,height:t.height,viewportWidth:e?.innerWidth??t.right,viewportHeight:e?.innerHeight??t.bottom});this.style.left=`${n}px`,this.style.top=`${i}px`}focusRow(e){if(e<0)return;this.active=e;let t=this.rows;t.forEach((n,i)=>n.tabIndex=i===e?0:-1),t[e]?.focus({preventScroll:!0})}onRowKey(e){let t=this.model.items,n=-2;e.key==="ArrowDown"?n=K(t,this.active,1):e.key==="ArrowUp"?n=K(t,this.active,-1):e.key==="Home"?n=K(t,-1,1):e.key==="End"?n=K(t,t.length,-1):this.isTypeAhead(e)&&(n=this.typeAhead(t,this.active,e.key)),n!==-2&&(e.preventDefault(),this.focusRow(n))}onRowOver(e){let t=e.target?.closest("button"),n=t?this.rows.indexOf(t):-1;n>=0&&!t?.disabled&&n!==this.active&&this.focusRow(n)}dismiss(e){this.fire(this.config().closeEvent,{reason:e})}onDocumentKey=e=>{J.get(this.ownerDocument)?.at(-1)===this&&(e.key==="Escape"?(e.preventDefault(),e.stopPropagation(),this.dismiss("escape")):e.key==="Tab"&&this.dismiss("tab"))};onDocumentPointer=e=>{e.composedPath().includes(this)||this.dismiss("outside")};listen(){if(this.listening)return;this.listening=!0;let e=this.ownerDocument;J.set(e,[...J.get(e)??[],this]),e.addEventListener("keydown",this.onDocumentKey,!0),e.addEventListener("pointerdown",this.onDocumentPointer,!0)}stopListening(){if(!this.listening)return;this.listening=!1;let e=this.ownerDocument;J.set(e,(J.get(e)??[]).filter(t=>t!==this)),e.removeEventListener("keydown",this.onDocumentKey,!0),e.removeEventListener("pointerdown",this.onDocumentPointer,!0)}row(e,t){let n=e.checked!==void 0;return c`<button
			type="button"
			class=${e.danger?"item danger":"item"}
			data-item-id=${e.id}
			title=${w(e.title)}
			aria-keyshortcuts=${w(e.shortcut)}
			role=${n?"menuitemcheckbox":"menuitem"}
			aria-checked=${w(n?String(e.checked):void 0)}
			aria-disabled=${w(e.disabled?"true":void 0)}
			tabindex=${t===this.active?0:-1}
			?disabled=${!!e.disabled}
			@click=${()=>this.fire(this.config().requestEvent,{id:e.id})}
			>${n?c`<span class="check" aria-hidden="true">${e.checked?"\u2713":""}</span>`:""}${e.icon?L(e.icon,"icon"):""}${e.label}${e.shortcut?c`<span class="shortcut" aria-hidden="true">${e.shortcut}</span>`:""}</button
		>`}rowTemplates(){let e=[],t,n=()=>{t&&(e.push(c`<div role="group" aria-label=${t.heading}>
					<div class="heading" aria-hidden="true">${t.heading}</div>${t.rows}</div
				>`),t=void 0)};return this.model.items.forEach((i,o)=>{(i.separatorBefore||i.heading)&&n(),i.separatorBefore&&e.push(c`<div class="separator" role="separator"></div>`),i.heading&&(t={heading:i.heading,rows:[]}),(t?t.rows:e).push(this.row(i,o))}),n(),e}render(){if(this.controlled)return c`
				<div
					class="menu"
					role="menu"
					aria-orientation="vertical"
					aria-label=${this.model.label}
					tabindex="-1"
					?hidden=${this.model.items.length===0}
					@keydown=${this.onRowKey}
					@pointerover=${this.onRowOver}
					@contextmenu=${t=>t.preventDefault()}
					>${this.rowTemplates()}</div
				>
			`;let e=typeof HTMLElement.prototype.showPopover=="function";return c`
			<div
				class="panel"
				role="menu"
				aria-label=${this.label??"Context menu"}
				popover=${w(e?"auto":void 0)}
				?hidden=${!e&&!y(this.open)}
				@toggle=${t=>t.newState==="closed"&&this.closed(!1)}
				@keydown=${this.onChildKey}
			>
				<slot></slot>
			</div>
		`}},Ts=k("office-ui-context-menu",()=>jr);function Vr(e,t,n){let i=String(e.draft[t.key]??"").split(",").filter(Boolean),o=new Map(t.choices.map(h=>[h.value,h.label])),r=i.filter(h=>o.has(h)),a=t.choices.filter(h=>!i.includes(h.value)),s=h=>e.set(t.key,h.join(",")),l=h=>{if(!(h.currentTarget instanceof HTMLButtonElement))return;let p=h.currentTarget.parentElement?.querySelector("select");!p?.value||!o.has(p.value)||i.includes(p.value)||(s([...i,p.value]),p.disabled?p.closest(".ordered-list")?.querySelector("li:last-child button")?.focus():p.focus())},d=(h,p,g)=>{if(!g||!(h.currentTarget instanceof HTMLButtonElement))return;let z=h.currentTarget;s(i.map(A=>A===p?g:A===g?p:A)),z.focus()},f=(h,p)=>{if(!(h.currentTarget instanceof HTMLButtonElement))return;let g=h.currentTarget.closest(".ordered-list");s(i.filter(z=>z!==p)),g?.querySelector("select")?.focus()};return c`<div class="ordered-list" data-key=${t.key}>
		${r.length?c`<ol role="list" aria-label=${t.label}>
						${D(r,h=>h,(h,p)=>{let g=o.get(h)??h,z=A=>zt(A,{command:g});return c`<li>
									<span>${g}</span>
									<button
										type="button"
										aria-label=${z(t.moveUpLabel)}
										title=${z(t.moveUpLabel)}
										?disabled=${n}
										aria-disabled=${p===0?"true":"false"}
										@click=${A=>d(A,h,r[p-1])}
										>↑</button
									>
									<button
										type="button"
										aria-label=${z(t.moveDownLabel)}
										title=${z(t.moveDownLabel)}
										?disabled=${n}
										aria-disabled=${p===r.length-1?"true":"false"}
										@click=${A=>d(A,h,r[p+1])}
										>↓</button
									>
									<button
										type="button"
										aria-label=${z(t.removeLabel)}
										title=${z(t.removeLabel)}
										?disabled=${n}
										@click=${A=>f(A,h)}
										>×</button
									>
								</li>`})}
					</ol>`:c`<p class="desc">${t.emptyLabel}</p>`}
		<div class="row ordered-list-add">
			<label class="label" for=${`choices-${t.key}`}>${t.availableLabel}</label>
			<select id=${`choices-${t.key}`} ?disabled=${n||!a.length}>
				${D(a,h=>h.value,h=>c`<option value=${h.value}>${h.label}</option>`)}
			</select>
			<button type="button" ?disabled=${n||!a.length} @click=${l}
				>${t.addLabel}</button
			>
		</div>
	</div>`}function Kr(e,t,n){let i=Number(e);return Number.isFinite(i)&&e.trim()!==""?Math.min(n,Math.max(t,i)):void 0}function Gr(e,t){let{draft:n}=e,i=n[t.key],r=!!(!!t.disabled||t.enabledBy&&n[t.enabledBy]!==!0);if(t.kind==="ordered-list")return Vr(e,t,r);let a=t.info?c`<span class="info" title=${t.info} role="img" aria-label=${t.info}>i</span>`:"",s=c`<span class="label">${t.label}${a}</span>`,l;if(t.kind==="toggle")l=c`${s}<input
				type="checkbox"
				.checked=${i===!0}
				?disabled=${r}
				@change=${d=>e.set(t.key,d.target.checked)}
			/>`;else if(t.kind==="select"){let d=String(i??t.choices[0]?.value??"");l=c`${s}<select
				aria-label=${t.label}
				?disabled=${r}
				@change=${f=>e.set(t.key,f.target.value)}
			>
				${t.choices.map(f=>c`<option value=${f.value} .selected=${f.value===d}
							>${f.label}</option
						>`)}
			</select>`}else t.kind==="number"?l=c`${s}<span class="number"
				><input
					type="number"
					min=${t.min}
					max=${t.max}
					step=${w(t.step?String(t.step):void 0)}
					aria-label=${t.label}
					.value=${i===void 0?"":String(i)}
					?disabled=${r}
					@change=${d=>{let f=d.target,h=Kr(f.value,t.min,t.max);h===void 0?f.value=String(n[t.key]??""):(f.value=String(h),e.set(t.key,h))}}
				/>${t.unit?c`<span class="unit">${t.unit}</span>`:""}</span
			>`:l=c`${s}<input
				type="text"
				maxlength=${w(t.maxLength?String(t.maxLength):void 0)}
				aria-label=${t.label}
				.value=${i===void 0?"":String(i)}
				?disabled=${r}
				@input=${d=>e.set(t.key,d.target.value)}
			/>`;return c`<label
		class="row${t.indent?" indent":""}"
		data-key=${t.key}
		?data-disabled=${r}
		title=${w(t.disabled)}
		>${l}</label
	>`}var Wr=`:host {
	display: contents;
}
office-ui-dialog {
	--office-dialog-width: var(--office-options-width);
	--office-dialog-max-width: var(--office-options-width);
	--office-dialog-max-height: 88vh;
}
.custom {
	max-height: calc(88vh - var(--office-options-chrome-height));
	overflow: auto;
	font-size: var(--office-font-size-sm);
}
.layout {
	display: grid;
	grid-template-columns: var(--office-options-nav-width) minmax(0, 1fr);
	height: var(--office-options-height);
	max-height: calc(88vh - var(--office-options-chrome-height));
	margin: calc(-1 * var(--office-space-4));
	font-size: var(--office-font-size-sm);
}
nav {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-0);
	padding: var(--office-space-2);
	border-inline-end: var(--office-border-width) solid var(--office-border);
	overflow: auto;
}
nav button {
	padding: var(--office-space-2) var(--office-space-2-5);
	border: 0;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: start;
	white-space: nowrap;
	cursor: pointer;
}
nav button:hover {
	background: var(--office-selected);
}
nav button[aria-selected='true'] {
	background: color-mix(in srgb, var(--office-accent) 14%, transparent);
	color: var(--office-accent-ink);
	font-weight: 600;
}
nav button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
[role='tabpanel'] {
	min-width: 0;
	padding: var(--office-space-3-5) var(--office-space-5);
	overflow: auto;
}
.lead {
	margin: 0 0 var(--office-space-3);
	font-weight: 600;
}
.unavailable {
	margin: 0 0 var(--office-space-3);
	color: var(--office-muted-foreground);
}
section {
	margin: 0 0 var(--office-space-4);
}
h3 {
	margin: 0 0 var(--office-space-1);
	padding-bottom: var(--office-space-0);
	border-bottom: var(--office-border-width) solid var(--office-border);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
	font-weight: 700;
	letter-spacing: 0.04em;
	text-transform: uppercase;
}
.desc {
	margin: 0 0 var(--office-space-2);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-3);
	min-height: var(--office-options-row-height);
	padding: var(--office-space-0) 0;
	cursor: pointer;
}
.row.indent {
	padding-inline-start: var(--office-space-6);
}
.row[data-disabled] {
	color: var(--office-muted-foreground);
	cursor: default;
}
.label {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1);
	min-width: 0;
}
input[type='text'],
input[type='number'],
select {
	box-sizing: border-box;
	max-width: 55%;
	padding: var(--office-space-1) var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-field-radius);
	background: var(--office-field-background);
	color: var(--office-field-foreground);
	font: inherit;
}
input[type='text']:focus-visible,
input[type='number']:focus-visible,
select:focus-visible {
	border-color: var(--office-field-border-focus);
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
input[type='text'] {
	width: var(--office-options-text-width);
}
input[type='number'] {
	width: var(--office-options-number-width);
	text-align: end;
}
input:disabled,
select:disabled {
	opacity: 0.55;
}
input[type='checkbox'] {
	flex: none;
	width: var(--office-options-check-size);
	height: var(--office-options-check-size);
	margin: 0;
	appearance: none;
	display: inline-grid;
	place-content: center;
	box-sizing: border-box;
	border: var(--office-border-width) solid var(--office-checkbox-border);
	border-radius: var(--office-checkbox-radius);
	background: var(--office-checkbox-background);
	cursor: inherit;
}
input[type='checkbox']:checked {
	border-color: var(--office-checkbox-accent);
	background: var(--office-checkbox-accent);
}
input[type='checkbox']:checked::after {
	content: '';
	width: calc(var(--office-options-check-size) * 0.7);
	height: calc(var(--office-options-check-size) * 0.7);
	background: var(--office-checkbox-accent-foreground);
	clip-path: polygon(14% 52%, 0 66%, 38% 100%, 100% 22%, 86% 8%, 38% 72%);
}
input[type='checkbox']:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (forced-colors: active) {
	input[type='checkbox']:checked {
		background: Highlight;
	}
	input[type='checkbox']:checked::after {
		background: HighlightText;
	}
}
.number {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1-5);
}
.unit {
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.info {
	display: inline-grid;
	place-items: center;
	flex: none;
	width: var(--office-info-size);
	height: var(--office-info-size);
	border: var(--office-border-width) solid currentColor;
	border-radius: 50%;
	font-size: var(--office-font-size-3xs);
	font-style: normal;
	color: var(--office-accent-ink);
	opacity: 0.75;
	cursor: help;
}
.actions {
	display: flex;
	flex: 1;
	justify-content: flex-end;
	gap: var(--office-space-2);
}
.actions button,
.ordered-list button,
.section-action {
	min-width: var(--office-dialog-button-min-width);
	min-height: var(--office-control-height-md);
	padding: 0 var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-surface);
	color: inherit;
	font: inherit;
	font-size: var(--office-font-size-sm);
	cursor: pointer;
}
.actions button:hover,
.section-action:hover,
.ordered-list button:hover:not(:disabled, [aria-disabled='true']) {
	background: var(--office-selected);
}
.ordered-list ol {
	margin: var(--office-space-2) 0 0;
	padding: 0;
	list-style: none;
}
.ordered-list li {
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	padding: var(--office-space-0) 0;
}
.ordered-list li span,
.ordered-list-add label {
	flex: 1;
}
.ordered-list-add {
	flex-wrap: wrap;
	cursor: auto;
}
.ordered-list li button {
	min-width: var(--office-control-height-md);
	padding: 0 var(--office-space-1);
}
.ordered-list button:is(:disabled, [aria-disabled='true']) {
	opacity: 0.55;
	cursor: default;
}
.ordered-list button:focus-visible,
.section-action:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.actions .primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
.actions .primary:hover {
	background: var(--office-accent);
	filter: brightness(1.08);
}
@media (max-width: 767px) {
	.layout {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
	}
	nav {
		flex-direction: row;
		border-inline-end: 0;
		border-bottom: var(--office-border-width) solid var(--office-border);
	}
	nav button,
	.actions button,
	.ordered-list button,
	.section-action {
		min-height: var(--office-target-size-touch);
	}
	.ordered-list li button {
		min-width: var(--office-target-size-touch);
	}
	.row {
		min-height: var(--office-target-size-touch);
	}
	input[type='text'],
	input[type='number'],
	select {
		min-height: var(--office-target-size-touch);
	}
	.actions {
		flex-wrap: wrap;
	}
}
@media (forced-colors: active) {
	nav button[aria-selected='true'] {
		outline: var(--office-border-width) solid Highlight;
	}
}
`,Yr={ok:"OK",cancel:"Cancel",reset:"Reset all options",categories:"Categories",close:"Close"},Zr=class extends ${static styles=x(Wr);static properties={open:C,live:C,customBody:{...C,attribute:"custom-body"},heading:{type:String},categories:{attribute:!1},defaults:{attribute:!1},labels:{attribute:!1},active:{state:!0}};committed={};draftValues={};constructor(){super(),this.open=!1,this.live=!1,this.customBody=!1,this.heading=null,this.categories=[],this.defaults=null,this.labels={},this.active=""}get draft(){return this.draftValues}get values(){return{...this.committed}}set values(e){this.committed={...e},(!y(this.open)||y(this.live))&&(this.draftValues={...e}),this.requestUpdate("values")}get category(){return this.active}set category(e){this.categories.some(t=>t.id===e)&&(this.active=e)}show(){this.open=!0}close(){let e=y(this.open);this.open=!1,e&&this.fire("office-options-cancel",{})}commit(){let e=Object.keys(this.draftValues).filter(t=>this.draftValues[t]!==this.committed[t]);this.committed={...this.draftValues},this.fire("office-options-change",{values:{...this.committed},changed:e}),this.open=!1}resetAll(){if(y(this.live)){this.fire("office-options-reset",{});return}this.draftValues={...this.draftValues,...this.defaults},this.requestUpdate()}onPaneKey(e){if(e.key!=="Tab")return;let t=e.composedPath()[0];t instanceof Node&&!this.renderRoot.contains(t)&&e.stopPropagation()}onNavKey(e){let t=[...this.renderRoot.querySelectorAll('nav [role="tab"]')],n=t.findIndex(r=>r.getAttribute("aria-selected")==="true"),i={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key],o=e.key==="Home"?t[0]:e.key==="End"?t.at(-1):i?t[(n+i+t.length)%t.length]:void 0;o&&(e.preventDefault(),this.category=o.dataset.category,this.renderRoot.querySelector('nav [aria-selected="true"]')?.focus())}syncColorScheme(){let e=this.ownerDocument.createElement("span");e.style.cssText="display:none;background-color:var(--office-background)",this.renderRoot.append(e);let t=/\d+(\.\d+)?/g,n="";try{n=getComputedStyle(e).backgroundColor}catch{}if(e.remove(),!n)return;let[i=255,o=255,r=255]=(n.match(t)??[]).slice(0,3).map(Number);this.style.colorScheme=.2126*i+.7152*o+.0722*r<128?"dark":"light"}updated(e){e.has("open")&&y(this.open)&&this.syncColorScheme(),e.has("active")&&this.active&&this.fire("office-options-category",{id:this.active})}willUpdate(e){this.categories.some(t=>t.id===this.active)||(this.active=this.categories[0]?.id??""),e.has("open")&&y(this.open)&&(this.draftValues={...this.committed})}set(e,t){this.draftValues[e]=t,y(this.live)&&(this.committed[e]=t),this.fire("office-option-input",{key:e,value:t}),this.requestUpdate()}pane(e){return e?c`
			${e.description?c`<p class="lead">${e.description}</p>`:""}
			${e.disabled?c`<p class="unavailable">${e.disabled}</p>`:""}
			${e.sections.map(t=>c`<section>
						<h3>${t.title}</h3>
						${t.description?c`<p class="desc">${t.description}</p>`:""}
						${t.controls.map(n=>Gr(this,n))}
						${t.action?c`<button
										type="button"
										class="section-action"
										aria-haspopup="dialog"
										@click=${()=>t.action?.run()}
										>${t.action.label}</button
									>`:""}
						${t.slot?c`<slot name=${t.slot}></slot>`:""}
					</section>`)}
			${e.custom?c`<slot name="pane-${e.id}"></slot>`:""}
		`:""}render(){let e=this.categories.find(n=>n.id===this.active),t={...Yr,...this.labels};return c`
			<office-ui-dialog
				heading=${this.heading??"Options"}
				close-label=${t.close}
				?open=${y(this.open)}
				@office-dialog-close=${n=>{n.defaultPrevented||(y(this.live)?this.commit():this.close())}}
			>
				${y(this.customBody)?c`<div class="custom" @keydown=${this.onPaneKey}><slot name="body"></slot></div>`:this.layout(e,t)}
			</office-ui-dialog>
		`}layout(e,t){return c`
			<div class="layout">
				<nav
					role="tablist"
					aria-orientation="vertical"
					aria-label=${t.categories}
					@keydown=${this.onNavKey}
				>
					${this.categories.map(n=>c`<button
								type="button"
								role="tab"
								id="tab-${n.id}"
								data-category=${n.id}
								aria-controls="pane"
								aria-selected=${String(n.id===this.active)}
								tabindex=${n.id===this.active?0:-1}
								@click=${()=>this.category=n.id}
								>${n.label}</button
							>`)}
				</nav>
				<div
					role="tabpanel"
					id="pane"
					@keydown=${this.onPaneKey}
					aria-labelledby=${w(e?`tab-${e.id}`:void 0)}
					>${this.pane(e)}</div
				>
			</div>
			<div slot="footer" class="actions">
				${this.defaults?c`<button type="button" class="reset" data-action="reset" @click=${this.resetAll}>
								${t.reset}
							</button>`:""}
				<button type="button" data-action="cancel" @click=${this.close}>${t.cancel}</button>
				<button type="button" class="primary" data-action="ok" @click=${this.commit}>
					${t.ok}
				</button>
			</div>
		`}},Es=k("office-ui-options-dialog",()=>Zr,[ze]),Qr=`:host {
	display: block;
	min-width: 0;
	color: var(--office-foreground);
	font-family: var(--office-font);
	font-size: var(--office-font-size-sm);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
:host([hidden]) {
	display: none;
}
summary {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	/* The cards look (look.ts) sets the private properties; the fallbacks are the default look. */
	min-height: var(--_office-look-heading-height, var(--office-target-size));
	padding: var(--office-space-1);
	border-radius: var(--_office-look-control-radius, var(--office-radius-sm));
	font-size: var(--_office-look-heading-size, inherit);
	cursor: pointer;
	list-style: none;
	-webkit-user-select: none;
	user-select: none;
	font-weight: var(--office-font-weight-bold);
}
summary::-webkit-details-marker {
	display: none;
}
summary:hover {
	background: var(--office-surface);
}
summary:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-border-width));
}
.chevron {
	flex: none;
	width: var(--office-icon-size-sm);
	height: var(--office-icon-size-sm);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
	transition: transform 120ms ease;
}
details[open] > summary .chevron {
	transform: rotate(90deg);
}
.label {
	flex: 1;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.badge {
	flex: none;
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
	font-weight: normal;
}
.body {
	padding: var(--office-space-1) var(--office-space-1) var(--office-space-3);
}
@media (prefers-reduced-motion: reduce) {
	.chevron {
		transition: none;
	}
}
@media (forced-colors: active) {
	summary:focus-visible {
		outline-color: Highlight;
	}
}
`,Jr=class extends ${static toggleEvent="office-section-toggle";static styles=x(Qr);static properties={label:{type:String},open:C,mixed:C,mixedLabel:{type:String,attribute:"mixed-label"}};constructor(){super(),this.label="",this.open=!1,this.mixed=!1,this.mixedLabel=""}focus(e){this.shadowRoot?.querySelector("summary")?.focus(e)}onToggle(e){e.preventDefault();let t=!this.open,n=this.constructor.toggleEvent;this.fire(n,{open:t},!0)&&(this.open=t)}render(){let e=this.mixed?c`<span class="badge" part="badge">${this.mixedLabel||"Mixed"}</span>`:v;return c`<details ?open=${this.open}
			><summary part="heading" @click=${t=>this.onToggle(t)}
				>${L("chevronRight","chevron",!0)}<span class="label" part="label"
					>${this.label}</span
				>${e}</summary
			><div class="body" part="body"><slot></slot></div
		></details>`}},zs=k("office-ui-format-section",()=>Jr),Xr=8;function ea(e,t){if(e.match)return e.match(t);let n=t.trim().toLowerCase();return(e.commands??[]).filter(i=>i.label.toLowerCase().includes(n))}var ta=`:host {
	display: block;
	flex: none;
}
:host([data-empty]) {
	display: none !important;
}
[hidden] {
	display: none !important;
}
.bar {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	width: 100%;
	height: var(--office-title-bar-height);
	padding: 0 var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-title-bar-border);
	background: var(--office-title-bar-background);
	color: var(--office-title-bar-foreground);
	font: var(--office-font-size-xs)/var(--office-line-height-tight) var(--office-font);
	-webkit-user-select: none;
	user-select: none;
}
:host([placement='belowRibbon']) .bar {
	height: auto;
	min-height: var(--office-title-bar-below-height);
	padding-block: var(--office-space-0);
}
.mark {
	flex: none;
	display: flex;
	align-items: center;
	justify-content: center;
	width: var(--office-title-bar-mark-size);
	height: var(--office-title-bar-mark-size);
	border-radius: var(--office-radius-sm);
	background: var(--office-title-bar-mark-background);
	color: var(--office-title-bar-mark-foreground);
	font-size: var(--office-font-size-2xs);
	font-weight: var(--office-font-weight-bold);
}
.autosave {
	flex: none;
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
	padding: 0 var(--office-space-0) 0 var(--office-space-1-5);
	white-space: nowrap;
}
.label,
.dot,
.status {
	color: var(--office-muted-foreground);
	white-space: nowrap;
}
.sep {
	flex: none;
	width: var(--office-border-width);
	height: var(--office-space-4);
	margin: 0 var(--office-space-1);
	background: var(--office-title-bar-border);
}
.qat {
	display: flex;
	align-items: center;
	gap: var(--office-space-0);
	min-width: 0;
}
.qat button,
.search-toggle,
.results button {
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--office-space-1);
	min-width: var(--office-control-height-md);
	min-height: var(--office-control-height-md);
	padding: var(--office-space-1);
	border: 0;
	border-radius: var(--office-radius-sm);
	background: transparent;
	color: var(--office-muted-foreground);
	font: inherit;
	cursor: pointer;
	touch-action: manipulation;
}
.qat button:hover:not(:disabled),
.search-toggle:hover:not(:disabled) {
	background: var(--office-selected);
}
.qat button:active:not(:disabled),
.search-toggle:active:not(:disabled) {
	opacity: 0.7;
}
.qat button:disabled {
	opacity: 0.4;
	cursor: not-allowed;
}
.qat small {
	font-size: var(--office-font-size-xs);
	white-space: nowrap;
}
svg {
	flex: none;
	width: var(--office-icon-size);
	height: var(--office-icon-size);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.file {
	display: flex;
	align-items: baseline;
	gap: var(--office-space-1-5);
	min-width: 0;
	padding: 0 var(--office-space-1);
	flex: 0 1 auto;
}
/* \`centered\`: the file name sits in the middle of the bar, as in Visio's window title. */
@media (min-width: 761px) {
	:host([centered]) .bar {
		position: relative;
	}
	:host([centered]) .file {
		position: absolute;
		inset-inline-start: 50%;
		transform: translateX(-50%);
	}
	:host([centered][dir='rtl']) .file {
		transform: translateX(50%);
	}
}
.name {
	max-width: var(--office-title-bar-name-max-width);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	color: var(--office-title-bar-name-foreground);
	font-size: var(--office-font-size-sm);
	font-weight: var(--office-font-weight-medium);
}
.status.saving {
	color: var(--office-warning);
}
.status.error {
	color: var(--office-danger);
}
.search {
	position: relative;
	flex: 1;
	display: flex;
	justify-content: center;
	min-width: 0;
	padding: 0 var(--office-space-2);
}
.box {
	position: relative;
	width: 100%;
	max-width: var(--office-title-bar-search-max-width);
	min-width: 0;
}
.box > [part='search'] {
	width: 100%;
}
.results {
	position: absolute;
	z-index: var(--office-z-popover);
	top: calc(100% + var(--office-space-1));
	right: 0;
	left: 0;
	max-height: var(--office-title-bar-results-max-height);
	overflow-y: auto;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-lg);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
}
.heading {
	padding: var(--office-space-1-5) var(--office-space-3);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
	font-weight: var(--office-font-weight-bold);
	letter-spacing: 0.05em;
	text-transform: uppercase;
}
.empty {
	padding: var(--office-space-2) var(--office-space-3);
	color: var(--office-muted-foreground);
}
.results button {
	display: flex;
	width: 100%;
	justify-content: flex-start;
	gap: var(--office-space-2);
	padding: var(--office-space-1-5) var(--office-space-3);
	border-radius: 0;
	color: inherit;
	text-align: start;
}
.results button:hover,
.results button[aria-selected='true'] {
	background: var(--office-title-bar-result-selected);
}
.results .cat {
	margin-inline-start: auto;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-2xs);
	text-transform: capitalize;
}
.results .content {
	border-top: var(--office-border-width) solid var(--office-border);
}
.end {
	flex: none;
	/* Without a search box nothing else pushes the account to the far edge. */
	margin-inline-start: auto;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: var(--office-space-1);
}
.sr {
	position: absolute;
	width: var(--office-space-px);
	height: var(--office-space-px);
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (max-width: 767px), (max-width: 1023px) and (max-height: 520px) {
	:host(:not([placement='belowRibbon'], [mobile-quick-access])) {
		display: none !important;
	}
	:host([mobile-quick-access]) .bar > :not(.mark, .qat, .file) {
		display: none;
	}
	:host([mobile-quick-access]) .file {
		flex: 1;
	}
	:host([mobile-quick-access][centered]) .file {
		position: static;
		transform: none;
	}
	:host([mobile-quick-access]) .status {
		overflow: hidden;
		text-overflow: ellipsis;
	}
}
/* Keep room for the document at the short viewports used for reflow. */
@media (max-width: 1023px) and (max-height: 280px) {
	:host([mobile-quick-access]:not([placement='belowRibbon'])) {
		display: none !important;
	}
}
@media (max-width: 1100px) {
	.qat small {
		display: none;
	}
	.name {
		max-width: var(--office-title-bar-name-max-width-narrow);
	}
}
@media (pointer: coarse) {
	.qat button,
	.search-toggle,
	.results button {
		min-width: var(--office-target-size-touch);
		min-height: var(--office-target-size-touch);
	}
	.bar {
		height: auto;
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.bar {
		border-bottom-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	.mark {
		border: var(--office-border-width) solid CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	.label,
	.dot,
	.status,
	.name,
	.qat button,
	.search-toggle,
	.results button {
		color: CanvasText;
	}
	.sep {
		background: CanvasText;
	}
	.qat button:hover:not(:disabled),
	.search-toggle:hover:not(:disabled),
	.results button:hover,
	.results button[aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	.qat button:disabled {
		color: GrayText;
		opacity: 1;
	}
	.results {
		border-color: CanvasText;
		background: Canvas;
	}
	button:focus-visible {
		outline-color: Highlight;
	}
}
`,gn={fileName:""},na=class extends ${static autosaveEvent="office-autosave-toggle";static commandEvent="office-command";static searchEvent="office-command-search";static switchTag="office-ui-switch";static searchTag="office-ui-search";static styles=x(ta);static properties={placement:{type:String,noAccessor:!0},stop:{state:!0},found:{state:!0},active:{state:!0},resultsOpen:{state:!0},searchExpanded:{state:!0},live:{state:!0}};model=gn;wasCollapsed=!1;constructor(){super(),this.stop="",this.found=[],this.active=0,this.resultsOpen=!1,this.searchExpanded=!1,this.live=""}get state(){return this.model}set state(e){this.model=e??gn,this.requestUpdate("state")}get placement(){return this.getAttribute("placement")==="belowRibbon"?"belowRibbon":"titleBar"}set placement(e){this.getAttribute("placement")!==e&&this.setAttribute("placement",e),this.requestUpdate("placement")}get searchField(){return this.ensureRendered(),this.renderRoot.querySelector('[part="search"]')}activate(e){this.fire(this.constructor.commandEvent,{command:e})}rendered(){}enabledButtons(){return[...this.renderRoot.querySelectorAll(".qat button:not(:disabled)")]}onQatFocus(e){let t=e.target.closest("button");t?.dataset.command&&(this.stop=t.dataset.command)}onQatKey(e){if(e.ctrlKey||e.metaKey||e.altKey)return;let t=this.enabledButtons(),n=t.findIndex(a=>a===e.target.closest("button")),i=t.length-1,r={ArrowRight:(n+1)%t.length,ArrowLeft:(n+i)%t.length,Home:0,End:i}[e.key]??-1;r>=0&&n>=0&&(e.preventDefault(),t[r]?.focus()),(r>=0||e.key===" "||e.key==="Enter")&&e.stopPropagation()}quickAccess(){let e=this.model.quickAccess,t=e?.items??[],n=t.filter(o=>o.disabled!==!0),i=n.find(o=>o.id===this.stop)??n[0];return c`<div
			class="qat"
			role="toolbar"
			part="quick-access"
			aria-label=${e?.label??""}
			?hidden=${t.length===0}
			@focusin=${this.onQatFocus}
			@keydown=${this.onQatKey}
		>
			${D(t,o=>o.id,o=>c`<button
						type="button"
						data-command=${o.id}
						aria-label=${o.label}
						title=${w(o.title)}
						tabindex=${o===i?0:-1}
						?disabled=${o.disabled===!0}
						@click=${()=>this.activate(o.id)}
						>${L(o.icon,"icon")}${e?.showLabels===!0?c`<small>${o.label}</small>`:""}</button
					>`)}
		</div>`}get query(){return this.searchField?.value??""}openResults(){let e=this.model.search,t=this.query;if(!e||!t.trim())return this.closeResults();this.found=[...ea(e,t)].slice(0,Xr),this.active=Math.min(this.active,Math.max(this.found.length-1,0)),this.resultsOpen=!0,this.live=this.found.length>0?e.heading:e.empty}closeResults(){this.resultsOpen=!1,this.live="",this.found=[]}expandSearch(){this.searchExpanded=!0,this.isUpdatePending&&this.performUpdate(),this.searchField?.focus()}onSearchFocus(){this.model.search?.collapsed&&!this.searchExpanded&&(this.searchExpanded=!0),this.openResults()}commit(e){let t=this.query;this.searchField.value="",this.closeResults(),this.model.search?.collapsed&&(this.searchExpanded=!1),this.fire(this.constructor.searchEvent,e?{query:t,command:e.id}:{query:t})}onSearchKey(e){let{key:t,ctrlKey:n,metaKey:i}=e,o=this.searchField;t==="Enter"&&o.value.trim()?this.commit(this.found[this.active]):t==="Escape"&&o.value?(o.value="",this.closeResults()):t==="Escape"&&this.model.search?.collapsed&&this.searchExpanded?(this.searchExpanded=!1,this.isUpdatePending&&this.performUpdate(),this.renderRoot.querySelector(".search-toggle")?.focus()):(t==="ArrowDown"||t==="ArrowUp")&&this.found.length>0&&(e.preventDefault(),this.active=(this.active+(t==="ArrowDown"?1:this.found.length-1))%this.found.length),!n&&!i&&e.stopPropagation()}onSearchBlur(e){let t=e.relatedTarget,n=this.renderRoot.querySelector(".box");(!t||!n?.contains(t))&&(this.closeResults(),this.model.search?.collapsed&&(this.searchExpanded=!1))}results(e){if(!e||!this.resultsOpen)return c`<div class="results" role="listbox" hidden></div>
				<div class="sr" role="status"></div>`;let t=this.query,n=(i,o)=>{i.preventDefault(),o()};return c`
			<div class="results" role="listbox" ?hidden=${!this.resultsOpen}>
				${this.found.length>0?c`<div class="heading">${e.heading}</div> ${this.found.map((i,o)=>c`<button
											type="button"
											role="option"
											tabindex="-1"
											aria-selected=${String(o===this.active)}
											@mousedown=${r=>n(r,()=>this.commit(i))}
											@mouseenter=${()=>this.active=o}
											><span>${i.label}</span
											><span class="cat">${i.category??""}</span></button
										>`)}`:c`<div class="empty">${e.empty}</div>`}
				${e.content?c`<button
								type="button"
								class="content"
								tabindex="-1"
								@mousedown=${i=>n(i,()=>this.commit())}
								>${L(e.contentIcon??"search","icon")}<span
									>${e.content(t)}</span
								></button
							>`:""}
			</div>
			<div class="sr" role="status">${this.live}</div>
		`}searchBox(){let e=this.model.search,t=!!e?.collapsed&&!this.searchExpanded,n=B(this.constructor.searchTag);return c`<span class="search" ?hidden=${!e}>
			<button
				type="button"
				class="search-toggle"
				part="search-toggle"
				aria-label=${e?.label??""}
				title=${e?.label??""}
				aria-expanded=${String(!t)}
				?hidden=${!e||!t}
				@click=${this.expandSearch}
				>${L(e?.contentIcon??"search","icon")}</button
			>
			<div class="box" ?hidden=${!e||t} @focusout=${this.onSearchBlur}>
				${O`<${n}
					variant="titlebar"
					part="search"
					placeholder=${w(e?.placeholder)}
					aria-label=${w(e?.label)}
					@input=${()=>{this.active=0,this.openResults()}}
					@focusin=${this.onSearchFocus}
					@keydown=${this.onSearchKey}
				></${n}>`}
				${this.results(e)}
			</div>
		</span>`}autosave(){let e=this.model.autosave,t=B(this.constructor.switchTag);return c`<span class="autosave" ?hidden=${!e}>
				<span class="label">${e?.label??""}</span>
				${O`<${t}
					class="switch"
					part="autosave-switch"
					aria-label=${e?.toggleLabel??""}
					title=${e?e.title??e.toggleLabel:""}
					.checked=${e?.enabled===!0}
					?disabled=${e?.available===!1}
					@change=${n=>{this.fire(this.constructor.autosaveEvent,null),n.target.checked=this.model.autosave?.enabled===!0}}
				></${t}>`}
				<span class="label">${e?.stateLabel??""}</span>
			</span>
			<i class="sep" aria-hidden="true" ?hidden=${!e}></i>`}willUpdate(e){let t=this.model.quickAccess?.items??[];this.toggleAttribute("data-empty",this.placement==="belowRibbon"&&t.length===0);let n=!!this.model.search?.collapsed;n!==this.wasCollapsed&&(this.wasCollapsed=n,this.searchExpanded=!1),e.has("state")&&this.resultsOpen&&this.openResults()}updated(){this.rendered()}render(){let e=this.model,t=this.placement==="belowRibbon",n=e.quickAccess?.items??[];return t?c`<div class="bar" part="bar">${this.quickAccess()}</div>`:c`
			<div class="bar" part="bar">
				<span class="mark" aria-hidden="true" ?hidden=${!e.appMark}
					>${e.appMark??""}</span
				>
				${this.autosave()} ${this.quickAccess()}
				<i class="sep" aria-hidden="true" ?hidden=${n.length===0}></i>
				<span class="file">
					<span class="name" part="file-name">${e.fileName}</span>
					<span class="dot" aria-hidden="true" ?hidden=${!e.status}>•</span>
					<span
						class="status${e.tone==="saving"?" saving":""}${e.tone==="error"?" error":""}"
						?hidden=${!e.status}
						>${e.status??""}</span
					>
				</span>
				${this.searchBox()}
				<div class="end">
					<slot name="actions"></slot>
					<slot name="collaboration"></slot>
					<slot name="account"></slot>
				</div>
			</div>
		`}},Ls=k("office-ui-title-bar",()=>na,[En,Rr]),ia=`/* Tokens: --office-field-*, --office-border, --office-selected. */
:host {
	display: grid;
	gap: var(--office-space-2);
	color: var(--office-foreground);
	font: inherit;
}
.grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(2.5em, 1fr));
	gap: var(--office-space-0);
	max-height: 15em;
	overflow: auto;
}
.symbol {
	min-width: 2.5em;
	height: 2.5em;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-field-background);
	color: var(--office-field-foreground);
	font-size: var(--office-font-size-lg);
	cursor: pointer;
}
.symbol:hover:not(:disabled),
.symbol:focus-visible {
	background: var(--office-selected);
	border-color: var(--office-field-border-focus);
}
.code {
	display: flex;
	align-items: end;
	gap: var(--office-space-2);
}
label {
	display: grid;
	gap: var(--office-space-1);
	font-size: var(--office-font-size-sm);
}
select,
input {
	width: fit-content;
	max-width: 100%;
	height: var(--office-field-height);
	padding: 0 var(--office-space-2);
	border: var(--office-border-width) solid var(--office-field-border);
	border-radius: var(--office-field-radius);
	background: var(--office-field-background);
	color: var(--office-field-foreground);
	font: inherit;
}
input {
	width: 9ch;
}
select:focus,
input:focus {
	border-color: var(--office-field-border-focus);
	outline: none;
}
.preview {
	min-width: 2.5em;
	height: var(--office-field-height);
	font-size: var(--office-font-size-lg);
	line-height: var(--office-field-height);
	text-align: center;
}
.insert {
	height: var(--office-field-height);
	padding: 0 var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-field-background);
	color: var(--office-field-foreground);
	font: inherit;
	cursor: pointer;
}
button:disabled,
select:disabled,
input:disabled {
	opacity: 0.5;
	cursor: default;
}
`,oa=["\xA9","\xAE","\u2122","\xA7","\xB6","\u2020","\u2021","\u2022","\u2026","\u2013","\xB0","\xB1","\xD7","\xF7","\u2260","\u2264","\u2265","\u2248","\u221E","\u221A","\u2211","\u03C0","\u03A9","\xB5","\u20AC","\xA3","\xA5","\xA2","\u2190","\u2192","\u2191","\u2193","\u2194","\u21D2","\u2713","\u2717","\u2605","\u2606","\u25CF","\u25CB","\u25A0","\u25A1","\u25B2","\u25BC","\u25C6","\u2665","\u263A","\xBD"],Ue=e=>`U+${e.codePointAt(0).toString(16).toUpperCase().padStart(4,"0")}`,ra=class extends ${static styles=x(ia);static properties={symbols:{attribute:!1},label:{type:String},fontLabel:{type:String},disabled:C,code:{state:!0},font:{state:!0}};constructor(){super(),this.symbols=oa,this.label=null,this.fontLabel=null,this.disabled=!1,this.code="",this.font=""}pick(e){y(this.disabled)||M(this,"office-symbol-pick",{symbol:e,code:Ue(e)})}onCode(e){e.stopPropagation(),this.code=e.target.value}insertCode(){let e=me(this.code);e&&this.pick(e)}willUpdate(){this.setAttribute("role","group"),this.setAttribute("aria-label",this.label??"Symbols")}render(){let e=y(this.disabled),t=me(this.code),n=this.font?tt(this.font):this.symbols??[];return c`<select
				aria-label=${this.fontLabel??"Font"}
				?disabled=${e}
				@change=${i=>{i.target instanceof HTMLSelectElement&&(this.font=i.target.value)}}
			>
				<option value="">Unicode</option>
				${et.map(i=>c`<option value=${i}>${i}</option>`)} </select
			><div class="grid" part="grid"
				>${n.map(i=>c`<button
							type="button"
							class="symbol"
							title=${`${i} ${Ue(i)}`}
							aria-label=${`${i} ${Ue(i)}`}
							?disabled=${e}
							@click=${()=>this.pick(i)}
							>${i}</button
						>`)}</div
			><div class="code" part="code"
				><label
					>Character code<input
						type="text"
						spellcheck="false"
						maxlength="8"
						placeholder="00A9"
						.value=${this.code}
						?disabled=${e}
						@input=${this.onCode}
						@keydown=${i=>{i.key==="Enter"&&(i.preventDefault(),this.insertCode())}} /></label
				><span class="preview" aria-live="polite">${t??""}</span
				><button
					type="button"
					class="insert"
					?disabled=${e||!t}
					@click=${()=>this.insertCode()}
					>Insert</button
				></div
			>`}},aa=k("office-ui-symbol-picker",()=>ra);function Bs(e,t){let n=e.ownerDocument,i=n.defaultView?.customElements;ze(i),aa(i);let o=n.createElement("office-ui-dialog");o.heading=t.heading,o.closeLabel=t.close;let r=n.createElement("office-ui-symbol-picker");return r.label=t.heading,r.fontLabel=t.font??null,o.append(r),new Promise(a=>{r.addEventListener("office-symbol-pick",s=>{a(s.detail.symbol),o.close()}),o.addEventListener("office-dialog-close",()=>{a(void 0),queueMicrotask(()=>o.remove())}),e.append(o),o.show()})}var sa=`/* Tokens: --office-space-*, --office-color-swatch-gap, --office-border, --office-selected,
   --office-field-border-focus. */
:host {
	display: block;
	color: var(--office-foreground);
	font: var(--office-font-size-sm) / var(--office-line-height-tight) var(--office-font);
}
:host([hidden]) {
	display: none;
}
.grid {
	box-sizing: border-box;
	display: grid;
	gap: var(--office-space-1);
	padding: var(--office-space-1);
	width: max-content;
	/* In a pane narrower than the grid, the swatches shrink instead of overflowing it. */
	max-width: 100%;
}
.heading {
	padding: var(--office-space-0) var(--office-space-1);
	background: var(--office-selected);
	color: var(--office-foreground);
	font-weight: var(--office-font-weight-bold);
}
.cells {
	display: grid;
	grid-template-columns: repeat(var(--_columns, 10), minmax(0, var(--office-space-4)));
	gap: var(--office-color-swatch-gap);
}
/* The five variant rows sit flush under one another, as in Office. */
.variants {
	display: grid;
	gap: 0;
}
.swatch {
	box-sizing: border-box;
	width: 100%;
	aspect-ratio: 1;
	padding: 0;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: 0;
	background: var(--swatch);
	cursor: pointer;
}
.swatch:hover:not(:disabled),
.swatch:focus-visible,
.swatch[aria-checked='true'] {
	outline: var(--office-space-0) solid var(--office-field-border-focus);
	outline-offset: var(--office-space-px);
	position: relative;
	z-index: 1;
}
.command {
	box-sizing: border-box;
	display: flex;
	align-items: center;
	width: 100%;
	min-height: var(--office-control-height-md);
	padding: 0 var(--office-space-2);
	border: 0;
	border-radius: var(--office-radius-sm);
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: start;
	cursor: pointer;
}
.command:hover:not(:disabled),
.command:focus-visible,
.command[aria-checked='true'] {
	background: var(--office-selected);
	outline: none;
}
button:disabled {
	opacity: 0.4;
	cursor: not-allowed;
}
@media (forced-colors: active) {
	.swatch {
		forced-color-adjust: none;
		border-color: CanvasText;
	}
	.swatch:focus-visible,
	.swatch[aria-checked='true'] {
		outline-color: Highlight;
	}
}
`,qe=10,la=class extends ${static styles=x(sa);static properties={themeColors:{attribute:!1},themeNames:{attribute:!1},palette:{attribute:!1},selectedTheme:{attribute:!1},variantLabel:{attribute:!1},extraColors:{attribute:!1},standardColors:{attribute:!1},recentColors:{attribute:!1},recentLabel:{attribute:!1},value:{type:String},label:{type:String},noneLabel:{attribute:"none-label",type:String},automaticLabel:{attribute:"automatic-label",type:String},moreLabel:{attribute:"more-label",type:String},themeHeading:{attribute:"theme-heading",type:String},standardHeading:{attribute:"standard-heading",type:String},recentHeading:{attribute:"recent-heading",type:String},disabled:C};constructor(){super(),this.themeColors=null,this.themeNames=null,this.variantLabel=null,this.palette=null,this.selectedTheme=null,this.extraColors=[],this.standardColors=ye,this.recentColors=[],this.recentLabel=null,this.value=null,this.label=null,this.noneLabel=null,this.automaticLabel=null,this.moreLabel=null,this.themeHeading="Theme Colors",this.standardHeading="Standard Colors",this.recentHeading="Recent Colors",this.disabled=!1}focus(e){let t=this.items();(t.find(n=>n.getAttribute("aria-checked")==="true")??t[0])?.focus(e)}items(){return[...this.renderRoot.querySelectorAll("button:not(:disabled)")]}pick(e,t,n,i={}){y(this.disabled)||M(this,"office-color-pick",{color:e,source:t,label:n,...i})}more(){y(this.disabled)||M(this,"office-color-more",{})}onKey(e){let t=this.items(),n=t.indexOf(e.target);if(n<0)return;let i=d=>({row:Number(d.dataset.row),column:Number(d.dataset.column)}),o=i(t[n]),r=d=>t.filter(f=>i(f).row===d),a=[...new Set(t.map(d=>i(d).row))],s=d=>{let f=a[a.indexOf(o.row)+d];if(f!==void 0)return r(f).reduce((h,p)=>Math.abs(i(p).column-o.column)<Math.abs(i(h).column-o.column)?p:h)},l=e.key==="ArrowRight"?t[n+1]:e.key==="ArrowLeft"?t[n-1]:e.key==="ArrowDown"?s(1):e.key==="ArrowUp"?s(-1):e.key==="Home"?t[0]:e.key==="End"?t.at(-1):void 0;["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(e.key)&&(!l&&(e.key==="ArrowDown"||e.key==="ArrowUp")||(e.preventDefault(),e.stopPropagation(),l?.focus()))}willUpdate(){this.setAttribute("role","group"),this.setAttribute("aria-label",this.label??"Colors")}render(){let e=y(this.disabled),t=this.value?we(this.value)??this.value:null,n=this.selectedTheme,i=(m,S,E)=>n?S==="theme"&&E===n.column&&m.variant?.kind===n.variant?.kind&&m.variant?.percent===n.variant?.percent:t===m.hex,o=0,r=(m,S,E,ve)=>c`<button
				type="button"
				class="command"
				data-command=${S}
				data-row=${o++}
				data-column="0"
				role=${E===void 0?"button":"menuitemradio"}
				aria-checked=${E===void 0?v:String(E)}
				?disabled=${e}
				@click=${ve}
				>${m}</button
			>`,a=(m,S,E)=>c`<button
				type="button"
				class="swatch"
				role="menuitemradio"
				data-color=${m.hex}
				data-source=${S}
				data-row=${o}
				data-column=${E}
				title=${m.label}
				aria-label=${m.label}
				aria-checked=${String(i(m,S,E))}
				style=${`--swatch:${m.hex}`}
				?disabled=${e}
				@click=${()=>this.pick(m.hex,S,m.label,S==="theme"?{theme:{column:E,...m.variant?{variant:m.variant}:{}}}:S==="extra"?{index:E}:{})}
			></button>`,s=(m,S,E=qe)=>{let ve=c`<div class="cells" data-cells=${S} style=${`--_columns:${E}`}
				>${m.map((Ze,Rn)=>Ze?a(Ze,S,Rn):c`<span></span>`)}</div
			>`;return o++,ve},l=this.palette??it(this.themeColors??void 0,this.themeNames??void 0),d=(this.extraColors??[]).slice(0,qe),f=this.palette?null:this.variantLabel,h=this.standardColors??ye,p=m=>l.map(S=>{let E=S.variants[m];return E&&f?{...E,label:f(S.name,E.variant)}:E}),g=(this.recentColors??[]).map(m=>we(m)).filter(m=>!!m).slice(0,qe).map(m=>{let S=m.toUpperCase();return{hex:m,label:this.recentLabel?.(S)??S}}),z=this.automaticLabel,A=this.noneLabel,G=this.moreLabel;return c`<div class="grid" part="grid" @keydown=${this.onKey}
			>${z?r(z,"automatic",t==="automatic",()=>this.pick("automatic","automatic",z)):v}${A?r(A,"none",t==="none",()=>this.pick("none","none",A)):v}
			${l.length?c`<div class="heading">${this.themeHeading}</div>
							${s(l.map(m=>m.base),"theme",l.length)}
							<div class="variants"
								>${[0,1,2,3,4].map(m=>s(p(m),"theme",l.length))}</div
							>`:v}
			${d.length?s(d,"extra"):v}
			${h.length?c`<div class="heading">${this.standardHeading}</div> ${s(h,"standard")}`:v}
			${g.length?c`<div class="heading">${this.recentHeading}</div> ${s(g,"recent")}`:v}
			${G?r(G,"more",void 0,()=>this.more()):v}</div
		>`}},Ds=k("office-ui-color-grid",()=>la),ca={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};function da(e,t,n,i){return e>=0&&t>=0&&e<n&&t<i&&!(e===0&&t===0)}function Ie(e,t,[n,i],o,r){return da(e+n,t+i,o,r)?{row:e+n,col:t+i}:{row:e,col:t}}function fa(e,t,n,i,o,r){if(e.ctrlKey||e.metaKey||e.altKey)return{type:"native"};let a=ca[e.key];if(a)return t==="edit"?{type:"native"}:{type:"move",...Ie(n,i,a,o,r)};switch(e.key){case"F2":return{type:"edit"};case"Escape":return{type:"revert"};case"Enter":return{type:"move",...Ie(n,i,e.shiftKey?[-1,0]:[1,0],o,r)};case"Tab":{let s=Ie(n,i,e.shiftKey?[0,-1]:[0,1],o,r);return s.col===i?{type:"native"}:{type:"move",...s}}case"Backspace":case"Delete":return t==="ready"?{type:"typing"}:{type:"native"};default:return e.key.length===1&&t==="ready"?{type:"typing"}:{type:"native"}}}var vn={heading:"Data",addCategory:"Add category",addSeries:"Add series",addCategoryShort:"Cat",addSeriesShort:"Series",removeCategory:"Remove category",removeSeries:"Remove series",categories:"Categories",seriesName:"Series {number}",categoryLabel:"Categories {number}",valueCell:"{name} value {number}",summary:"{series} series \xB7 {categories} categories",invalidNumber:"Enter a number"};function ce(e,t){return e.replace(/\{\{?(\w+)\}?\}/g,(n,i)=>i in t?String(t[i]):n)}var ua=`:host {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1-5);
	min-width: 0;
	font-family: var(--office-font);
	font-size: var(--office-font-size-xs);
	color: var(--office-foreground);
}
:host([hidden]),
[hidden] {
	display: none !important;
}
.head {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
}
.heading {
	font-weight: var(--office-font-weight-bold);
}
.actions {
	display: flex;
	gap: var(--office-space-1);
	margin-inline-start: auto;
}
.actions button {
	min-height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-surface);
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.actions button:hover {
	background: var(--office-selected);
}
.summary,
.status {
	color: var(--office-muted-foreground);
}
.status:empty {
	display: none;
}
/* Wide sheets scroll inside the element; the pane around it never scrolls sideways. */
.scroll {
	overflow-x: auto;
}
table {
	width: 100%;
	border-collapse: collapse;
}
th,
td {
	min-width: calc(var(--office-space-4) * 4);
	padding: var(--office-space-px);
	border: var(--office-border-width) solid var(--office-border);
	font-weight: normal;
	text-align: start;
}
thead th,
th.category {
	background: var(--office-surface);
}
/* The category column stays in view while the value columns scroll. */
th.corner,
th.category {
	position: sticky;
	inset-inline-start: 0;
	z-index: 1;
}
.header {
	display: flex;
	align-items: center;
	gap: var(--office-space-0);
}
.cell {
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius-xs);
	background: transparent;
	color: inherit;
	font: inherit;
	outline: none;
}
td .cell {
	text-align: end;
	font-variant-numeric: tabular-nums;
}
.cell:focus {
	border-color: var(--office-accent);
	background: var(--office-background);
}
.cell:disabled {
	opacity: 0.6;
}
/* The cell of the chart part picked on the canvas. */
.cell.highlight {
	box-shadow: inset 0 0 0 var(--office-border-width) var(--office-accent);
}
.remove {
	flex: none;
	width: var(--office-icon-size-md);
	padding: 0;
	border: none;
	background: transparent;
	color: var(--office-muted-foreground);
	cursor: pointer;
}
.remove:hover {
	color: var(--office-danger);
}
@media (pointer: coarse), (max-width: 767px) {
	.actions button,
	.remove {
		min-width: var(--office-touch-target);
		min-height: var(--office-touch-target);
	}
}
`,ha={categories:[],series:[]},pa=class extends ${static styles=x(ua);static properties={data:{attribute:!1},highlight:{attribute:!1},disabled:{type:Boolean,reflect:!0},locale:{type:String}};text=vn;mode="ready";invalid=!1;highlightKey=null;constructor(){super(),this.data=ha,this.highlight=null,this.disabled=!1,this.locale=""}get labels(){return this.text}set labels(e){this.text={...vn,...e},this.requestUpdate("labels")}get language(){return this.locale||globalThis.navigator?.language||void 0}parse=e=>Je(e,this.language);cellText(e,t){if(e===0)return this.data.series[t-1]?.name??"";if(t===0)return this.data.categories[e-1]??"";let n=this.data.series[t-1]?.values[e-1];return typeof n=="number"?Xe(n,this.language):""}emitEdits(e){if(e.length===0||this.disabled)return;this.data=at(this.data,e);let t={edits:e,data:this.data};this.fire("office-chart-data-change",t)}position(e){return{row:Number(e.dataset.row),col:Number(e.dataset.col)}}commit(e){let t=this.position(e);if(e.value===this.cellText(t.row,t.col))return;let n=st(t,e.value,this.parse);this.invalid=n===null,n&&this.emitEdits([n]),this.requestUpdate()}focusCell(e,t){let n=this.renderRoot.querySelector(`input[data-row="${e}"][data-col="${t}"]`);n?.focus(),n?.select()}onKeyDown(e){e.stopPropagation();let t=e.target,{row:n,col:i}=this.position(t),o=this.data.categories.length+1,r=this.data.series.length+1,a=fa(e,this.mode,n,i,o,r);if(a.type!=="native"){if(a.type==="typing"){this.mode="enter";return}e.preventDefault(),a.type==="edit"?(this.mode="edit",t.setSelectionRange(t.value.length,t.value.length)):a.type==="revert"?(t.value=this.cellText(n,i),this.mode="ready",this.invalid=!1,this.requestUpdate(),t.select()):(this.commit(t),this.focusCell(a.row,a.col))}}onFocus(e){this.mode="ready",e.target.select()}onPaste(e){e.stopPropagation();let t=e.clipboardData?.getData("text/plain")??"";if(!/[\t\n\r]/.test(t.replace(/\r?\n$/,"")))return;e.preventDefault();let n=this.position(e.target);this.emitEdits(lt(this.data,n,Qe(t),this.parse))}updated(){let{highlight:e}=this,t=e?`${e.series}:${e.point??""}`:null;t!==null&&t!==this.highlightKey&&this.renderRoot.querySelector(".highlight")?.scrollIntoView?.({block:"nearest",inline:"nearest"}),this.highlightKey=t}cell(e,t,n,i){return c`<input
			type="text"
			class=${i?"cell highlight":"cell"}
			inputmode=${e>0&&t>0?"decimal":"text"}
			data-row=${e}
			data-col=${t}
			aria-label=${n}
			?disabled=${this.disabled}
			.value=${N(this.cellText(e,t))}
			@focus=${this.onFocus}
			@keydown=${this.onKeyDown}
			@change=${o=>this.commit(o.target)}
			@paste=${this.onPaste}
			@copy=${o=>o.stopPropagation()}
			@cut=${o=>o.stopPropagation()}
		/>`}removeButton(e,t){return c`<button
			type="button"
			class="remove"
			title=${e}
			aria-label=${e}
			@click=${()=>this.emitEdits([t])}
			>×</button
		>`}render(){let{categories:e,series:t}=this.data,n=this.text,i=!this.disabled,o=this.highlight;return c`<div class="head"
				><span class="heading">${n.heading}</span>${i?c`<span class="actions"
								><button
									type="button"
									data-action="add-category"
									title=${n.addCategory}
									aria-label=${n.addCategory}
									@click=${()=>this.emitEdits([{kind:"add-category"}])}
									>+ ${n.addCategoryShort}</button
								><button
									type="button"
									data-action="add-series"
									title=${n.addSeries}
									aria-label=${n.addSeries}
									@click=${()=>this.emitEdits([{kind:"add-series"}])}
									>+ ${n.addSeriesShort}</button
								></span
							>`:v}</div
			><div class="summary"
				>${ce(n.summary,{series:t.length,categories:e.length})}</div
			><div class="scroll"
				><table role="grid" aria-label=${n.heading}
					><thead
						><tr
							><th class="corner" aria-label=${n.categories}></th>${t.map((r,a)=>c`<th
										><span class="header"
											>${this.cell(0,a+1,ce(n.seriesName,{number:a+1}),o?.series===a&&o.point===void 0)}${i&&t.length>1?this.removeButton(n.removeSeries,{kind:"remove-series",series:a}):v}</span
										></th
									>`)}</tr
						></thead
					><tbody
						>${e.map((r,a)=>c`<tr
									><th class="category"
										><span class="header"
											>${this.cell(a+1,0,ce(n.categoryLabel,{number:a+1}),!1)}${i&&e.length>1?this.removeButton(n.removeCategory,{kind:"remove-category",category:a}):v}</span
										></th
									>${t.map((s,l)=>c`<td
												>${this.cell(a+1,l+1,ce(n.valueCell,{name:s.name,number:a+1}),o?.series===l&&o.point===a)}</td
											>`)}</tr
								>`)}</tbody
					></table
				></div
			><div class="status" role="status">${this.invalid?n.invalidNumber:""}</div>`}},Fs=k("office-ui-chart-data-sheet",()=>pa),ba=`:host {
	display: none;
	position: fixed;
	inset: 0;
	/* Above popovers and the File backstage the job is started from. */
	z-index: calc(var(--office-z-popover) + 100);
	align-items: center;
	justify-content: center;
}
:host([open]) {
	display: flex;
}
.backdrop {
	position: absolute;
	inset: 0;
	background: var(--office-overlay);
}
.box {
	position: relative;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: var(--office-space-3);
	width: min(calc(100vw - 2 * var(--office-space-4)), 24rem);
	padding: var(--office-space-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-lg);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
	font-family: var(--office-font);
}
h2 {
	margin: 0;
	font-size: var(--office-font-size);
	font-weight: 600;
}
.track {
	height: var(--office-space-2-5);
	overflow: hidden;
	border-radius: var(--office-radius-full);
	background: var(--office-selected);
}
.fill {
	height: 100%;
	border-radius: inherit;
	background: var(--office-accent);
	transition: width 300ms ease-out;
}
.row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-2);
	font-size: var(--office-font-size-xs);
	color: var(--office-muted-foreground);
}
.percent {
	font-variant-numeric: tabular-nums;
}
.actions {
	display: flex;
	justify-content: flex-end;
}
button {
	box-sizing: border-box;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1-5) var(--office-space-3-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: 500 var(--office-font-size) / 1.2 var(--office-font);
	cursor: pointer;
}
button:hover {
	background: var(--office-selected);
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (prefers-reduced-motion: reduce) {
	.fill {
		transition: none;
	}
}
@media (pointer: coarse) {
	button {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.fill {
		background: Highlight;
	}
	.track {
		border: var(--office-border-width) solid CanvasText;
	}
}
`;function ga(e){return Number.isFinite(e)?Math.min(100,Math.max(0,Math.round(e))):0}var va=class extends ${static cancelEvent="office-progress-cancel";static testIdPrefix="office-progress";static styles=x(ba);model={open:!1,title:"",progress:0,status:""};wasOpen=!1;returnFocus=null;constructor(){super(),this.addEventListener("keydown",e=>this.onKey(e)),this.addEventListener("mousedown",e=>this.onPress(e))}get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}get cancelButton(){return this.renderRoot.querySelector("button")}onKey(e){this.model.open&&(e.key==="Tab"||e.key==="Escape")&&(e.preventDefault(),e.stopPropagation(),this.cancelButton?.focus())}onPress(e){if(!this.model.open)return;let t=this.cancelButton;t&&e.composedPath().includes(t)||e.preventDefault()}cancel(){this.fire(this.constructor.cancelEvent,{})}willUpdate(){this.toggleAttribute("open",this.model.open)}updated(e){let t=this.model.open;if(t&&!this.wasOpen){let n=oe(this.ownerDocument);this.returnFocus=n&&n!==this.ownerDocument.body?n:null,this.cancelButton?.focus()}else if(!t&&this.wasOpen){let n=this.returnFocus;this.returnFocus=null,n?.focus?.()}this.wasOpen=t}render(){let{testIdPrefix:e}=this.constructor,t=this.model;if(!t.open)return c``;let n=ga(t.progress);return c`
			<div class="backdrop"></div>
			<div
				class="box"
				role="dialog"
				aria-modal="true"
				aria-labelledby="title"
				aria-describedby="status"
				data-testid="${e}-dialog"
			>
				<h2 id="title">${t.title}</h2>
				<div
					class="track"
					role="progressbar"
					aria-labelledby="title"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow=${n}
					data-testid="${e}-bar"
				>
					<div class="fill" style="width:${n}%"></div>
				</div>
				<div class="row">
					<span id="status" aria-live="polite">${t.status}</span>
					<span class="percent" aria-hidden="true">${n}%</span>
				</div>
				<div class="actions">
					<button type="button" data-testid="${e}-cancel" @click=${()=>this.cancel()}
						>${t.cancelLabel??"Cancel"}</button
					>
				</div>
			</div>
		`}},Os=k("office-ui-progress-dialog",()=>va),ma=["en","fr","de","es","zh-CN","ja","ko"];function ya(e){return/^zh(?:[-_]|$)/iu.test(e??"")?"zh-CN":Te(e,ma,"en")}var wa={en:{securityTitle:"Macro Settings",securityOn:"Disable VBA macros with notification: a file opens with its macros disabled, and they run only after you select Enable Content on its message bar. Enabling lasts until the file is closed. This app sets this; it cannot be changed here.",securityOff:"Disable VBA macros without notification: this app has turned macros off."},fr:{securityTitle:"Param\xE8tres des macros",securityOn:"D\xE9sactiver les macros VBA avec notification : un fichier s'ouvre avec ses macros d\xE9sactiv\xE9es, qui ne s'ex\xE9cutent qu'apr\xE8s avoir s\xE9lectionn\xE9 Activer le contenu dans sa barre de messages. L'activation dure jusqu'\xE0 la fermeture du fichier. Ce param\xE8tre est fix\xE9 par cette application et ne peut pas \xEAtre modifi\xE9 ici.",securityOff:"D\xE9sactiver les macros VBA sans notification : cette application a d\xE9sactiv\xE9 les macros."},de:{securityTitle:"Makroeinstellungen",securityOn:"VBA-Makros mit Benachrichtigung deaktivieren: Eine Datei wird mit deaktivierten Makros ge\xF6ffnet; sie werden erst ausgef\xFChrt, nachdem Sie in der Meldungsleiste \u201EInhalt aktivieren\u201C gew\xE4hlt haben. Die Aktivierung gilt, bis die Datei geschlossen wird. Diese App legt die Einstellung fest; sie kann hier nicht ge\xE4ndert werden.",securityOff:"VBA-Makros ohne Benachrichtigung deaktivieren: Diese App hat Makros ausgeschaltet."},es:{securityTitle:"Configuraci\xF3n de macros",securityOn:"Deshabilitar macros de VBA con notificaci\xF3n: un archivo se abre con sus macros deshabilitadas, que solo se ejecutan despu\xE9s de seleccionar Habilitar contenido en su barra de mensajes. La habilitaci\xF3n dura hasta que se cierra el archivo. Esta aplicaci\xF3n fija esta opci\xF3n; no se puede cambiar aqu\xED.",securityOff:"Deshabilitar macros de VBA sin notificaci\xF3n: esta aplicaci\xF3n ha desactivado las macros."},"zh-CN":{securityTitle:"\u5B8F\u8BBE\u7F6E",securityOn:"\u7981\u7528 VBA \u5B8F,\u5E76\u53D1\u51FA\u901A\u77E5:\u6587\u4EF6\u6253\u5F00\u65F6\u5176\u5B8F\u5904\u4E8E\u7981\u7528\u72B6\u6001,\u53EA\u6709\u5728\u6D88\u606F\u680F\u4E2D\u9009\u62E9\u201C\u542F\u7528\u5185\u5BB9\u201D\u540E\u624D\u4F1A\u8FD0\u884C\u3002\u542F\u7528\u72B6\u6001\u6301\u7EED\u5230\u6587\u4EF6\u5173\u95ED\u4E3A\u6B62\u3002\u6B64\u8BBE\u7F6E\u7531\u6B64\u5E94\u7528\u51B3\u5B9A,\u65E0\u6CD5\u5728\u6B64\u5904\u66F4\u6539\u3002",securityOff:"\u7981\u7528 VBA \u5B8F,\u4E14\u4E0D\u901A\u77E5:\u6B64\u5E94\u7528\u5DF2\u5173\u95ED\u5B8F\u3002"},ja:{securityTitle:"\u30DE\u30AF\u30ED\u306E\u8A2D\u5B9A",securityOn:"\u8B66\u544A\u3057\u3066 VBA \u30DE\u30AF\u30ED\u3092\u7121\u52B9\u306B\u3059\u308B: \u30D5\u30A1\u30A4\u30EB\u306F\u30DE\u30AF\u30ED\u304C\u7121\u52B9\u306A\u72B6\u614B\u3067\u958B\u304D\u3001\u30E1\u30C3\u30BB\u30FC\u30B8 \u30D0\u30FC\u3067 [\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u6709\u52B9\u5316] \u3092\u9078\u629E\u3057\u305F\u5F8C\u306B\u306E\u307F\u5B9F\u884C\u3055\u308C\u307E\u3059\u3002\u6709\u52B9\u5316\u306F\u30D5\u30A1\u30A4\u30EB\u3092\u9589\u3058\u308B\u307E\u3067\u7D9A\u304D\u307E\u3059\u3002\u3053\u306E\u8A2D\u5B9A\u306F\u3053\u306E\u30A2\u30D7\u30EA\u304C\u6C7A\u3081\u3066\u304A\u308A\u3001\u3053\u3053\u3067\u306F\u5909\u66F4\u3067\u304D\u307E\u305B\u3093\u3002",securityOff:"\u8B66\u544A\u305B\u305A\u306B VBA \u30DE\u30AF\u30ED\u3092\u7121\u52B9\u306B\u3059\u308B: \u3053\u306E\u30A2\u30D7\u30EA\u306F\u30DE\u30AF\u30ED\u3092\u30AA\u30D5\u306B\u3057\u3066\u3044\u307E\u3059\u3002"},ko:{securityTitle:"\uB9E4\uD06C\uB85C \uC124\uC815",securityOn:"\uC54C\uB9BC\uC774 \uD3EC\uD568\uB41C VBA \uB9E4\uD06C\uB85C \uC0AC\uC6A9 \uC548 \uD568: \uD30C\uC77C\uC740 \uB9E4\uD06C\uB85C\uAC00 \uAEBC\uC9C4 \uC0C1\uD0DC\uB85C \uC5F4\uB9AC\uBA70 \uBA54\uC2DC\uC9C0 \uD45C\uC2DC\uC904\uC5D0\uC11C [\uCF58\uD150\uCE20 \uC0AC\uC6A9]\uC744 \uC120\uD0DD\uD55C \uD6C4\uC5D0\uB9CC \uC2E4\uD589\uB429\uB2C8\uB2E4. \uC0AC\uC6A9 \uC0C1\uD0DC\uB294 \uD30C\uC77C\uC744 \uB2EB\uC744 \uB54C\uAE4C\uC9C0 \uC720\uC9C0\uB429\uB2C8\uB2E4. \uC774 \uC124\uC815\uC740 \uC774 \uC571\uC774 \uC815\uD558\uBA70 \uC5EC\uAE30\uC11C \uBC14\uAFC0 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",securityOff:"\uC54C\uB9BC \uC5C6\uC774 VBA \uB9E4\uD06C\uB85C \uC0AC\uC6A9 \uC548 \uD568: \uC774 \uC571\uC774 \uB9E4\uD06C\uB85C\uB97C \uAED0\uC2B5\uB2C8\uB2E4."}};function Ps(e){return wa[ya(e)]}var ka={theme:"theme",embedded:"embedded",custom:"custom",all:"all"};function hl(e={}){let t=[],n=new Set,i=d=>{let f=d?.trim();if(!f)return;let h=f.toLowerCase();if(!n.has(h))return n.add(h),f},o=i(e.themeFonts?.heading);o&&t.push({family:o,themeRole:"heading"});let r=i(e.themeFonts?.body);r&&t.push({family:r,themeRole:"body"});let a=Ye(e.embeddedFonts,i),s=Ye(e.customFonts,i),l=Ye(e.allFonts,i);return[{id:"theme",entries:t},{id:"embedded",entries:a},{id:"custom",entries:s},{id:"all",entries:l}].filter(d=>d.entries.length>0).map(d=>({...d,labelKey:e.labelKeys?.[d.id]??ka[d.id]}))}function Ye(e,t){let n=[];for(let i of e??[]){let o=t(i);o&&n.push({family:o})}return n}var xa=[".ttf",".otf",".woff",".woff2"],gl=[...xa,"font/ttf","font/otf","font/woff","font/woff2"].join(","),$a=[[/thin|hairline/iu,"100"],[/extralight|ultralight/iu,"200"],[/light/iu,"300"],[/medium/iu,"500"],[/semibold|demibold/iu,"600"],[/extrabold|ultrabold/iu,"800"],[/black|heavy/iu,"900"],[/bold/iu,"700"]],Ca=["extralight","ultralight","extrabold","ultrabold","semibold","demibold","hairline","oblique","regular","italic","medium","normal","light","black","heavy","bold","book","thin"];function Aa(e){let t=e.length;for(;t>0;){let n=e[t-1];if(n!=="-"&&n!=="_"&&!/\s/u.test(n))break;t-=1}return e.slice(0,t)}function Sa(e){for(let t of Ca)if(e.length>=t.length&&e.slice(e.length-t.length).toLowerCase()===t)return e.slice(0,e.length-t.length);return e}function Ta(e){let t=e.replace(/\.[^.]+$/u,""),n=/(?:italic|oblique)(?![a-z])/iu.test(t),i="400";for(let[a,s]of $a)if(a.test(t)){i=s;break}let o=t,r;do r=o,o=Sa(Aa(o));while(o!==r);return o=o.replace(/[-_]+/gu," ").replace(/\s+/gu," ").trim(),{family:o,weight:i,style:n?"italic":"normal"}}async function vl(e,t){let n=t??(typeof document>"u"?void 0:document.fonts);if(!n||typeof FontFace>"u")return null;let i=Ta(e.name);if(!i.family)return null;let o=await Lt(i.family,await e.arrayBuffer(),{weight:i.weight,style:i.style});return o?(n.add(o),Ee(n),{family:i.family,descriptor:i,dispose:()=>{n.delete(o)&&Ee(n)}}):null}export{N as a,mn as b,Vn as c,Kn as d,as as e,ss as f,ri as g,si as h,ls as i,hi as j,mi as k,cs as l,ds as m,fs as n,us as o,hs as p,ps as q,bs as r,gs as s,vs as t,Oi as u,ms as v,En as w,Ii as x,ys as y,ao as z,ws as A,j as B,ks as C,xs as D,yo as E,Ao as F,Go as G,Yo as H,Zo as I,$s as J,Cs as K,As as L,Ss as M,Rr as N,Ts as O,Es as P,zs as Q,Ls as R,Bs as S,Ds as T,Fs as U,Os as V,ya as W,wa as X,Ps as Y,hl as Z,gl as _,vl as $};
/*! Bundled license information:

lit-html/directives/live.js:
lit-html/static.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
