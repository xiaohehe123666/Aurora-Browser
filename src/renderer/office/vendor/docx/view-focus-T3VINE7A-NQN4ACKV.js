import{c as s}from"./chunk-2VNMOQNA.js";import{d as l}from"./chunk-ZBZHSMGR.js";import"./chunk-4KSOS27X.js";import"./chunk-WXD34PVO.js";import"./chunk-GXX7XH7D.js";import"./chunk-ND6NYEFI.js";import"./chunk-KNDHACIF.js";import"./chunk-WZDDPCN4.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var v=`.dve-frame[data-focus-view] {
	position: fixed;
	inset: 0;
	z-index: 2147483647;
}
.dve-frame[data-focus-view]
	> :is(.dve-ribbon, .dve-titlebar, [data-quick-access-row], .dve-status, .dve-search-panel) {
	display: none !important;
}
.dve-frame[data-focus-view] > .dve-body > :not(.dve-canvas) {
	display: none !important;
}
.dve-focus-exit {
	align-self: center;
	margin: 0.4rem;
	padding: 0.25rem 0.8rem;
	font: inherit;
	color: var(--ink);
	background: var(--surface);
	border: 1px solid var(--line);
	border-radius: 4px;
}
`;function x(n){let{frame:e,element:d}=n,u=s(n,v),t=document.createElement("button");t.type="button",t.className="dve-focus-exit",t.addEventListener("click",n.leave);let a=()=>t.textContent=l(n.locale(),"Exit Focus");a(),e.append(t);let m=d.shadowRoot,r=()=>m?.fullscreenElement===e,o=!1,i=!1;function c(){r()?o=!0:o&&n.leave()}return e.addEventListener("fullscreenchange",c),e.requestFullscreen?.().then(()=>{i&&r()&&e.ownerDocument.exitFullscreen?.().catch(()=>{})}).catch(()=>{}),{sync:a,dispose(){i=!0,e.removeEventListener("fullscreenchange",c),r()&&e.ownerDocument.exitFullscreen?.().catch(()=>{}),t.remove(),u.remove()}}}export{x as mountView};
