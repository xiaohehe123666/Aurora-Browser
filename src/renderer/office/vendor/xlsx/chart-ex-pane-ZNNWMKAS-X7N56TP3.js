import{b as U}from"./chunk-27KX5TCE.js";import{a as $}from"./chunk-B22SNQSL.js";import{a as p,b as E,c as j,i as T,m as q}from"./chunk-WDBV34MW.js";import"./chunk-442JQKW4.js";import"./chunk-QWNEJQ3X.js";import"./chunk-J6ASPB7Y.js";import{a as v}from"./chunk-URJF6PRJ.js";import{J as O,K as P,L as z,P as N,l as w,m as I,n as L,o as F}from"./chunk-WT2CPI3W.js";import"./chunk-LRTL6KBN.js";import{i as l,m as c,q as M,r as D,u as y,v as S,y as k}from"./chunk-BIU4JXNC.js";import"./chunk-TRYEQQDV.js";import"./chunk-ZNGKLGPJ.js";import"./chunk-6V2ZXYPD.js";import"./chunk-FSGVU3E7.js";import"./chunk-6I62MVHN.js";import"./chunk-HD4ZGAGF.js";import"./chunk-SHFLVASN.js";import"./chunk-4RLTFL2O.js";import"./chunk-RBAVVFSO.js";import"./chunk-452UXK3J.js";import"./chunk-OBBX2V2X.js";import"./chunk-43QDPTHS.js";import"./chunk-4DFNGXRO.js";import"./chunk-KKDLTZZJ.js";import"./chunk-ISCCLBCQ.js";import"./chunk-XDD6ZXHM.js";import"./chunk-H5M3CMWI.js";import"./chunk-UJVUUV4Z.js";import"./chunk-ZSOLDGWJ.js";import"./chunk-4P3YXNLU.js";import{ec as B}from"./chunk-6UYKD4VP.js";import"./chunk-ALIOF7T5.js";import"./chunk-KFMNO735.js";import"./chunk-YQVWO7FW.js";import"./chunk-SJLT7VD2.js";import"./chunk-AUX4ZNSQ.js";import"./chunk-YZEBLLOP.js";import"./chunk-B4CLBNI5.js";import"./chunk-SSMVCNKC.js";import"./chunk-N5D3UXEK.js";import"./chunk-EBQOEBJV.js";import"./chunk-LY36L5RW.js";import"./chunk-6QCT2Z7F.js";import"./chunk-JGC23MM2.js";import"./chunk-CKIGSTWL.js";import"./chunk-5FSERJYG.js";import"./chunk-4TBQXVTJ.js";import"./chunk-GQXOI4A3.js";import"./chunk-75BFCPUB.js";import"./chunk-H2OE2J6R.js";import"./chunk-TQDTAZZV.js";import"./chunk-RHY4QLVT.js";import"./chunk-TK7SV32H.js";import"./chunk-HIWQMJFC.js";import"./chunk-NIX5AG4C.js";import"./chunk-SR74WHJR.js";import"./chunk-7FEE3IAH.js";import"./chunk-3RJMKAP7.js";import"./chunk-22THLD6Z.js";import"./chunk-CYV5KUWF.js";import"./chunk-BPO4Z522.js";import"./chunk-OE3Q7IEA.js";import"./chunk-GQJE6HCR.js";import"./chunk-2OGEX57M.js";import"./chunk-4HFJJQ5E.js";import"./chunk-H76M2LRP.js";import"./chunk-F6GFKAMN.js";import"./chunk-OWYT7HUX.js";import"./chunk-EXPISS5W.js";import"./chunk-EHMHH4Y6.js";import"./chunk-6GVUYZIJ.js";import"./chunk-LEQJQWFM.js";import"./chunk-KOXZZWIR.js";import"./chunk-LKFXJZH3.js";import"./chunk-SVFAQ3VS.js";import"./chunk-6MRKYTLE.js";import"./chunk-DWYTELWM.js";import"./chunk-4RY4IRAR.js";import"./chunk-Z2XKUWDE.js";import"./chunk-UYN5FBRH.js";import"./chunk-JV7I5UJS.js";import"./chunk-EDZJ5DRE.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";function W(t,i){let a=T(O(t),{...i?{theme:i}:{},advanced:!0}),{axisOptions:n,seriesOptions:r,...u}=a;return{...u,element(s){let m=a.element(s);return{...m,support:{...m.support,secondaryAxis:!1}}}}}var R=[["","Automatic"],["hundreds","Hundreds"],["thousands","Thousands"],["millions","Millions"],["billions","Billions"]];function C(t,i,a,n,r){return l`<label
		>${t.t(i)}<select
			aria-label=${t.t(i)}
			.value=${p(a)}
			?disabled=${t.disabled}
			@change=${u=>r(u.target.value)}
			>${n.map(([u,s])=>l`<option value=${u}>${t.t(s)}</option>`)}</select
		></label
	>`}function A(t,i,a,n){return l`<label
		>${t.t(i)}<input
			type="text"
			aria-label=${t.t(i)}
			.value=${p(a)}
			?disabled=${t.disabled}
			@change=${r=>n(r.target.value)}
	/></label>`}function V(t,i,a){let n=i.plotArea.axes[a];if(!n)return c;let r=s=>t.send({op:"axisOptions",axisIndex:a,edit:s}),u=n.scaling?.kind==="val";return l`${t.check("Visible",!n.hidden,s=>r({visible:s}))}${A(t,"Axis title",n.title?.tx?.value??n.title?.tx?.rich?.text??"",s=>r({title:s.trim()||null}))}${t.check("Major gridlines",!!n.majorGridlines,s=>r({majorGridlines:s}))}${t.check("Minor gridlines",!!n.minorGridlines,s=>r({minorGridlines:s}))}${u?l`${A(t,"Number format",n.numberFormat?.formatCode??"",s=>r({numberFormat:s.trim()?{formatCode:s.trim(),sourceLinked:!1}:null}))}${n.units?.unit==="percentage"?c:C(t,"Display units",n.units?.unit??"",R,s=>r({units:s||null}))}`:c}`}function _(t,i,a){let n=i.plotArea.series[a];if(!n||n.ownerIndex!==void 0)return c;let r=n.layoutProperties,u=F(i),s=A(t,"Series name",n.tx?.value??n.tx?.rich?.text??"",e=>t.send({op:"seriesName",seriesIndex:a,name:e})),m=u==="clusteredColumn"||u==="pareto"?l`${t.check("By category",!!r?.aggregation,e=>t.send({op:"binning",seriesIndex:a,binning:e?"category":{...r?.binning}}))}${r?.aggregation?c:["overflow","underflow"].map(e=>t.number(e==="overflow"?"Overflow bin":"Underflow bin",typeof r?.binning?.[e]=="number"?r.binning[e]:void 0,o=>t.send({op:"binning",seriesIndex:a,binning:{...r?.binning,[e]:o??"auto"}})))}`:c,h=i.plotArea.axes.findIndex(e=>e.scaling?.kind==="cat"),x=u==="funnel"&&h>=0?t.number("Gap width",(()=>{let e=i.plotArea.axes[h].scaling;return e?.kind==="cat"&&typeof e.gapWidth=="number"?Math.round(e.gapWidth*100):void 0})(),e=>{e!==void 0&&(e<0||e>500)||t.send({op:"axis",axisIndex:h,edit:{scaling:{kind:"cat",gapWidth:e===void 0?"auto":e/100}}})}):c,b=r?.geography,d=u==="regionMap"?l`<fieldset
					><legend>${t.t("Map")}</legend>${b?l`${C(t,"Map projection",b.projectionType??"auto",[["auto","Automatic"],...z.map(e=>[e,e.charAt(0).toUpperCase()+e.slice(1)])],e=>t.send({op:"regionMap",seriesIndex:a,options:{projectionType:e}}))}${C(t,"Map area",b.viewedRegionType??"auto",[["auto","Automatic"],["dataOnly","Only regions with data"],["world","World"]],e=>t.send({op:"regionMap",seriesIndex:a,options:{viewedRegionType:e}}))}`:c}${C(t,"Map labels",r?.regionLabelLayout??"auto",[["auto","Automatic"],["none","None"],["bestFitOnly","Best fit only"],["showAll","Show all"]],e=>t.send({op:"regionMap",seriesIndex:a,options:{regionLabelLayout:e}}))}${b?.geoCacheXml?c:l`<p role="note">
									${t.t("Map outlines here are approximate. Office draws a new map only after it adds map data through its online service.")}
								</p>`}</fieldset
				>`:c;return l`${s}${m}${x}${d}`}var H=["Chart title","Chart type","Series","Add series","Remove series","Connector lines","Subtotal points","Bin size","Bin count","Parent labels","None","Banner","Overlapping","Mean line","Mean marker","Outliers","Inner points","Quartile method","Inclusive","Exclusive","Axis","Minimum","Maximum","Major unit","Minor unit","Show tick labels","Point label","Show value","Waterfall","Histogram","Box and Whisker","Treemap","Sunburst","Funnel","Map","Series name","Pareto line","Visible","Axis title","Major gridlines","Minor gridlines","Number format","Display units","Category axis","Value axis","Percentage axis","Automatic","Hundreds","Thousands","Millions","Billions","By category","Overflow bin","Underflow bin","Gap width","Map projection","Map area","Map labels","Mercator","Miller","Robinson","Albers","Only regions with data","World","Best fit only","Show all","Pareto","Map outlines here are approximate. Office draws a new map only after it adds map data through its online service."],Q={en:H,de:["Diagrammtitel","Diagrammtyp","Datenreihe","Datenreihe hinzuf\xFCgen","Datenreihe entfernen","Verbindungslinien","Zwischensummenpunkte","Klassenbreite","Klassenanzahl","\xDCbergeordnete Beschriftungen","Keine","Banner","\xDCberlappend","Mittelwertlinie","Mittelwertmarkierung","Ausrei\xDFer","Innere Punkte","Quartilmethode","Inklusiv","Exklusiv","Achse","Minimum","Maximum","Haupteinheit","Hilfseinheit","Teilstrichbeschriftungen anzeigen","Datenpunktbeschriftung","Wert anzeigen","Wasserfall","Histogramm","Kastengrafik","Treemap","Sunburst","Trichter","Karte","Datenreihenname","Pareto-Linie","Sichtbar","Achsentitel","Hauptgitternetzlinien","Hilfsgitternetzlinien","Zahlenformat","Anzeigeeinheiten","Rubrikenachse","Gr\xF6\xDFenachse","Prozentachse","Automatisch","Hunderter","Tausender","Millionen","Milliarden","Nach Kategorie","\xDCberlaufklasse","Unterlaufklasse","Abstandsbreite","Kartenprojektion","Kartenbereich","Kartenbeschriftungen","Mercator","Miller","Robinson","Albers","Nur Regionen mit Daten","Welt","Nur optimale Anpassung","Alle anzeigen","Pareto","Die Kartenumrisse sind hier angen\xE4hert. Office zeichnet eine neue Karte erst, nachdem es \xFCber seinen Onlinedienst Kartendaten hinzugef\xFCgt hat."],fr:["Titre du graphique","Type de graphique","S\xE9rie","Ajouter une s\xE9rie","Supprimer la s\xE9rie","Lignes de connexion","Points de sous-total","Largeur de classe","Nombre de classes","\xC9tiquettes parentes","Aucune","Banni\xE8re","Superpos\xE9es","Ligne de moyenne","Marqueur de moyenne","Valeurs aberrantes","Points internes","M\xE9thode des quartiles","Inclusive","Exclusive","Axe","Minimum","Maximum","Unit\xE9 principale","Unit\xE9 secondaire","Afficher les \xE9tiquettes de graduation","\xC9tiquette de point","Afficher la valeur","Cascade","Histogramme","Bo\xEEte \xE0 moustaches","Compartimentage","Rayons de soleil","Entonnoir","Carte","Nom de la s\xE9rie","Courbe de Pareto","Visible","Titre de l\u2019axe","Quadrillage principal","Quadrillage secondaire","Format de nombre","Unit\xE9s d\u2019affichage","Axe des abscisses","Axe des ordonn\xE9es","Axe des pourcentages","Automatique","Centaines","Milliers","Millions","Milliards","Par cat\xE9gorie","Classe de d\xE9passement sup\xE9rieur","Classe de d\xE9passement inf\xE9rieur","Largeur de l\u2019intervalle","Projection cartographique","Zone cartographique","\xC9tiquettes de carte","Mercator","Miller","Robinson","Albers","Uniquement les r\xE9gions avec des donn\xE9es","Monde","Ajustement optimal uniquement","Afficher tout","Pareto","Les contours de la carte sont approximatifs ici. Office ne dessine une nouvelle carte qu\u2019apr\xE8s y avoir ajout\xE9 des donn\xE9es cartographiques via son service en ligne."],es:["T\xEDtulo del gr\xE1fico","Tipo de gr\xE1fico","Serie","Agregar serie","Quitar serie","L\xEDneas de conexi\xF3n","Puntos de subtotal","Ancho del intervalo","N\xFAmero de intervalos","Etiquetas principales","Ninguna","Banda","Superpuestas","L\xEDnea de media","Marcador de media","Valores at\xEDpicos","Puntos internos","M\xE9todo de cuartiles","Inclusivo","Exclusivo","Eje","M\xEDnimo","M\xE1ximo","Unidad principal","Unidad secundaria","Mostrar etiquetas de graduaci\xF3n","Etiqueta de punto","Mostrar valor","Cascada","Histograma","Cajas y bigotes","Rect\xE1ngulos","Proyecci\xF3n solar","Embudo","Mapa","Nombre de la serie","L\xEDnea de Pareto","Visible","T\xEDtulo del eje","L\xEDneas de divisi\xF3n principales","L\xEDneas de divisi\xF3n secundarias","Formato de n\xFAmero","Unidades de visualizaci\xF3n","Eje de categor\xEDas","Eje de valores","Eje de porcentaje","Autom\xE1tico","Centenas","Miles","Millones","Miles de millones","Por categor\xEDa","Discretizaci\xF3n de desbordamiento","Discretizaci\xF3n de subdesbordamiento","Ancho del intervalo","Proyecci\xF3n de mapa","\xC1rea del mapa","Etiquetas de mapa","Mercator","Miller","Robinson","Albers","Solo regiones con datos","Mundo","Solo mejor ajuste","Mostrar todo","Pareto","Aqu\xED los contornos del mapa son aproximados. Office dibuja un mapa nuevo solo despu\xE9s de a\xF1adirle datos de mapa mediante su servicio en l\xEDnea."],"zh-CN":["\u56FE\u8868\u6807\u9898","\u56FE\u8868\u7C7B\u578B","\u7CFB\u5217","\u6DFB\u52A0\u7CFB\u5217","\u5220\u9664\u7CFB\u5217","\u8FDE\u63A5\u7EBF","\u5C0F\u8BA1\u6570\u636E\u70B9","\u7BB1\u5BBD\u5EA6","\u7BB1\u6570\u91CF","\u7236\u7EA7\u6807\u7B7E","\u65E0","\u6A2A\u5E45","\u91CD\u53E0","\u5E73\u5747\u503C\u7EBF","\u5E73\u5747\u503C\u6807\u8BB0","\u5F02\u5E38\u503C","\u5185\u90E8\u6570\u636E\u70B9","\u56DB\u5206\u4F4D\u6570\u65B9\u6CD5","\u5305\u542B","\u4E0D\u5305\u542B","\u5750\u6807\u8F74","\u6700\u5C0F\u503C","\u6700\u5927\u503C","\u4E3B\u8981\u5355\u4F4D","\u6B21\u8981\u5355\u4F4D","\u663E\u793A\u523B\u5EA6\u6807\u7B7E","\u6570\u636E\u70B9\u6807\u7B7E","\u663E\u793A\u6570\u503C","\u7011\u5E03\u56FE","\u76F4\u65B9\u56FE","\u7BB1\u5F62\u56FE","\u6811\u72B6\u56FE","\u65ED\u65E5\u56FE","\u6F0F\u6597\u56FE","\u5730\u56FE","\u7CFB\u5217\u540D\u79F0","\u6392\u5217\u7EBF","\u53EF\u89C1","\u5750\u6807\u8F74\u6807\u9898","\u4E3B\u8981\u7F51\u683C\u7EBF","\u6B21\u8981\u7F51\u683C\u7EBF","\u6570\u5B57\u683C\u5F0F","\u663E\u793A\u5355\u4F4D","\u5206\u7C7B\u8F74","\u6570\u503C\u8F74","\u767E\u5206\u6BD4\u8F74","\u81EA\u52A8","\u767E","\u5343","\u767E\u4E07","\u5341\u4EBF","\u6309\u7C7B\u522B","\u6EA2\u51FA\u7BB1","\u4E0B\u6EA2\u7BB1","\u95F4\u9699\u5BBD\u5EA6","\u5730\u56FE\u6295\u5F71","\u5730\u56FE\u533A\u57DF","\u5730\u56FE\u6807\u7B7E","\u58A8\u5361\u6258","\u7C73\u52D2","\u7F57\u5BBE\u68EE","\u963F\u5C14\u4F2F\u65AF","\u4EC5\u9650\u5305\u542B\u6570\u636E\u7684\u533A\u57DF","\u4E16\u754C","\u4EC5\u6700\u4F73\u5339\u914D","\u5168\u90E8\u663E\u793A","\u6392\u5217\u56FE","\u6B64\u5904\u7684\u5730\u56FE\u8F6E\u5ED3\u4E3A\u8FD1\u4F3C\u503C\u3002Office \u4EC5\u5728\u901A\u8FC7\u5176\u8054\u673A\u670D\u52A1\u6DFB\u52A0\u5730\u56FE\u6570\u636E\u540E\u624D\u4F1A\u7ED8\u5236\u65B0\u5730\u56FE\u3002"]};function G(t,i){let a=v(t,["en","de","fr","es","zh-CN"],"en");return Q[a][H.indexOf(i)]??i}var Z=`:host {
	display: block;
	color: var(--office-foreground);
	font: inherit;
}
fieldset {
	margin: 8px 0;
	border: 1px solid var(--office-border);
	padding: 8px;
}
label {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	margin: 6px 0;
}
input,
select {
	color: var(--office-foreground);
	background: var(--office-surface);
	border: 1px solid var(--office-border);
	max-width: 180px;
	padding: 4px;
}
button {
	margin: 4px;
	color: var(--office-foreground);
	background: var(--office-surface);
	border: 1px solid var(--office-border);
	padding: 4px 8px;
}
`,X=class extends k{static styles=y(Z);static properties={space:{attribute:!1},locale:{type:String},disabled:S};seriesIndex=0;axisIndex=0;pointIndex=0;send(t){this.disabled||D(this,"office-chart-ex-edit",{action:t})}t(t){return G(this.locale??"en",t)}check(t,i,a){return l`<label
			>${this.t(t)}<input
				type="checkbox"
				aria-label=${this.t(t)}
				.checked=${p(i??!1)}
				?disabled=${this.disabled}
				@change=${n=>a(n.target.checked)}
		/></label>`}number(t,i,a){return l`<label
			>${this.t(t)}<input
				type="number"
				aria-label=${this.t(t)}
				.value=${p(i===void 0?"":String(i))}
				?disabled=${this.disabled}
				@change=${n=>{let r=n.target,u=r.value===""?void 0:Number(r.value);(u===void 0||Number.isFinite(u))&&a(u)}}
		/></label>`}host(){return{t:t=>this.t(t),send:t=>this.send(t),disabled:this.disabled,check:(t,i,a)=>this.check(t,i,a),number:(t,i,a)=>this.number(t,i,a)}}render(){let t=this.space;if(!t)return c;let i=Math.min(this.seriesIndex,t.plotArea.series.length-1),a=t.plotArea.series[i];if(!a)return c;let n=a.layoutProperties,r=Math.min(this.axisIndex,Math.max(0,t.plotArea.axes.length-1)),u=t.plotArea.axes[r],s=F(t)??"waterfall",m={waterfall:"Waterfall",clusteredColumn:"Histogram",pareto:"Pareto",boxWhisker:"Box and Whisker",treemap:"Treemap",sunburst:"Sunburst",funnel:"Funnel",regionMap:"Map"},h=e=>u?.scaling?.kind==="val"&&typeof u.scaling[e]=="number"?u.scaling[e]:void 0,x=(e,o)=>this.send({op:"axis",axisIndex:r,edit:{scaling:{...u?.scaling?.kind==="val"?u.scaling:{kind:"val"},[e]:o??"auto"}}}),b=w(t).categories.length,d=a.dataLabels?.labels.find(e=>e.index===this.pointIndex);return l` <label
				>${this.t("Chart title")}<input
					type="text"
					aria-label=${this.t("Chart title")}
					.value=${p(t.title?.tx?.value??t.title?.tx?.rich?.text??"")}
					?disabled=${this.disabled}
					@change=${e=>this.send({op:"title",text:e.target.value||void 0})}
			/></label>
			<label
				>${this.t("Chart type")}<select
					aria-label=${this.t("Chart type")}
					.value=${p(s)}
					?disabled=${this.disabled}
					@change=${e=>this.send({op:"layout",layout:e.target.value})}
					>${L.filter(e=>e!=="regionMap"||s==="regionMap").map(e=>l`<option value=${e}>${this.t(m[e])}</option>`)}</select
				></label
			>
			<label
				>${this.t("Series")}<select
					aria-label=${this.t("Series")}
					.value=${p(String(i))}
					@change=${e=>{this.seriesIndex=Number(e.target.value),this.requestUpdate()}}
					>${t.plotArea.series.map((e,o)=>l`<option value=${o}>${e.ownerIndex!==void 0&&e.layoutId==="paretoLine"?this.t("Pareto line"):e.tx?.value??e.tx?.rich?.text??o+1}</option>`)}</select
				></label
			>
			<button
				?disabled=${this.disabled||s==="pareto"||!["boxWhisker","clusteredColumn"].includes(a.layoutId)}
				@click=${()=>this.send({op:"addSeries",name:`${this.t("Series")} ${t.plotArea.series.length+1}`,templateIndex:i})}
				>${this.t("Add series")}</button
			>
			<button
				?disabled=${this.disabled||t.plotArea.series.filter(e=>e.ownerIndex===void 0).length<2}
				@click=${()=>this.send({op:"removeSeries",seriesIndex:i})}
				>${this.t("Remove series")}</button
			>
			${_(this.host(),t,i)}
			${a.layoutId==="waterfall"?l`<fieldset
							><legend>${this.t("Waterfall")}</legend>
							${this.check("Connector lines",n?.visibility?.connectorLines??!0,e=>this.send({op:"waterfall",seriesIndex:i,options:{connectorLines:e}}))}
							<label
								>${this.t("Subtotal points")}<input
									aria-label=${this.t("Subtotal points")}
									.value=${p((n?.subtotals??[]).join(", "))}
									?disabled=${this.disabled}
									@change=${e=>{let o=e.target.value,g=o.trim()?o.split(",").map(f=>Number(f.trim())):[];g.every(f=>Number.isSafeInteger(f)&&f>=0&&f<b)&&this.send({op:"waterfall",seriesIndex:i,options:{subtotals:g}})}} /></label
						></fieldset>`:c}
			${a.layoutId==="clusteredColumn"?l`<fieldset
							><legend>${this.t("Histogram")}</legend>${this.number("Bin size",n?.binning?.binSize,e=>{e!==void 0&&e>0&&this.send({op:"binning",seriesIndex:i,binning:{...n?.binning,binSize:e}})})}${this.number("Bin count",n?.binning?.binCount,e=>{if(e!==void 0&&Number.isSafeInteger(e)&&e>0){let{binSize:o,...g}=n?.binning??{};this.send({op:"binning",seriesIndex:i,binning:{...g,binCount:e}})}})}</fieldset
						>`:c}
			${a.layoutId==="treemap"?l`<label
							>${this.t("Parent labels")}<select
								aria-label=${this.t("Parent labels")}
								.value=${p(n?.parentLabelLayout??"banner")}
								?disabled=${this.disabled}
								@change=${e=>this.send({op:"parentLabels",seriesIndex:i,layout:e.target.value})}
								>${["none","banner","overlapping"].map((e,o)=>l`<option value=${e}>${this.t(["None","Banner","Overlapping"][o])}</option>`)}</select
							></label
						>`:c}
			${a.layoutId==="boxWhisker"?l`<fieldset
							><legend>${this.t("Box and Whisker")}</legend
							>${["meanLine","meanMarker","outliers","nonoutliers"].map((e,o)=>this.check(["Mean line","Mean marker","Outliers","Inner points"][o],n?.visibility?.[e],g=>this.send({op:"boxWhisker",seriesIndex:i,options:{[e]:g}})))}<label
								>${this.t("Quartile method")}<select
									aria-label=${this.t("Quartile method")}
									.value=${p(n?.statistics?.quartileMethod??"inclusive")}
									?disabled=${this.disabled}
									@change=${e=>this.send({op:"boxWhisker",seriesIndex:i,options:{quartileMethod:e.target.value}})}
									><option value="inclusive">${this.t("Inclusive")}</option
									><option value="exclusive">${this.t("Exclusive")}</option></select
								></label
							></fieldset
						>`:c}
			${t.plotArea.axes.length?l`<fieldset
							><legend>${this.t("Axis")}</legend
							><select
								aria-label=${this.t("Axis")}
								.value=${p(String(r))}
								@change=${e=>{this.axisIndex=Number(e.target.value),this.requestUpdate()}}
								>${t.plotArea.axes.map((e,o)=>l`<option value=${o}>${this.t(e.scaling?.kind==="cat"?"Category axis":e.units?.unit==="percentage"?"Percentage axis":"Value axis")} ${e.id??o+1}</option>`)}</select
							>${u?.scaling?.kind==="val"?l`${this.number("Minimum",h("min"),e=>x("min",e))}${this.number("Maximum",h("max"),e=>x("max",e))}${this.number("Major unit",h("majorUnit"),e=>{(e===void 0||e>0)&&x("majorUnit",e)})}${this.number("Minor unit",h("minorUnit"),e=>{(e===void 0||e>0)&&x("minorUnit",e)})}`:c}${this.check("Show tick labels",!!u?.tickLabels,e=>this.send({op:"tickLabels",axisIndex:r,visible:e}))}${V(this.host(),t,r)}</fieldset
						>`:c}
			<fieldset
				><legend>${this.t("Point label")}</legend
				><input
					type="number"
					min="0"
					max=${Math.max(0,b-1)}
					aria-label=${this.t("Point label")}
					.value=${p(String(this.pointIndex))}
					@change=${e=>{let o=Number(e.target.value);Number.isSafeInteger(o)&&o>=0&&o<b&&(this.pointIndex=o,this.requestUpdate())}}
				/>${this.check("Show value",d?.visibility?.value??a.dataLabels?.visibility?.value,e=>this.send({op:"pointLabel",seriesIndex:i,pointIndex:this.pointIndex,label:{...d,visibility:{...d?.visibility,value:e}}}))}</fieldset
			>`}},K=M("office-ui-chart-ex-options",()=>X);var J=Object.keys(E),Y={de:["Daten","Kategorie hinzuf\xFCgen","Datenreihe hinzuf\xFCgen","Kat.","Datenreihe","Kategorie entfernen","Datenreihe entfernen","Kategorien","Datenreihe {number}","Kategorien {number}","{name}, Wert {number}","{series} Datenreihen \xB7 {categories} Kategorien","Eine Zahl eingeben"],fr:["Donn\xE9es","Ajouter une cat\xE9gorie","Ajouter une s\xE9rie","Cat.","S\xE9rie","Supprimer la cat\xE9gorie","Supprimer la s\xE9rie","Cat\xE9gories","S\xE9rie {number}","Cat\xE9gories {number}","Valeur {number} de {name}","{series} s\xE9ries \xB7 {categories} cat\xE9gories","Saisir un nombre"],es:["Datos","Agregar categor\xEDa","Agregar serie","Cat.","Serie","Quitar categor\xEDa","Quitar serie","Categor\xEDas","Serie {number}","Categor\xEDas {number}","Valor {number} de {name}","{series} series \xB7 {categories} categor\xEDas","Introduzca un n\xFAmero"],"zh-CN":["\u6570\u636E","\u6DFB\u52A0\u7C7B\u522B","\u6DFB\u52A0\u7CFB\u5217","\u7C7B\u522B","\u7CFB\u5217","\u5220\u9664\u7C7B\u522B","\u5220\u9664\u7CFB\u5217","\u7C7B\u522B","\u7CFB\u5217 {number}","\u7C7B\u522B {number}","{name} \u7684\u6570\u503C {number}","{series} \u4E2A\u7CFB\u5217 \xB7 {categories} \u4E2A\u7C7B\u522B","\u8BF7\u8F93\u5165\u6570\u5B57"]};function ee(t){let i=v(t,["en","de","fr","es","zh-CN"],"en");return i==="en"?E:Object.fromEntries(J.map((a,n)=>[a,Y[i][n]??E[a]]))}function ve(t){let i=t.host.ownerDocument;K(i.defaultView?.customElements),j(i.defaultView?.customElements),q(i.defaultView?.customElements);let a=i.createElement("aside");a.className="xve-chart-series-pane",a.hidden=!0;let n=i.createElement("office-ui-chart-ex-options"),r=i.createElement("office-ui-chart-data-sheet"),u=i.createElement("office-ui-chart-format-pane"),s=i.createElement("button");s.type="button";let m=i.createElement("p");m.setAttribute("role","status");let h=()=>{a.hidden=!0,t.grid()?.focus()};s.addEventListener("click",h),a.append(s,n,r,m,u);let x=()=>{if(a.hidden)return;let d=$(t),e=t.workbook();if(!d||!e)return h();n.space=d.drawing.chartExSpace,n.locale=t.locale(),n.disabled=t.readOnly()||!t.commands.isEnabled("chart.format-area"),u.source=W(d.drawing.chartExSpace,U(e)),u.locale=t.locale(),u.disabled=n.disabled,s.textContent=t.t("Close"),a.setAttribute("aria-label",t.t("Chart"));try{r.data=B(e,t.activeSheet(),d.index),r.disabled=n.disabled,r.labels=ee(t.locale()),r.locale=t.locale(),r.hidden=!1}catch{r.hidden=!0}},b=d=>{let e=$(t);if(!(!e||t.readOnly()||!t.commands.isEnabled("chart.format-area"))){try{t.session()?.editChartEx(t.activeSheet(),e.index,d),m.textContent=""}catch{m.textContent=t.t("This chart element cannot take that setting.")}x()}};return n.addEventListener("office-chart-ex-edit",d=>b(e=>N(e,d.detail.action))),r.addEventListener("office-chart-data-change",d=>b(e=>I(e,d.detail.edits))),u.addEventListener("office-chart-format-edit",d=>{let e=d.detail.intent;e&&b(o=>P(o,e))}),u.addEventListener("office-chart-format-target",d=>{u.target=d.detail.target}),u.addEventListener("office-chart-format-close",h),{element:a,refresh:x,open:()=>{!$(t)||t.readOnly()||(a.hidden=!1,m.textContent="",x())},relocalize:x}}export{ve as createChartExPane};
