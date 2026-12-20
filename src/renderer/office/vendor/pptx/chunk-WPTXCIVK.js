import{a as g}from"./chunk-A3W3YLJ5.js";import{f as _,i as T,k,o as C,s as P,x as E}from"./chunk-JOBBE2TZ.js";import{g as w}from"./chunk-UUNCPDUX.js";var B={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},D=e=>(...t)=>({_$litDirective$:e,values:t}),m=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,o,l){this._$Ct=t,this._$AM=o,this._$Ci=l}_$AS(t,o){return this.update(t,o)}update(t,o){return this.render(...o)}};var{I:U}=k,R=e=>e;var N=e=>e.strings===void 0,H=()=>document.createComment(""),p=(e,t,o)=>{let l=e._$AA.parentNode,n=t===void 0?e._$AB:t._$AA;if(o===void 0){let f=l.insertBefore(H(),n),r=l.insertBefore(H(),n);o=new U(f,r,e,e.options)}else{let f=o._$AB.nextSibling,r=o._$AM,d=r!==e;if(d){let s;o._$AQ?.(e),o._$AM=e,o._$AP!==void 0&&(s=e._$AU)!==r._$AU&&o._$AP(s)}if(f!==n||d){let s=o._$AA;for(;s!==f;){let h=R(s).nextSibling;R(l).insertBefore(s,n),s=h}}}return o},b=(e,t,o=e)=>(e._$AI(t,o),e),V={},M=(e,t=V)=>e._$AH=t,z=e=>e._$AH,$=e=>{e._$AR(),e._$AA.remove()};var j=(e,t,o)=>{let l=new Map;for(let n=t;n<=o;n++)l.set(e[n],n);return l},I=D(class extends m{constructor(e){if(super(e),e.type!==B.CHILD)throw Error("repeat() can only be used in text expressions")}dt(e,t,o){let l;o===void 0?o=t:t!==void 0&&(l=t);let n=[],f=[],r=0;for(let d of e)n[r]=l?l(d,r):r,f[r]=o(d,r),r++;return{values:f,keys:n}}render(e,t,o){return this.dt(e,t,o).values}update(e,[t,o,l]){let n=z(e),{values:f,keys:r}=this.dt(t,o,l);if(!Array.isArray(n))return this.ut=r,f;let d=this.ut??=[],s=[],h,A,i=0,c=n.length-1,a=0,u=f.length-1;for(;i<=c&&a<=u;)if(n[i]===null)i++;else if(n[c]===null)c--;else if(d[i]===r[a])s[a]=b(n[i],f[a]),i++,a++;else if(d[c]===r[u])s[u]=b(n[c],f[u]),c--,u--;else if(d[i]===r[u])s[u]=b(n[i],f[u]),p(e,s[u+1],n[i]),i++,u--;else if(d[c]===r[a])s[a]=b(n[c],f[a]),p(e,n[i],n[c]),c--,a++;else if(h===void 0&&(h=j(r,a,u),A=j(d,i,c)),h.has(d[i]))if(h.has(d[c])){let v=A.get(r[a]),y=v!==void 0?n[v]:null;if(y===null){let x=p(e,n[i]);b(x,f[a]),s[a]=x}else s[a]=b(y,f[a]),p(e,n[i],y),n[v]=null;a++}else $(n[c]),c--;else $(n[i]),i++;for(;a<=u;){let v=p(e,s[u+1]);b(v,f[a]),s[a++]=v}for(;i<=c;){let v=n[i++];v!==null&&$(v)}return this.ut=r,M(e,s),T}});var L=`:host {
	display: block;
	flex: 1 1 auto;
	min-width: 0;
}
:host([hidden]) {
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
.footer {
	box-sizing: border-box;
	display: flex;
	flex-wrap: wrap;
	justify-content: flex-end;
	gap: var(--office-space-2);
}
button {
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--office-space-1-5);
	min-width: var(--office-control-height);
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1-5) var(--office-space-3-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: 500 var(--office-font-size)/1.2 var(--office-font);
	cursor: pointer;
	touch-action: manipulation;
}
button:hover:not(:disabled) {
	background: var(--office-selected);
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
button.primary:hover:not(:disabled) {
	opacity: 0.9;
	background: var(--office-accent);
}
button.warning {
	border-color: var(--office-warning);
	background: var(--office-warning);
	color: var(--office-warning-foreground);
}
button.warning:hover:not(:disabled) {
	opacity: 0.9;
	background: var(--office-warning);
}
button.danger {
	border-color: var(--office-danger);
	background: var(--office-danger);
	color: var(--office-danger-foreground);
}
button.danger:hover:not(:disabled) {
	opacity: 0.9;
	background: var(--office-danger);
}
button.start {
	margin-right: auto;
}
button.busy::before {
	content: '';
	width: var(--office-icon-size-sm);
	height: var(--office-icon-size-sm);
	border: var(--office-border-width-thick) solid currentColor;
	border-right-color: transparent;
	border-radius: 50%;
	animation: office-footer-spin var(--office-duration-spin) linear infinite;
}
@keyframes office-footer-spin {
	to {
		transform: rotate(360deg);
	}
}
@media (prefers-reduced-motion: reduce) {
	button.busy::before {
		animation: none;
	}
}
button:disabled {
	cursor: not-allowed;
	opacity: 0.55;
}
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
@media (pointer: coarse), (max-width: 767px) {
	button {
		min-width: var(--office-target-size-touch);
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	button,
	button.primary,
	button.warning,
	button.danger {
		border-color: ButtonText;
		background: ButtonFace;
		color: ButtonText;
	}
	button:hover:not(:disabled) {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
	}
	button.primary {
		border-width: var(--office-border-width-thick);
	}
	button:focus-visible {
		outline-color: Highlight;
	}
}
`,S=class extends P{static requestEvent="office-dialog-footer-request";static testIdPrefix="office-dialog-footer";static styles=C(L);model={actions:[]};get state(){return this.model}set state(e){this.model=e,this.requestUpdate("state")}focusAction(e){this.renderRoot.querySelector(`button[data-action="${e}"]`)?.focus()}classes(e){return[e.variant==="secondary"?"":e.variant??"",e.align==="start"?"start":"",e.busy?"busy":""].filter(Boolean).join(" ")}render(){let{requestEvent:e}=this.constructor;return _`
			<div class="footer" part="footer">
				${I(this.model.actions,t=>t.id,t=>_`<button
							type="button"
							class=${this.classes(t)}
							data-action=${t.id}
							data-testid=${g(t.testId)}
							title=${g(t.title)}
							aria-busy=${g(t.busy?"true":void 0)}
							?disabled=${t.disabled===!0||t.busy===!0}
							@click=${()=>this.fire(e,{id:t.id})}
							>${t.icon?E(t.icon,"icon"):""}${t.label}</button
						>`)}
			</div>
		`}},re=w("office-ui-dialog-footer",()=>S);export{B as a,D as b,m as c,N as d,M as e,I as f,re as g};
/*! Bundled license information:

lit-html/directive.js:
lit-html/directives/repeat.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/directive-helpers.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
