import{b as Z}from"./chunk-OBJJOXPG.js";import{Cb as _,Hb as j,Mb as G,Nb as B,Pb as M,R as P,Ra as q,T as W,Wa as O,ob as z,vb as F}from"./chunk-5WNBQD7X.js";import"./chunk-D3CGWKKQ.js";import"./chunk-HFX26KGG.js";import"./chunk-CSMAMYJS.js";import"./chunk-EXPJKIIP.js";import"./chunk-DYWHYP46.js";import"./chunk-YVCPFDTW.js";import"./chunk-F4WRCAZ3.js";import"./chunk-CUGW5QWW.js";import{a as U,b as X}from"./chunk-34ZFKMAM.js";import"./chunk-47KWF2KS.js";import{a as H}from"./chunk-LJ6E3PTS.js";import"./chunk-WPTXCIVK.js";import{b as I}from"./chunk-HPUFZZVQ.js";import"./chunk-A3W3YLJ5.js";import"./chunk-H7RAACLU.js";import"./chunk-AEWGVVGO.js";import{f as y,j as w}from"./chunk-JOBBE2TZ.js";import"./chunk-UUNCPDUX.js";import"./chunk-ME22KADD.js";import"./chunk-WCVV4XSL.js";import"./chunk-R4HMFD35.js";import"./chunk-RMVGCUFC.js";import"./chunk-WFSVAVMG.js";import"./chunk-Z2JOPILP.js";import"./chunk-OWEF242K.js";import"./chunk-VUK6IWVI.js";import"./chunk-7SQHTHXK.js";import"./chunk-LA7GXOZ4.js";import"./chunk-SMPTEDEJ.js";import"./chunk-VEHU7CLX.js";import"./chunk-SEZPE3JQ.js";import"./chunk-UERJUF5H.js";import"./chunk-V3EVWTU6.js";import"./chunk-QQY7RC5K.js";import"./chunk-WZLG2MC5.js";import"./chunk-5YZ7W65Y.js";import"./chunk-27X7K73V.js";import"./chunk-I2LPY2EG.js";import"./chunk-WSRIW4BG.js";import"./chunk-MUJXVQNH.js";import"./chunk-5HXIQZ4B.js";import"./chunk-KJZDD54E.js";import"./chunk-7P5G2GR2.js";import"./chunk-Z4HOTWPM.js";import"./chunk-XTBBAVRD.js";import"./chunk-SSLEONAY.js";import"./chunk-HJ3S23QN.js";import"./chunk-LTE7PUCL.js";import"./chunk-H7IE5TVB.js";import"./chunk-OSAZ7274.js";import"./chunk-H3Q62YKI.js";import"./chunk-CLJYFIFJ.js";import"./chunk-KRUKDFXA.js";import"./chunk-BI3ZUWMN.js";import{na as N,oa as E,za as R}from"./chunk-PZBVKP2G.js";import"./chunk-VSWI3AJY.js";import"./chunk-WYFPBDFF.js";import"./chunk-QEGMPBWQ.js";import"./chunk-LFI44BJA.js";import"./chunk-ZH6RRKVA.js";import"./chunk-C5HPNXF4.js";import"./chunk-MW444ZAT.js";import"./chunk-OVHCQM7Q.js";import"./chunk-EODTUMZP.js";import"./chunk-CALOVG2N.js";import"./chunk-IHL64ZAH.js";import"./chunk-GEQKGRVG.js";import"./chunk-M4QDJEW4.js";import"./chunk-UJAG3S2U.js";import"./chunk-AOZZFBNJ.js";import"./chunk-G2XQOIMI.js";import"./chunk-XJA7SALI.js";import"./chunk-NMB2QCKD.js";import"./chunk-XBGNY4XI.js";import"./chunk-XHDDYMNM.js";import"./chunk-FX6ZKY4F.js";import"./chunk-EJRRCOFH.js";import"./chunk-IZO2TWWE.js";import"./chunk-D4WEO2XJ.js";import"./chunk-JXHV55ZU.js";import"./chunk-YABLNV25.js";import"./chunk-5ZI5DAOR.js";import"./chunk-QTPCWCEU.js";import"./chunk-UPD7V2RJ.js";import"./chunk-5AXQW4QH.js";import"./chunk-MQW25GJB.js";import"./chunk-PBLY4CE4.js";import"./chunk-DBKGF2T7.js";import"./chunk-IDE6G67T.js";import"./chunk-S3YJGJBK.js";import"./chunk-X36Y42UD.js";import"./chunk-6UWXG2HI.js";import"./chunk-FL6DI4BI.js";import"./chunk-ZYMZEOMF.js";import"./chunk-KDFYTMAW.js";import"./chunk-GAGBO3T2.js";import"./chunk-YYK5ISLZ.js";import"./chunk-2FWHJP6Y.js";import"./chunk-Z2XKUWDE.js";import"./chunk-SYL343KI.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var K={title:["pptx.chart.designTitle","Chart Title"],legend:["pptx.chart.designLegend","Legend"],gridlines:["pptx.chart.designGridlines","Gridlines"],dataLabels:["pptx.chart.designLabels","Data Labels"],axes:["pptx.chart.quickAxes","Axes"],axisTitles:["pptx.chart.quickAxisTitles","Axis Titles"]};function Q(e,i,d){let{group:p,state:a}=e,{text:r,patch:u,available:x,unavailable:b}=i,t=d.chartData,$=a.selectedIds,A=x&&I(d,"drilldown")&&(!$?.length||$.length===1&&$[0]===d.id)?t?void 0:r("pptx.chart.noEditableData","This chart has no editable data."):b,D=l=>{!A&&l!==t&&u({chartData:l})};if(p==="chartDesign.chartLayouts"){let l=e.host.ownerDocument.defaultView?.customElements;X(l),U(l);let n=r("pptx.chart.addElement","Add Chart Element"),g=t?W(t):[];return y`<office-ui-menu-button
			data-ribbon-control="chartDesign.chartLayouts.addChartElement"
			label=${n}
			variant="stacked"
			icon="pptx:chart"
			title=${A??n}
			?disabled=${!!A}
			@office-command=${s=>{let h=g.find(o=>o.key===s.detail.command);if(!h||!t||A)return;let f=P(t,h.key,!h.checked);h.key==="title"&&!h.checked&&!f.title&&(f.title=r(...K.title)),D(f)}}
			>${g.map(s=>y`<office-ui-menu-item
						command=${s.key}
						label=${r(...K[s.key])}
						checked=${String(s.checked)}
					></office-ui-menu-item>`)}</office-ui-menu-button
		>`}let v=(l,n,g)=>{let s=A??(l==="changeChartType"&&!I(d,"changeShapeType")?b:void 0);return y`<pptx-ui-ribbon-command
			data-ribbon-control=${`${p}.${l}`}
			label=${n}
			icon=${g}
			title=${s??n}
			?disabled=${!!s}
			aria-description=${s??w}
			@command-request=${async()=>{if(s||!t)return;let h=e.begin(),{openChartDesignDialog:f}=await import("./chart-design-dialog-I7QA6BBM-FGJXKF43.js");h.aborted||f(e,h,l,n,i,t,D)}}
		></pptx-ui-ribbon-command>`};return p==="chartDesign.type"?v("changeChartType",r("pptx.chart.changeType","Change Chart Type"),"chart"):y`${v("selectData",r("pptx.chart.selectData","Select Data"),"table")}
	${v("editData",r("pptx.chart.editData","Edit Data"),"pencil")}`}var L=9600;function Y(e,i,d){let{text:p,number:a,patch:r,unavailable:u}=i,{selectedIds:x,slides:b,slideIndex:t,updateSlides:$}=e.state,k=x?.length?x:[d.id],A=k.length>1,D=t===void 0?void 0:b?.[t],v=A?$&&D?.elements:[d],l=(n,g)=>{let s=v&&k.includes(d.id)?M(v,k,n,L):void 0;return a(n,g,s?s.value:d[n],s?.min??q,s?.max??L,"any",h=>{if(!s)return;let f=s.patches(h);if(f.size){if(!A){r(f.get(d.id));return}!D||t===void 0||!$||$(o=>{let c=o[t];if(!c||c.id!==D.id)return o;let m=c.elements===D.elements?f:M(c.elements,k,n,L)?.patches(h);if(!m?.size)return o;let S=o.slice();return S[t]={...c,elements:c.elements.map(C=>{let T=m.get(C.id);return T?{...C,...T}:C})},S})}},s?void 0:u)};return y`${l("height",p("pptx.arrange.height","Height"))}
	${l("width",p("pptx.arrange.width","Width"))}`}function V(e,i,d){return{element:e&&i?{type:"shape",id:e.id,x:i.x,y:i.y,width:i.width,height:i.height,shapeType:i.shapeType??"rect",text:e.text,textStyle:{color:e.style?.fontColor??i.fontColor},textSegments:i.textSegments?.length?i.textSegments:[{text:e.text,style:{color:e.style?.fontColor??i.fontColor}}],shapeStyle:{fillColor:e.style?.fillColor??i.fillColor,strokeColor:e.style?.lineColor??i.strokeColor,strokeWidth:i.strokeWidth,fillOpacity:i.fillOpacity}}:null,...d&&{themeColorMap:d}}}function tt(e){return{id:"cropToShape",labelKey:"pptx.mediaRibbon.changeShape",label:"Change Shape",sections:_(e),disabled:e===void 0}}function et(e,i,d){let p=B(e,i,d);if(p?.kind!=="element")return;let a=p.patch;if(e==="wordArtStyles")return{style:{fontColor:a.textStyle?.color},drawing:{fontColor:a.textStyle?.color,textSegments:a.textSegments?.map(t=>({...t,style:{...t.style,runPropertiesXml:void 0}})),text3d:a.textStyle?.text3d}};let r=a.shapeStyle;if(!r)return;let u=r.fillMode==="none"?void 0:r.fillColor,x=r.strokeColor==="transparent"?"none":r.strokeColor,b=a.textSegments?.find(t=>!t.isParagraphBreak)?.style.color;return{style:{fillColor:u,lineColor:x==="none"?void 0:x,...b&&{fontColor:b}},drawing:{fillColor:u,fillNone:r.fillMode==="none",fillOpacity:r.fillOpacity,fillGradientStops:r.fillGradientStops,fillGradientType:r.fillGradientType,fillGradientAngle:r.fillGradientAngle,fillPatternPreset:void 0,fillBlipEmbedId:void 0,fillImageUrl:void 0,pictureFill:void 0,strokeColor:x,strokeWidth:r.strokeWidth===void 0?void 0:r.strokeWidth*.75,...b&&{fontColor:b,textSegments:a.textSegments}}}}function it(e,i,d){let{text:p,patch:a,command:r,number:u,toggle:x,color:b}=i,t=d.smartArtData,$=e.nodeIds.flatMap(o=>t?.nodes.find(c=>c.id===o)??[]),k=t?.drawingShapes??[],A=$.map(o=>k[N(k,t?.nodes??[],o.id)]),D=$[0],v=A[0],l=$.length?void 0:p("pptx.mediaRibbon.node","Select a SmartArt node on the slide."),n=$.length&&A.every(Boolean)?void 0:p("pptx.mediaRibbon.nodeGeometryUnavailable","The selected node has no editable drawing shape."),g=o=>{if(!t||n)return;let c=t.drawingShapes;for(let{id:m}of $)c=E(c,t.nodes,m,o);a({smartArtData:{...t,drawingShapes:c,drawingDirty:!0}})},s=o=>{if(!t||!$.length)return;let c=$.reduce((m,{id:S})=>R(m,S,o),t);a({smartArtData:c})},h=(o,c,m,S)=>{let C=l??n;return y`<pptx-ui-ribbon-gallery
			data-ribbon-control=${`${e.group}.${o}`}
			mode=${m}
			.descriptor=${{...c,disabled:c.disabled||!!C,disabledReason:C}}
			.translateLabel=${e.state.translate}
			.disabled=${!i.available}
			@gallery-pick=${({detail:T})=>{i.available&&!C&&S(T.itemId)}}
		></pptx-ui-ribbon-gallery>`},f=o=>h("gallery",G(o,V(D,v,t?.pictureScheme)),"inline",c=>{if(!t||n)return;let m=t;for(let[S,C]of $.entries()){let T=et(o,c,V(C,A[S],t.pictureScheme));T&&(m=R(m,C.id,T.style),m={...m,drawingShapes:E(m.drawingShapes,m.nodes,C.id,J=>({...J,...T.drawing}))})}m!==t&&a({smartArtData:m})});switch(e.group){case"smartArtFormat.shapes":{let o=c=>g(m=>{let S=Math.max(1,Math.min(9600,m.width*c)),C=Math.max(1,Math.min(9600,m.height*c));return{...m,width:S,height:C,x:m.x+(m.width-S)/2,y:m.y+(m.height-C)/2}});return y`${h("shape",tt(v?v.shapeType??"rect":void 0),"dropdown",c=>{let m=z(c);m?.action.kind!=="shape"&&m?.action.kind!=="actionButton"||g(S=>({...S,shapeType:c,shapeAdjustments:void 0,customGeometryRawData:void 0,customGeometryPaths:void 0,pathData:void 0}))})}
			${r("larger",p("pptx.mediaRibbon.larger","Larger"),()=>o(1.15),n)}
			${r("smaller",p("pptx.mediaRibbon.smaller","Smaller"),()=>o(1/1.15),n)}`}case"smartArtFormat.shapeStyles":return y`${f("shapeStyles")}
			${b("fill",p("pptx.drawing.shapeFill","Shape Fill"),D?.style?.fillColor??v?.fillColor??"#4472c4",o=>s({fillColor:o}),l)}
			${b("border",p("pptx.drawing.shapeOutline","Shape Outline"),D?.style?.lineColor??v?.strokeColor??"#000000",o=>s({lineColor:o}),l)}`;case"smartArtFormat.wordArtStyles":return y`${f("wordArtStyles")}
			${b("color",p("pptx.text.fontColor","Font Color"),D?.style?.fontColor??v?.fontColor??"#000000",o=>s({fontColor:o}),l)}
			${x("bold",p("pptx.ribbon.bold","Bold"),$.length>0&&$.every(o=>o.style?.bold===!0),o=>s({bold:o}),l)}
			${x("italic",p("pptx.ribbon.italic","Italic"),$.length>0&&$.every(o=>o.style?.italic===!0),o=>s({italic:o}),l)}`;case"smartArtFormat.size":return y`${u("width",p("pptx.arrange.width","Width"),v?.width??0,1,9600,"any",o=>g(c=>({...c,width:o})),n)}
			${u("height",p("pptx.arrange.height","Height"),v?.height??0,1,9600,"any",o=>g(c=>({...c,height:o})),n)}`;default:return w}}function ot(e,i,d){let p={element:d,selectedSmartArtNodeId:e.nodeIds.at(-1)??null};return j.map(([a,r])=>{let u=G(r,p);return y`<pptx-ui-ribbon-gallery
			data-ribbon-control=${`${e.group}.${a}`}
			mode="dropdown"
			.descriptor=${u}
			.translateLabel=${e.state.translate}
			.disabled=${!i.available}
			@gallery-pick=${()=>{let x=B(r,"run",p);x?.kind==="element"&&i.patch(x.patch)}}
		></pptx-ui-ribbon-gallery>`})}function at(e){let{group:i,state:d}=e,p=d.element,a=!!(d.editable&&p&&I(p,"select")),r=(l,n)=>H(d.translate,l,n),u=r("pptx.mediaRibbon.unavailable","Select an editable object."),x=l=>{a&&p&&d.patch(p.id,l)},b=l=>`${i}.${l}`,t=l=>l??(a?w:u);return{text:r,unavailable:u,patch:x,command:(l,n,g,s,h)=>y`<pptx-ui-ribbon-command
			data-ribbon-control=${b(l)}
			icon=${h??w}
			?icon-only=${!!h}
			label=${n}
			title=${s??(a?n:u)}
			aria-description=${t(s)}
			?disabled=${!a||!!s}
			compact
			@command-request=${()=>{a&&!s&&g()}}
		></pptx-ui-ribbon-command>`,number:(l,n,g,s,h,f,o,c)=>y`<label
			class="contextual-number"
			data-ribbon-control=${b(l)}
			title=${c??(a?n:u)}
			aria-description=${t(c)}
			>${n}
			<input
				aria-label=${n}
				aria-description=${t(c)}
				type="number"
				min=${s}
				max=${h}
				step=${f}
				.value=${g===void 0?"":String(Number.isFinite(g)?Number(g.toFixed(3)):0)}
				?disabled=${!a||!!c}
				@change=${m=>{let S=m.currentTarget;a&&!c&&S.validity.valid&&Number.isFinite(S.valueAsNumber)&&o(S.valueAsNumber)}}
			/>
		</label>`,toggle:(l,n,g,s,h)=>y`<pptx-ui-ribbon-toggle
			data-ribbon-control=${b(l)}
			label=${n}
			title=${h??(a?n:u)}
			aria-description=${t(h)}
			.checked=${g}
			?disabled=${!a||!!h}
			@toggle-request=${({detail:f})=>{a&&!h&&s(f.checked)}}
		></pptx-ui-ribbon-toggle>`,select:(l,n,g,s,h,f)=>y`<label
			data-ribbon-control=${b(l)}
			title=${f??(a?n:u)}
			aria-description=${t(f)}
			>${n}
			<pptx-ui-select
				aria-label=${n}
				aria-description=${t(f)}
				.value=${g}
				.disabled=${!a||!!f}
				@change=${o=>{a&&!f&&h(o.currentTarget.value)}}
			>
				${s.map(([o,c])=>y`<option value=${o}>${c}</option>`)}
			</pptx-ui-select></label
		>`,color:(l,n,g,s,h)=>y`<label
			class="contextual-color"
			data-ribbon-control=${b(l)}
			title=${h??(a?n:u)}
			aria-description=${t(h)}
			><input
				type="color"
				aria-label=${n}
				aria-description=${t(h)}
				.value=${/^#[0-9a-f]{6}$/iu.test(g)?g:"#000000"}
				?disabled=${!a||!!h}
				@change=${f=>{a&&!h&&s(f.currentTarget.value)}}
			/>${n}
		</label>`,available:a}}function mt(e){let i=e.state.element,d=at(e);if(e.group.startsWith("chartDesign.")&&i?.type==="chart")return Q(e,d,i);if(e.group==="shapeFormat.arrange"&&i){let{text:a,command:r,patch:u,unavailable:x}=d,b=I(i,"rotate")?void 0:x,t=e.state.selectionPane;return y`<div class="contextual-fields">
			${r("rotateRight",a("pptx.pictureFormat.rotateRight","Rotate Right 90\xB0"),()=>u(F(i,!0)),b,"rotate-right")}
			${r("rotateLeft",a("pptx.pictureFormat.rotateLeft","Rotate Left 90\xB0"),()=>u(F(i,!1)),b,"rotate-left")}
			${t?r("selectionPane",a("pptx.selectionPane.title","Selection Pane"),t,void 0,"list"):w}
		</div>`}if(e.group==="shapeFormat.size"&&i)return y`<div class="contextual-fields"
			>${Y(e,d,i)}</div
		>`;if(e.group==="shapeFormat.accessibility"&&i){let{altText:a,selectedIds:r}=e.state,{command:u,text:x,unavailable:b}=d,t=!r?.length||r.length===1&&r[0]===i.id,$=a&&t&&O(i)?void 0:b;return y`<div class="contextual-fields">
			${u("altText",x("pptx.formatPane.altText","Alt Text"),()=>a?.("altText"),$)}
		</div>`}let p=i?.type==="media"?Z(e,d,i):i?.type==="smartArt"?e.group==="smartArtDesign.createGraphic"?ot(e,d,i):it(e,d,i):w;return y`<div class="contextual-fields">${p}</div>`}export{mt as renderContextualControls};
