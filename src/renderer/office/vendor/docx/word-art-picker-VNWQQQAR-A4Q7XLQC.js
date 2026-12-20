import{b as W}from"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import{a as P}from"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import"./chunk-BIU4JXNC.js";import{b as U}from"./chunk-KNDHACIF.js";import{m as S,p as k,v as I,w as T,x as L}from"./chunk-UGXM4JKO.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var R=`.office-word-art {
	display: grid;
	gap: 12px;
}

.office-word-art input,
.office-word-art select {
	padding: 6px 8px;
	font: inherit;
	color: inherit;
	background: var(--office-surface);
	border: 1px solid var(--office-border);
	border-radius: 4px;
}

.office-word-art-choices {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(49px, 1fr));
	gap: 6px;
	max-height: 181px;
	overflow: auto;
}

.office-word-art-choices button {
	padding: 6px 8px;
	font:
		bold 26px Arial,
		sans-serif;
	border: 1px solid var(--office-border);
	border-radius: 4px;
	background: var(--office-surface);
	cursor: pointer;
}

.office-word-art label {
	display: grid;
	gap: 4px;
}

.office-word-art-preview {
	display: grid;
	place-items: center;
	min-height: 80px;
}

.office-word-art-preview svg {
	max-width: 100%;
}

.office-word-art-choices button[aria-pressed='true'] {
	border-color: var(--office-accent);
	background: var(--office-accent-soft);
}

@media (forced-colors: active) {
	.office-word-art-choices button[aria-pressed='true'] {
		border-color: Highlight;
		outline: 2px solid Highlight;
		outline-offset: -2px;
	}
}
`,N=["en","fr","de","es","zh-CN"],j={textNoShape:["No Transform","Aucune transformation","Keine Transformation","Sin transformaci\xF3n","\u65E0\u8F6C\u6362"],textArchUp:["Arch Up","Arc vers le haut","Bogen aufw\xE4rts","Arco hacia arriba","\u4E0A\u5F27\u5F62"],textArchDown:["Arch Down","Arc vers le bas","Bogen abw\xE4rts","Arco hacia abajo","\u4E0B\u5F27\u5F62"],textCircle:["Circle","Cercle","Kreis","C\xEDrculo","\u5706\u5F62"],textWave1:["Wave 1","Vague 1","Welle 1","Onda 1","\u6CE2\u6D6A 1"],textInflate:["Inflate","Gonfler","Aufbl\xE4hen","Inflar","\u81A8\u80C0"],textDeflate:["Deflate","D\xE9gonfler","Abflachen","Desinflar","\u6536\u7F29"],textCurveUp:["Curve Up","Courbe vers le haut","Kurve aufw\xE4rts","Curva hacia arriba","\u4E0A\u66F2\u7EBF"],textCurveDown:["Curve Down","Courbe vers le bas","Kurve abw\xE4rts","Curva hacia abajo","\u4E0B\u66F2\u7EBF"],textWave2:["Wave 2","Vague 2","Welle 2","Onda 2","\u6CE2\u6D6A 2"],textWave4:["Wave 4","Vague 4","Welle 4","Onda 4","\u6CE2\u6D6A 4"],textDoubleWave1:["Double Wave","Double vague","Doppelwelle","Onda doble","\u53CC\u6CE2\u6D6A"],textCanUp:["Can Up","Cylindre vers le haut","Zylinder aufw\xE4rts","Cilindro hacia arriba","\u4E0A\u7F50\u5F62"],textCanDown:["Can Down","Cylindre vers le bas","Zylinder abw\xE4rts","Cilindro hacia abajo","\u4E0B\u7F50\u5F62"],textButton:["Button","Bouton","Schaltfl\xE4che","Bot\xF3n","\u6309\u94AE"],textRingInside:["Ring Inside","Anneau int\xE9rieur","Ring innen","Anillo interior","\u5185\u73AF"],textRingOutside:["Ring Outside","Anneau ext\xE9rieur","Ring au\xDFen","Anillo exterior","\u5916\u73AF"],textCascadeUp:["Cascade Up","Cascade vers le haut","Kaskade aufw\xE4rts","Cascada hacia arriba","\u4E0A\u5C42\u53E0"],textCascadeDown:["Cascade Down","Cascade vers le bas","Kaskade abw\xE4rts","Cascada hacia abajo","\u4E0B\u5C42\u53E0"],textTriangle:["Triangle","Triangle","Dreieck","Tri\xE1ngulo","\u4E09\u89D2\u5F62"],textTriangleInverted:["Triangle Inverted","Triangle invers\xE9","Dreieck umgekehrt","Tri\xE1ngulo invertido","\u5012\u4E09\u89D2\u5F62"],textStop:["Stop","Arr\xEAt","Stopp","Parada","\u505C\u6B62"],textChevron:["Chevron","Chevron","Winkel","Chevron","V \u5F62"],textChevronInverted:["Chevron Inverted","Chevron invers\xE9","Winkel umgekehrt","Chevron invertido","\u5012 V \u5F62"],textInflateBottom:["Inflate Bottom","Gonfler en bas","Unten aufbl\xE4hen","Inflar abajo","\u4E0B\u90E8\u81A8\u80C0"],textInflateTop:["Inflate Top","Gonfler en haut","Oben aufbl\xE4hen","Inflar arriba","\u4E0A\u90E8\u81A8\u80C0"],textDeflateBottom:["Deflate Bottom","D\xE9gonfler en bas","Unten abflachen","Desinflar abajo","\u4E0B\u90E8\u6536\u7F29"],textDeflateTop:["Deflate Top","D\xE9gonfler en haut","Oben abflachen","Desinflar arriba","\u4E0A\u90E8\u6536\u7F29"],textSlantUp:["Slant Up","Inclinaison vers le haut","Schr\xE4g aufw\xE4rts","Inclinar hacia arriba","\u4E0A\u503E\u659C"],textSlantDown:["Slant Down","Inclinaison vers le bas","Schr\xE4g abw\xE4rts","Inclinar hacia abajo","\u4E0B\u503E\u659C"],textFadeRight:["Fade Right","Fondu vers la droite","Nach rechts verblassen","Desvanecer a la derecha","\u53F3\u6E10\u9690"],textFadeLeft:["Fade Left","Fondu vers la gauche","Nach links verblassen","Desvanecer a la izquierda","\u5DE6\u6E10\u9690"],textFadeUp:["Fade Up","Fondu vers le haut","Nach oben verblassen","Desvanecer hacia arriba","\u4E0A\u6E10\u9690"],textFadeDown:["Fade Down","Fondu vers le bas","Nach unten verblassen","Desvanecer hacia abajo","\u4E0B\u6E10\u9690"],textArchUpPour:["Arch Up Pour","Arc vers le haut vers\xE9","Bogen aufw\xE4rts gie\xDFen","Arco hacia arriba vertido","\u4E0A\u5F27\u5F62\u503E\u6CFB"],textArchDownPour:["Arch Down Pour","Arc vers le bas vers\xE9","Bogen abw\xE4rts gie\xDFen","Arco hacia abajo vertido","\u4E0B\u5F27\u5F62\u503E\u6CFB"],textCirclePour:["Circle Pour","Cercle vers\xE9","Kreis gie\xDFen","C\xEDrculo vertido","\u5706\u5F62\u503E\u6CFB"],textButtonPour:["Button Pour","Bouton vers\xE9","Schaltfl\xE4che gie\xDFen","Bot\xF3n vertido","\u6309\u94AE\u503E\u6CFB"],textDeflateInflate:["Deflate Inflate","D\xE9gonfler et gonfler","Abflachen und aufbl\xE4hen","Desinflar e inflar","\u7F29\u5C0F\u5E76\u81A8\u80C0"],textDeflateInflateDeflate:["Deflate Inflate Deflate","D\xE9gonfler, gonfler, d\xE9gonfler","Abflachen, aufbl\xE4hen, abflachen","Desinflar, inflar y desinflar","\u7F29\u5C0F\u3001\u81A8\u80C0\u3001\u7F29\u5C0F"],textPlain:["Plain","Simple","Einfach","Simple","\u666E\u901A"]};function K(d,a){let l=N.indexOf(U(a,N,"en"));return j[d]?.[l]??d}var V=0;function M(d,a,l){let r=d.ownerDocument,w=r.defaultView?.customElements;P(w),W(w);let u=r.createElement("office-ui-dialog");u.heading=a.heading,u.closeLabel=a.close;let C=r.createElement("style");C.textContent=R;let g=r.createElement("div");g.className="office-word-art";let n=r.createElement("input");n.type="text",n.setAttribute("aria-label",a.text),n.value=l?.text??a.placeholder,n.addEventListener("focus",()=>n.select(),{once:!0});let c=r.createElement("div");c.className="office-word-art-choices";let m=r.createElement("label");m.textContent=a.transform;let f=r.createElement("select"),A=l?.style.warp?.preset??"textNoShape";for(let p of new Set([...I(),A])){let i=r.createElement("option");i.value=p,i.textContent=K(p,a.locale),f.append(i)}f.value=A,m.append(f);let x=r.createElement("div");x.className="office-word-art-preview",x.setAttribute("role","img"),x.setAttribute("aria-label",a.preview);let O=`office-word-art-preview-${++V}`,v=r.createElement("office-ui-dialog-footer");return v.slot="footer",g.append(n,c,m,x),u.append(C,g,v),new Promise(p=>{let i=[...k],D=l?.style,s=l?i.findIndex(e=>S(e,l.style)):0;l&&s<0&&(s=i.push(l.style)-1);let F=()=>{let e=n.value.trim(),o=i[s];if(!o||!e)return;let{warp:t,...b}=o,h=f.value,B=h==="textNoShape"?void 0:D?.warp?.preset===h?D.warp:{preset:h,guides:[]};return{text:e,style:{...b,...B?{warp:B}:{}}}},y=()=>{let e=F();e&&(p(e),u.close())},E=()=>{let e=F();x.innerHTML=e?L({id:O,style:e.style,lines:[e.text],width:344,height:80,fontPx:32}):"";for(let[o,t]of Array.from(c.querySelectorAll("button")).entries())t.setAttribute("aria-pressed",String(o===s)),t.tabIndex=o===s?0:-1;v.state={actions:[{id:"cancel",label:a.cancel},{id:"confirm",label:a.confirm,variant:"primary",disabled:!n.value.trim()}]}};i.forEach((e,o)=>{let t=r.createElement("button");t.type="button",t.setAttribute("aria-label",a.style(o+1)),t.textContent="Aa",t.style.color=`#${e.fill}`,e.gradient&&(t.style.backgroundImage=`linear-gradient(${e.gradient.angle/6e4+90}deg, #${e.fill}, #${e.gradient.end})`,t.style.backgroundClip="text",t.style.webkitTextFillColor="transparent"),e.outline&&(t.style.webkitTextStroke=`1px #${e.outline}`),t.style.textShadow=T(e,.7)??"",t.addEventListener("click",()=>{s=o,E()}),c.append(t)}),n.addEventListener("input",E),f.addEventListener("change",E),c.addEventListener("keydown",e=>{let o=r.defaultView?.getComputedStyle(c).gridTemplateColumns.split(" ").length??1,t={ArrowLeft:-1,ArrowRight:1,ArrowUp:-o,ArrowDown:o},b=Object.entries(t).find(([h])=>h===e.key)?.[1];b===void 0&&e.key!=="Home"&&e.key!=="End"||(e.preventDefault(),s=e.key==="Home"?0:e.key==="End"?i.length-1:Math.max(0,Math.min(i.length-1,s+(b??0))),E(),c.querySelectorAll("button")[s]?.focus())}),n.addEventListener("keydown",e=>{e.key==="Enter"&&!e.isComposing&&(e.preventDefault(),y())}),v.addEventListener("office-dialog-footer-request",e=>{e.detail.id==="confirm"?y():u.close()}),u.addEventListener("office-dialog-close",()=>{p(void 0),queueMicrotask(()=>u.remove())}),E(),d.append(u),u.show()})}export{M as pickWordArt};
