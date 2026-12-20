import{a as M,c as de}from"./chunk-TNNMLPIG.js";import{c as le}from"./chunk-2VNMOQNA.js";import{d as _}from"./chunk-VMGDZMOW.js";import{a as re,c as ne,d as B,e as $}from"./chunk-FRRK632R.js";import{b as z,g as V,h as R,i as oe,j as U}from"./chunk-HA7UOXAY.js";import"./chunk-B6E2PJUJ.js";import"./chunk-HKOZCROQ.js";import{a as ae}from"./chunk-U5OV2DB3.js";import"./chunk-RWJIKQ6D.js";import"./chunk-OJVHUIDS.js";import"./chunk-ZQYAMGNG.js";import"./chunk-35X6SMGT.js";import"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import"./chunk-NGSZAH5R.js";import"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import"./chunk-7LYZKZJY.js";import"./chunk-VOIQKSCG.js";import"./chunk-YM7UXCB6.js";import"./chunk-DEWDVMZ7.js";import"./chunk-BIU4JXNC.js";import{d as I,e as te,j as ie}from"./chunk-ZBZHSMGR.js";import"./chunk-4KSOS27X.js";import"./chunk-WXD34PVO.js";import{Ad as X,Bd as Z,Cd as ee,J as D,K as j,Sc as q,f as Y,sd as O,td as C,ud as E,ue as P,vd as G,wd as J,xd as N,yd as Q,zd as W}from"./chunk-GXX7XH7D.js";import"./chunk-ND6NYEFI.js";import"./chunk-KNDHACIF.js";import"./chunk-UGXM4JKO.js";import"./chunk-3DZJH4D6.js";import"./chunk-N6LMABSS.js";import"./chunk-3YLHYR2I.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-WZDDPCN4.js";import"./chunk-Z2XKUWDE.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";function pe(t,o){let a=re(t,"outlining");if(!a)return;let s,c=new Map,r=(v,p,d,f=p,w)=>{let x=oe(f,d,{type:"outline",key:v},{caption:p,name:p,inline:w==="inline",large:w==="large"});return c.set(v,{control:x,label:f}),x},b=Array.from({length:9},(v,p)=>[String(p+1),String(p+1)]),g=z("Show Level",[...b,["10","All Levels"]],v=>({type:"outline",key:"level",value:Number(v)})),m=z("Outline Level",[...b,["10","Body Text"]],v=>({type:"outline",key:"paragraphLevel",value:Number(v)}));c.set("paragraphLevel",{control:m,label:"Outline Level"});let u=document.createElement("label");return u.className="dve-outline-filter",u.append("Show Level",g),a.append(V("Outline Tools",U(R(r("promote","Promote","promote","Promote in Outline"),m,r("demote","Demote","demote","Demote in Outline")),R(r("up","Move Up","moveUp","Move Up in Outline"),r("down","Move Down","moveDown","Move Down in Outline"),r("expand","Expand","next"),r("collapse","Collapse","previous"))),U(u,r("format","Show Text Formatting","formatPainter",void 0,"inline"),r("firstLine","Show First Line Only","lineNumbers",void 0,"inline"))),V("Close",r("close","Close Outline View","close",void 0,"large"))),ie(a,o),$(t,"outlining","contextual",!1),B(t,"outlining"),_(t),{sync(v,p,d,{enabled:f,reasons:w,levels:x,paragraphLevel:L},e){g.value=String(v),m.value=L===void 0?"":String(L);for(let i of m.options)i.disabled=!x.has(Number(i.value));if(e!==s){s=e;for(let i of[g,m])for(let n of i.options)Number(n.value)<10&&(n.textContent=te(e,"outline.levelNumber",{level:n.value}))}for(let[i,{control:n,label:h}]of c){let l=i==="format"?p:i==="firstLine"?d:void 0;if(l!==void 0&&n.setAttribute("aria-pressed",String(l)),n.disabled=!f.has(i),n.disabled){let k=I(e,w.get(i)??"Unavailable for the current selection");n.title=k,n.setAttribute("aria-description",k)}else n.removeAttribute("aria-description"),n.title=I(e,h)}},dispose(){ne(t)==="outlining"&&B(t,"view"),$(t,"outlining","contextual",!0),a.replaceChildren(),_(t)}}}var me={content:"outline.reason.trackedMoveContent",revisions:"outline.reason.trackedMoveRevisions",boundary:"outline.reason.trackedMoveBoundary"},se=t=>!!t.trackChanges||P(t.protection);function H(t){let{protection:o}=t.model;return t.editable&&(!o?.enforced||P(o))}function ce(t,o){return!!(o&&!(t.collaborating&&o.steps.some(a=>a instanceof Y)))}function F(t,o,a,s){if(!H(o))return;let c="level"in s?X(t,o.model,a,s.level):W(t,o.model,a,s.direction);return ce(o,c)?c:void 0}function ve(t,o,a,s,c){if(H(o))return se(o.model)||o.forcesTracking===!0?ee(t,a,s,c,{author:o.author||"Author",...o.revisionIds?{nextId:o.revisionIds}:{}}):J(t,a,s,c)}function fe(t,o,a,s,c){let r=new Set(["firstLine","format","close"]),b=new Map,g=new Set,m={enabled:r,reasons:b,levels:g,paragraphLevel:void 0};if(!s||(s.end>s.index+1&&r.add(c.has(s.id)?"expand":"collapse"),!H(o)))return m;let u=N(t,a);if(u.length){let p=u[0]?.level;u.every(d=>d.level===p)&&(m.paragraphLevel=p);for(let d=1;d<=O;d++)(u.every(f=>f.level===d)||F(t,o,u,{level:d}))&&g.add(d);g.size&&r.add("paragraphLevel")}for(let[p,d]of[["promote",-1],["demote",1]])u.some(f=>Q(f,d))&&(F(t,o,u,{direction:d})?r.add(p):b.set(p,"outline.reason.sharedStyle"));let v=a[s.end]?.pos??t.doc.content.size;if(t.selection.to>=v)return m;for(let[p,d]of[["up",-1],["down",1]]){if(!G(a,s,d))continue;let f=se(o.model)||o.forcesTracking===!0?Z(t,a,s,d):void 0;f?b.set(p,me[f]):r.add(p)}return m}var be=`.dve-canvas[data-document-view='outline'] {
	background: var(--surface);
	padding: clamp(0.75rem, 3vw, 2rem);
}
[data-document-view='outline'] > .dve-paper {
	width: calc(100% / var(--dve-zoom, 1)) !important;
	min-height: 0 !important;
	padding: 0 !important;
	column-count: auto !important;
	box-shadow: none;
}
[data-document-view='outline'] > :is(.dve-header-footer-slot, .dve-notes-container),
[data-document-view='outline'] .ProseMirror > .dve-outline-hidden {
	display: none !important;
}
[data-document-view='outline'] .ProseMirror > p.dve-outline-block {
	position: relative;
	margin-inline-start: min(var(--dve-outline-indent), 24%) !important;
	padding-inline-start: 1.25rem;
	overflow-wrap: anywhere;
}
[data-document-view='outline'] .ProseMirror > table.dve-outline-block {
	max-inline-size: 100%;
}
.dve-outline-marker {
	position: absolute;
	inset-block-start: 0.12em;
	inset-inline-start: 0;
	display: grid;
	place-items: center;
	box-sizing: border-box;
	width: 0.85rem;
	height: 0.85rem;
	font:
		12px/1 system-ui,
		sans-serif;
	text-indent: 0;
	pointer-events: none;
}
.dve-outline-marker:not([data-marker='bullet']) {
	border: 1px solid currentColor;
	border-radius: 2px;
}
.dve-outline-marker[data-marker='plus']::before {
	content: '+';
}
.dve-outline-marker[data-marker='minus']::before {
	content: '\u2212';
}
.dve-outline-marker[data-marker='bullet']::before {
	content: '\u2022';
}
[data-outline-first-line] .dve-outline-block[data-outline-body] {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 1;
	overflow: hidden;
}
[data-outline-plain]
	.ProseMirror
	:is(.dve-outline-block, .dve-outline-block :not(.dve-outline-marker)) {
	font: inherit !important;
	color: inherit !important;
	text-decoration: none !important;
	background-color: transparent !important;
	letter-spacing: normal !important;
	text-shadow: none !important;
}
.ribbon-group[data-label='Outline Tools'] {
	flex-wrap: nowrap;
	max-width: none;
}
.ribbon-group[data-label='Outline Tools'] .ribbon-row {
	flex: none;
}
.ribbon-group[data-label='Outline Tools'] :is(select, button.ribbon-inline) {
	height: 24px;
}
.dve-outline-filter {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	padding-inline: 6px;
	white-space: nowrap;
}
`;function Ae(t){let o=le(t,be),{canvas:a,toolbar:s}=t,c=s&&pe(s,t.locale()),r=new Set,b=O,g=!0,m=!1,u,v=!1,p=de(e=>{let i=C(e,t.model()),n=E(i,b,r),h=j.create(e,i.flatMap(l=>{let k=l.level<O,S=n[l.index],y={class:S?"dve-outline-block":"dve-outline-hidden"};k?(y.role="heading",y["aria-level"]=String(l.level)):l.node.type.name==="paragraph"&&(y["data-outline-body"]="");let T=[];if(l.node.type.name==="paragraph"&&(y.style=`--dve-outline-indent:${l.indent*1.1}rem`,S)){let K=l.end<=l.index+1?"bullet":r.has(l.id)?"plus":"minus";T.push(D.widget(l.pos+1,ue=>{let A=ue.dom.ownerDocument.createElement("span");return A.className="dve-outline-marker",A.dataset.marker=K,A.setAttribute("aria-hidden","true"),A},{side:-1,key:K,ignoreSelection:!0}))}return T.push(D.node(l.pos,l.pos+l.node.nodeSize,y)),T}));return{entries:i,visible:n,decorations:h,collapsed:r}}),d=e=>({editable:e.editable,model:t.model(),collaborating:t.collaborating?.()??!1,forcesTracking:t.forcesTracking?.()??!1,author:t.reviewAuthor?.()??"Author",revisionIds:t.revisionIds?.()});function f(e,i){let n=e.selection.$from.index(0);return M.getState(e)?.visible[n]?i[n]:void 0}function w(e){if(v||!e||e.isDestroyed)return;e!==u&&(u=e,e.updateState(e.state.reconfigure({plugins:[p,...e.state.plugins]})));let i=M.getState(e.state)?.entries??[],n=f(e.state,i),h=fe(e.state,d(e),i,n,r);c?.sync(b,g,m,h,t.locale())}function x(e){e.dispatch(e.state.tr.setMeta(M,!0))}function L(e,i){i&&q(e.state,e.dispatch,i.scrollIntoView()),ae(e)}return{sync:w,run(e){let i=u;if(!i||i.isDestroyed)return;let{state:n}=i,h=M.getState(n)?.entries??[],l=f(n,h);switch(e.key){case"level":if(!Number.isInteger(e.value)||e.value<1||e.value>O)return;b=e.value,r.clear(),x(i);break;case"expand":case"collapse":if(!l||l.end<=l.index+1)return;e.key==="expand"?r.delete(l.id):r.add(l.id),x(i);break;case"format":g=!g,a.toggleAttribute("data-outline-plain",!g);break;case"firstLine":m=!m,a.toggleAttribute("data-outline-first-line",m);break;case"up":case"down":{if(!l)return;let k=e.key==="up"?-1:1;L(i,ve(n,d(i),h,l,k));break}case"promote":case"paragraphLevel":case"demote":{let k=N(n,h),S=F(n,d(i),k,e.key==="paragraphLevel"?{level:e.value}:{direction:e.key==="promote"?-1:1});if(S){let y=C(S.doc,t.model());E(y,b,r)[S.selection.$from.index(0)]||(b=O,r.clear())}L(i,S);break}case"close":return}w(i)},dispose(){v=!0,u&&!u.isDestroyed&&u.updateState(u.state.reconfigure({plugins:u.state.plugins.filter(e=>e!==p)})),a.removeAttribute("data-outline-plain"),a.removeAttribute("data-outline-first-line"),c?.dispose(),o.remove()}}}export{Ae as mountView};
