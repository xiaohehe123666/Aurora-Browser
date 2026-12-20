import{a as ce,b as pe,c as S,d as he,e as me,f as U,g as ge,h as w,i as xe}from"./chunk-IYMLBHPA.js";import"./chunk-DYZBB2M4.js";import{a as z}from"./chunk-U5OV2DB3.js";import{a as T,b as y,c as j,d as A,e as q,f as M}from"./chunk-RICNJNTQ.js";import{i as F}from"./chunk-XFTB44XO.js";import{b as ue,e as de}from"./chunk-RWJIKQ6D.js";import"./chunk-OJVHUIDS.js";import{a as E}from"./chunk-ZQYAMGNG.js";import"./chunk-35X6SMGT.js";import"./chunk-PRQYWRCI.js";import"./chunk-J6ASPB7Y.js";import"./chunk-NGSZAH5R.js";import"./chunk-5O6JIHMN.js";import"./chunk-XEISQUW2.js";import"./chunk-BYUMT5W6.js";import"./chunk-JEEDEQHK.js";import"./chunk-4H5BJUZ7.js";import"./chunk-VOIQKSCG.js";import"./chunk-YM7UXCB6.js";import"./chunk-DEWDVMZ7.js";import{i as c,m as b,q as re,r as ne,u as le,v as se,y as oe}from"./chunk-BIU4JXNC.js";import"./chunk-TUOMM3BY.js";import{d as f,j as ae}from"./chunk-ZBZHSMGR.js";import"./chunk-4KSOS27X.js";import"./chunk-WXD34PVO.js";import{Nc as $,Pc as Z}from"./chunk-GXX7XH7D.js";import"./chunk-ND6NYEFI.js";import{b as ie}from"./chunk-KNDHACIF.js";import"./chunk-UGXM4JKO.js";import{o as te}from"./chunk-AWIQRTHJ.js";import{F as X,H as Q,S as Y,W as I,m as V,n as G,o as O}from"./chunk-3DZJH4D6.js";import"./chunk-N6LMABSS.js";import"./chunk-3YLHYR2I.js";import"./chunk-ZZQHOHCF.js";import"./chunk-2LVPVI43.js";import"./chunk-XDMEGQP6.js";import"./chunk-RBAVVFSO.js";import"./chunk-CV6IV3W3.js";import"./chunk-3O4EO7UK.js";import"./chunk-GO7J2FPZ.js";import"./chunk-CV5QS2TQ.js";import"./chunk-KZAKTJS7.js";import"./chunk-I4ITMZTJ.js";import"./chunk-6ZRXYVHG.js";import"./chunk-LLNBCWLL.js";import"./chunk-N5H3AG2A.js";import"./chunk-AGQOVVXU.js";import"./chunk-N7UI7UCV.js";import"./chunk-Y7JIBYUK.js";import"./chunk-DSU7TCLB.js";import"./chunk-C4R4FQ56.js";import"./chunk-RMZHQTRW.js";import{a as P,b as D,c as L,d as B,e as J,f as N,g as ee}from"./chunk-QWA6TH3W.js";import"./chunk-BNPYOZ6F.js";import"./chunk-QBD3TFEM.js";import"./chunk-CDDTFV25.js";import"./chunk-F6RJBIQB.js";import"./chunk-MVY7TQZZ.js";import"./chunk-PCUTL6HG.js";import"./chunk-ZW73VPRK.js";import"./chunk-7K532NO4.js";import"./chunk-EFJC4K57.js";import"./chunk-T77JSW6B.js";import"./chunk-3EKMDHVN.js";import"./chunk-XD775TAM.js";import"./chunk-DZKL3HUD.js";import"./chunk-EF5P4PA3.js";import"./chunk-CXWLGQOH.js";import"./chunk-SKIGAFFH.js";import"./chunk-JD33S6CN.js";import"./chunk-UIOJBS6Y.js";import"./chunk-CWGXSH4K.js";import"./chunk-GS2TUJ3L.js";import"./chunk-STTRPFNE.js";import"./chunk-QZKW5OTN.js";import"./chunk-L5UWETLS.js";import"./chunk-KNRPQR2I.js";import"./chunk-C5CWI56X.js";import"./chunk-536X35MP.js";import"./chunk-YRGQ72NV.js";import"./chunk-SFQSA75S.js";import"./chunk-WZDDPCN4.js";import"./chunk-Z2XKUWDE.js";import"./chunk-DKO3GWWP.js";import"./chunk-F4YCMM4D.js";import"./chunk-IYWUY3VA.js";var Ee=[["","Automatic"],["hundreds","Hundreds"],["thousands","Thousands"],["millions","Millions"],["billions","Billions"]];function k(t,i,a,r,n){return c`<label
		>${t.t(i)}<select
			aria-label=${t.t(i)}
			.value=${E(a)}
			?disabled=${t.disabled}
			@change=${s=>n(s.target.value)}
			>${r.map(([s,l])=>c`<option value=${s}>${t.t(l)}</option>`)}</select
		></label
	>`}function H(t,i,a,r){return c`<label
		>${t.t(i)}<input
			type="text"
			aria-label=${t.t(i)}
			.value=${E(a)}
			?disabled=${t.disabled}
			@change=${n=>r(n.target.value)}
	/></label>`}function ve(t,i,a){let r=i.plotArea.axes[a];if(!r)return b;let n=l=>t.send({op:"axisOptions",axisIndex:a,edit:l}),s=r.scaling?.kind==="val";return c`${t.check("Visible",!r.hidden,l=>n({visible:l}))}${H(t,"Axis title",r.title?.tx?.value??r.title?.tx?.rich?.text??"",l=>n({title:l.trim()||null}))}${t.check("Major gridlines",!!r.majorGridlines,l=>n({majorGridlines:l}))}${t.check("Minor gridlines",!!r.minorGridlines,l=>n({minorGridlines:l}))}${s?c`${H(t,"Number format",r.numberFormat?.formatCode??"",l=>n({numberFormat:l.trim()?{formatCode:l.trim(),sourceLinked:!1}:null}))}${r.units?.unit==="percentage"?b:k(t,"Display units",r.units?.unit??"",Ee,l=>n({units:l||null}))}`:b}`}function Ce(t,i,a){let r=i.plotArea.series[a];if(!r||r.ownerIndex!==void 0)return b;let n=r.layoutProperties,s=O(i),l=H(t,"Series name",r.tx?.value??r.tx?.rich?.text??"",e=>t.send({op:"seriesName",seriesIndex:a,name:e})),x=s==="clusteredColumn"||s==="pareto"?c`${t.check("By category",!!n?.aggregation,e=>t.send({op:"binning",seriesIndex:a,binning:e?"category":{...n?.binning}}))}${n?.aggregation?b:["overflow","underflow"].map(e=>t.number(e==="overflow"?"Overflow bin":"Underflow bin",typeof n?.binning?.[e]=="number"?n.binning[e]:void 0,o=>t.send({op:"binning",seriesIndex:a,binning:{...n?.binning,[e]:o??"auto"}})))}`:b,d=i.plotArea.axes.findIndex(e=>e.scaling?.kind==="cat"),u=s==="funnel"&&d>=0?t.number("Gap width",(()=>{let e=i.plotArea.axes[d].scaling;return e?.kind==="cat"&&typeof e.gapWidth=="number"?Math.round(e.gapWidth*100):void 0})(),e=>{e!==void 0&&(e<0||e>500)||t.send({op:"axis",axisIndex:d,edit:{scaling:{kind:"cat",gapWidth:e===void 0?"auto":e/100}}})}):b,p=n?.geography,h=s==="regionMap"?c`<fieldset
					><legend>${t.t("Map")}</legend>${p?c`${k(t,"Map projection",p.projectionType??"auto",[["auto","Automatic"],...Y.map(e=>[e,e.charAt(0).toUpperCase()+e.slice(1)])],e=>t.send({op:"regionMap",seriesIndex:a,options:{projectionType:e}}))}${k(t,"Map area",p.viewedRegionType??"auto",[["auto","Automatic"],["dataOnly","Only regions with data"],["world","World"]],e=>t.send({op:"regionMap",seriesIndex:a,options:{viewedRegionType:e}}))}`:b}${k(t,"Map labels",n?.regionLabelLayout??"auto",[["auto","Automatic"],["none","None"],["bestFitOnly","Best fit only"],["showAll","Show all"]],e=>t.send({op:"regionMap",seriesIndex:a,options:{regionLabelLayout:e}}))}${p?.geoCacheXml?b:c`<p role="note">
									${t.t("Map outlines here are approximate. Office draws a new map only after it adds map data through its online service.")}
								</p>`}</fieldset
				>`:b;return c`${l}${x}${u}${h}`}var be=["Chart title","Chart type","Series","Add series","Remove series","Connector lines","Subtotal points","Bin size","Bin count","Parent labels","None","Banner","Overlapping","Mean line","Mean marker","Outliers","Inner points","Quartile method","Inclusive","Exclusive","Axis","Minimum","Maximum","Major unit","Minor unit","Show tick labels","Point label","Show value","Waterfall","Histogram","Box and Whisker","Treemap","Sunburst","Funnel","Map","Series name","Pareto line","Visible","Axis title","Major gridlines","Minor gridlines","Number format","Display units","Category axis","Value axis","Percentage axis","Automatic","Hundreds","Thousands","Millions","Billions","By category","Overflow bin","Underflow bin","Gap width","Map projection","Map area","Map labels","Mercator","Miller","Robinson","Albers","Only regions with data","World","Best fit only","Show all","Pareto","Map outlines here are approximate. Office draws a new map only after it adds map data through its online service."],$e={en:be,de:["Diagrammtitel","Diagrammtyp","Datenreihe","Datenreihe hinzuf\xFCgen","Datenreihe entfernen","Verbindungslinien","Zwischensummenpunkte","Klassenbreite","Klassenanzahl","\xDCbergeordnete Beschriftungen","Keine","Banner","\xDCberlappend","Mittelwertlinie","Mittelwertmarkierung","Ausrei\xDFer","Innere Punkte","Quartilmethode","Inklusiv","Exklusiv","Achse","Minimum","Maximum","Haupteinheit","Hilfseinheit","Teilstrichbeschriftungen anzeigen","Datenpunktbeschriftung","Wert anzeigen","Wasserfall","Histogramm","Kastengrafik","Treemap","Sunburst","Trichter","Karte","Datenreihenname","Pareto-Linie","Sichtbar","Achsentitel","Hauptgitternetzlinien","Hilfsgitternetzlinien","Zahlenformat","Anzeigeeinheiten","Rubrikenachse","Gr\xF6\xDFenachse","Prozentachse","Automatisch","Hunderter","Tausender","Millionen","Milliarden","Nach Kategorie","\xDCberlaufklasse","Unterlaufklasse","Abstandsbreite","Kartenprojektion","Kartenbereich","Kartenbeschriftungen","Mercator","Miller","Robinson","Albers","Nur Regionen mit Daten","Welt","Nur optimale Anpassung","Alle anzeigen","Pareto","Die Kartenumrisse sind hier angen\xE4hert. Office zeichnet eine neue Karte erst, nachdem es \xFCber seinen Onlinedienst Kartendaten hinzugef\xFCgt hat."],fr:["Titre du graphique","Type de graphique","S\xE9rie","Ajouter une s\xE9rie","Supprimer la s\xE9rie","Lignes de connexion","Points de sous-total","Largeur de classe","Nombre de classes","\xC9tiquettes parentes","Aucune","Banni\xE8re","Superpos\xE9es","Ligne de moyenne","Marqueur de moyenne","Valeurs aberrantes","Points internes","M\xE9thode des quartiles","Inclusive","Exclusive","Axe","Minimum","Maximum","Unit\xE9 principale","Unit\xE9 secondaire","Afficher les \xE9tiquettes de graduation","\xC9tiquette de point","Afficher la valeur","Cascade","Histogramme","Bo\xEEte \xE0 moustaches","Compartimentage","Rayons de soleil","Entonnoir","Carte","Nom de la s\xE9rie","Courbe de Pareto","Visible","Titre de l\u2019axe","Quadrillage principal","Quadrillage secondaire","Format de nombre","Unit\xE9s d\u2019affichage","Axe des abscisses","Axe des ordonn\xE9es","Axe des pourcentages","Automatique","Centaines","Milliers","Millions","Milliards","Par cat\xE9gorie","Classe de d\xE9passement sup\xE9rieur","Classe de d\xE9passement inf\xE9rieur","Largeur de l\u2019intervalle","Projection cartographique","Zone cartographique","\xC9tiquettes de carte","Mercator","Miller","Robinson","Albers","Uniquement les r\xE9gions avec des donn\xE9es","Monde","Ajustement optimal uniquement","Afficher tout","Pareto","Les contours de la carte sont approximatifs ici. Office ne dessine une nouvelle carte qu\u2019apr\xE8s y avoir ajout\xE9 des donn\xE9es cartographiques via son service en ligne."],es:["T\xEDtulo del gr\xE1fico","Tipo de gr\xE1fico","Serie","Agregar serie","Quitar serie","L\xEDneas de conexi\xF3n","Puntos de subtotal","Ancho del intervalo","N\xFAmero de intervalos","Etiquetas principales","Ninguna","Banda","Superpuestas","L\xEDnea de media","Marcador de media","Valores at\xEDpicos","Puntos internos","M\xE9todo de cuartiles","Inclusivo","Exclusivo","Eje","M\xEDnimo","M\xE1ximo","Unidad principal","Unidad secundaria","Mostrar etiquetas de graduaci\xF3n","Etiqueta de punto","Mostrar valor","Cascada","Histograma","Cajas y bigotes","Rect\xE1ngulos","Proyecci\xF3n solar","Embudo","Mapa","Nombre de la serie","L\xEDnea de Pareto","Visible","T\xEDtulo del eje","L\xEDneas de divisi\xF3n principales","L\xEDneas de divisi\xF3n secundarias","Formato de n\xFAmero","Unidades de visualizaci\xF3n","Eje de categor\xEDas","Eje de valores","Eje de porcentaje","Autom\xE1tico","Centenas","Miles","Millones","Miles de millones","Por categor\xEDa","Discretizaci\xF3n de desbordamiento","Discretizaci\xF3n de subdesbordamiento","Ancho del intervalo","Proyecci\xF3n de mapa","\xC1rea del mapa","Etiquetas de mapa","Mercator","Miller","Robinson","Albers","Solo regiones con datos","Mundo","Solo mejor ajuste","Mostrar todo","Pareto","Aqu\xED los contornos del mapa son aproximados. Office dibuja un mapa nuevo solo despu\xE9s de a\xF1adirle datos de mapa mediante su servicio en l\xEDnea."],"zh-CN":["\u56FE\u8868\u6807\u9898","\u56FE\u8868\u7C7B\u578B","\u7CFB\u5217","\u6DFB\u52A0\u7CFB\u5217","\u5220\u9664\u7CFB\u5217","\u8FDE\u63A5\u7EBF","\u5C0F\u8BA1\u6570\u636E\u70B9","\u7BB1\u5BBD\u5EA6","\u7BB1\u6570\u91CF","\u7236\u7EA7\u6807\u7B7E","\u65E0","\u6A2A\u5E45","\u91CD\u53E0","\u5E73\u5747\u503C\u7EBF","\u5E73\u5747\u503C\u6807\u8BB0","\u5F02\u5E38\u503C","\u5185\u90E8\u6570\u636E\u70B9","\u56DB\u5206\u4F4D\u6570\u65B9\u6CD5","\u5305\u542B","\u4E0D\u5305\u542B","\u5750\u6807\u8F74","\u6700\u5C0F\u503C","\u6700\u5927\u503C","\u4E3B\u8981\u5355\u4F4D","\u6B21\u8981\u5355\u4F4D","\u663E\u793A\u523B\u5EA6\u6807\u7B7E","\u6570\u636E\u70B9\u6807\u7B7E","\u663E\u793A\u6570\u503C","\u7011\u5E03\u56FE","\u76F4\u65B9\u56FE","\u7BB1\u5F62\u56FE","\u6811\u72B6\u56FE","\u65ED\u65E5\u56FE","\u6F0F\u6597\u56FE","\u5730\u56FE","\u7CFB\u5217\u540D\u79F0","\u6392\u5217\u7EBF","\u53EF\u89C1","\u5750\u6807\u8F74\u6807\u9898","\u4E3B\u8981\u7F51\u683C\u7EBF","\u6B21\u8981\u7F51\u683C\u7EBF","\u6570\u5B57\u683C\u5F0F","\u663E\u793A\u5355\u4F4D","\u5206\u7C7B\u8F74","\u6570\u503C\u8F74","\u767E\u5206\u6BD4\u8F74","\u81EA\u52A8","\u767E","\u5343","\u767E\u4E07","\u5341\u4EBF","\u6309\u7C7B\u522B","\u6EA2\u51FA\u7BB1","\u4E0B\u6EA2\u7BB1","\u95F4\u9699\u5BBD\u5EA6","\u5730\u56FE\u6295\u5F71","\u5730\u56FE\u533A\u57DF","\u5730\u56FE\u6807\u7B7E","\u58A8\u5361\u6258","\u7C73\u52D2","\u7F57\u5BBE\u68EE","\u963F\u5C14\u4F2F\u65AF","\u4EC5\u9650\u5305\u542B\u6570\u636E\u7684\u533A\u57DF","\u4E16\u754C","\u4EC5\u6700\u4F73\u5339\u914D","\u5168\u90E8\u663E\u793A","\u6392\u5217\u56FE","\u6B64\u5904\u7684\u5730\u56FE\u8F6E\u5ED3\u4E3A\u8FD1\u4F3C\u503C\u3002Office \u4EC5\u5728\u901A\u8FC7\u5176\u8054\u673A\u670D\u52A1\u6DFB\u52A0\u5730\u56FE\u6570\u636E\u540E\u624D\u4F1A\u7ED8\u5236\u65B0\u5730\u56FE\u3002"]};function ye(t,i){let a=ie(t,["en","de","fr","es","zh-CN"],"en");return $e[a][be.indexOf(i)]??i}var Ae=`:host {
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
`,Fe=class extends oe{static styles=le(Ae);static properties={space:{attribute:!1},locale:{type:String},disabled:se};seriesIndex=0;axisIndex=0;pointIndex=0;send(t){this.disabled||ne(this,"office-chart-ex-edit",{action:t})}t(t){return ye(this.locale??"en",t)}check(t,i,a){return c`<label
			>${this.t(t)}<input
				type="checkbox"
				aria-label=${this.t(t)}
				.checked=${E(i??!1)}
				?disabled=${this.disabled}
				@change=${r=>a(r.target.checked)}
		/></label>`}number(t,i,a){return c`<label
			>${this.t(t)}<input
				type="number"
				aria-label=${this.t(t)}
				.value=${E(i===void 0?"":String(i))}
				?disabled=${this.disabled}
				@change=${r=>{let n=r.target,s=n.value===""?void 0:Number(n.value);(s===void 0||Number.isFinite(s))&&a(s)}}
		/></label>`}host(){return{t:t=>this.t(t),send:t=>this.send(t),disabled:this.disabled,check:(t,i,a)=>this.check(t,i,a),number:(t,i,a)=>this.number(t,i,a)}}render(){let t=this.space;if(!t)return b;let i=Math.min(this.seriesIndex,t.plotArea.series.length-1),a=t.plotArea.series[i];if(!a)return b;let r=a.layoutProperties,n=Math.min(this.axisIndex,Math.max(0,t.plotArea.axes.length-1)),s=t.plotArea.axes[n],l=O(t)??"waterfall",x={waterfall:"Waterfall",clusteredColumn:"Histogram",pareto:"Pareto",boxWhisker:"Box and Whisker",treemap:"Treemap",sunburst:"Sunburst",funnel:"Funnel",regionMap:"Map"},d=e=>s?.scaling?.kind==="val"&&typeof s.scaling[e]=="number"?s.scaling[e]:void 0,u=(e,o)=>this.send({op:"axis",axisIndex:n,edit:{scaling:{...s?.scaling?.kind==="val"?s.scaling:{kind:"val"},[e]:o??"auto"}}}),p=V(t).categories.length,h=a.dataLabels?.labels.find(e=>e.index===this.pointIndex);return c` <label
				>${this.t("Chart title")}<input
					type="text"
					aria-label=${this.t("Chart title")}
					.value=${E(t.title?.tx?.value??t.title?.tx?.rich?.text??"")}
					?disabled=${this.disabled}
					@change=${e=>this.send({op:"title",text:e.target.value||void 0})}
			/></label>
			<label
				>${this.t("Chart type")}<select
					aria-label=${this.t("Chart type")}
					.value=${E(l)}
					?disabled=${this.disabled}
					@change=${e=>this.send({op:"layout",layout:e.target.value})}
					>${G.filter(e=>e!=="regionMap"||l==="regionMap").map(e=>c`<option value=${e}>${this.t(x[e])}</option>`)}</select
				></label
			>
			<label
				>${this.t("Series")}<select
					aria-label=${this.t("Series")}
					.value=${E(String(i))}
					@change=${e=>{this.seriesIndex=Number(e.target.value),this.requestUpdate()}}
					>${t.plotArea.series.map((e,o)=>c`<option value=${o}>${e.ownerIndex!==void 0&&e.layoutId==="paretoLine"?this.t("Pareto line"):e.tx?.value??e.tx?.rich?.text??o+1}</option>`)}</select
				></label
			>
			<button
				?disabled=${this.disabled||l==="pareto"||!["boxWhisker","clusteredColumn"].includes(a.layoutId)}
				@click=${()=>this.send({op:"addSeries",name:`${this.t("Series")} ${t.plotArea.series.length+1}`,templateIndex:i})}
				>${this.t("Add series")}</button
			>
			<button
				?disabled=${this.disabled||t.plotArea.series.filter(e=>e.ownerIndex===void 0).length<2}
				@click=${()=>this.send({op:"removeSeries",seriesIndex:i})}
				>${this.t("Remove series")}</button
			>
			${Ce(this.host(),t,i)}
			${a.layoutId==="waterfall"?c`<fieldset
							><legend>${this.t("Waterfall")}</legend>
							${this.check("Connector lines",r?.visibility?.connectorLines??!0,e=>this.send({op:"waterfall",seriesIndex:i,options:{connectorLines:e}}))}
							<label
								>${this.t("Subtotal points")}<input
									aria-label=${this.t("Subtotal points")}
									.value=${E((r?.subtotals??[]).join(", "))}
									?disabled=${this.disabled}
									@change=${e=>{let o=e.target.value,g=o.trim()?o.split(",").map(m=>Number(m.trim())):[];g.every(m=>Number.isSafeInteger(m)&&m>=0&&m<p)&&this.send({op:"waterfall",seriesIndex:i,options:{subtotals:g}})}} /></label
						></fieldset>`:b}
			${a.layoutId==="clusteredColumn"?c`<fieldset
							><legend>${this.t("Histogram")}</legend>${this.number("Bin size",r?.binning?.binSize,e=>{e!==void 0&&e>0&&this.send({op:"binning",seriesIndex:i,binning:{...r?.binning,binSize:e}})})}${this.number("Bin count",r?.binning?.binCount,e=>{if(e!==void 0&&Number.isSafeInteger(e)&&e>0){let{binSize:o,...g}=r?.binning??{};this.send({op:"binning",seriesIndex:i,binning:{...g,binCount:e}})}})}</fieldset
						>`:b}
			${a.layoutId==="treemap"?c`<label
							>${this.t("Parent labels")}<select
								aria-label=${this.t("Parent labels")}
								.value=${E(r?.parentLabelLayout??"banner")}
								?disabled=${this.disabled}
								@change=${e=>this.send({op:"parentLabels",seriesIndex:i,layout:e.target.value})}
								>${["none","banner","overlapping"].map((e,o)=>c`<option value=${e}>${this.t(["None","Banner","Overlapping"][o])}</option>`)}</select
							></label
						>`:b}
			${a.layoutId==="boxWhisker"?c`<fieldset
							><legend>${this.t("Box and Whisker")}</legend
							>${["meanLine","meanMarker","outliers","nonoutliers"].map((e,o)=>this.check(["Mean line","Mean marker","Outliers","Inner points"][o],r?.visibility?.[e],g=>this.send({op:"boxWhisker",seriesIndex:i,options:{[e]:g}})))}<label
								>${this.t("Quartile method")}<select
									aria-label=${this.t("Quartile method")}
									.value=${E(r?.statistics?.quartileMethod??"inclusive")}
									?disabled=${this.disabled}
									@change=${e=>this.send({op:"boxWhisker",seriesIndex:i,options:{quartileMethod:e.target.value}})}
									><option value="inclusive">${this.t("Inclusive")}</option
									><option value="exclusive">${this.t("Exclusive")}</option></select
								></label
							></fieldset
						>`:b}
			${t.plotArea.axes.length?c`<fieldset
							><legend>${this.t("Axis")}</legend
							><select
								aria-label=${this.t("Axis")}
								.value=${E(String(n))}
								@change=${e=>{this.axisIndex=Number(e.target.value),this.requestUpdate()}}
								>${t.plotArea.axes.map((e,o)=>c`<option value=${o}>${this.t(e.scaling?.kind==="cat"?"Category axis":e.units?.unit==="percentage"?"Percentage axis":"Value axis")} ${e.id??o+1}</option>`)}</select
							>${s?.scaling?.kind==="val"?c`${this.number("Minimum",d("min"),e=>u("min",e))}${this.number("Maximum",d("max"),e=>u("max",e))}${this.number("Major unit",d("majorUnit"),e=>{(e===void 0||e>0)&&u("majorUnit",e)})}${this.number("Minor unit",d("minorUnit"),e=>{(e===void 0||e>0)&&u("minorUnit",e)})}`:b}${this.check("Show tick labels",!!s?.tickLabels,e=>this.send({op:"tickLabels",axisIndex:n,visible:e}))}${ve(this.host(),t,n)}</fieldset
						>`:b}
			<fieldset
				><legend>${this.t("Point label")}</legend
				><input
					type="number"
					min="0"
					max=${Math.max(0,p-1)}
					aria-label=${this.t("Point label")}
					.value=${E(String(this.pointIndex))}
					@change=${e=>{let o=Number(e.target.value);Number.isSafeInteger(o)&&o>=0&&o<p&&(this.pointIndex=o,this.requestUpdate())}}
				/>${this.check("Show value",h?.visibility?.value??a.dataLabels?.visibility?.value,e=>this.send({op:"pointLabel",seriesIndex:i,pointIndex:this.pointIndex,label:{...h,visibility:{...h?.visibility,value:e}}}))}</fieldset
			>`}},_=re("office-ui-chart-ex-options",()=>Fe);function De(t){let i=a=>f(t,`chart.sheet.${a}`);return{heading:i("heading"),addCategory:i("addCategory"),addSeries:i("addSeries"),addCategoryShort:i("addCategoryShort"),addSeriesShort:i("addSeriesShort"),removeCategory:i("removeCategory"),removeSeries:i("removeSeries"),categories:i("categories"),seriesName:i("seriesName"),categoryLabel:i("categoryLabel"),valueCell:i("valueCell"),summary:i("summary"),invalidNumber:i("invalidNumber")}}function Be(t,i,a){let r=t.title.trim(),n=S(t.type);if(n){let x=P(n,r&&!i?{title:r}:{});return i?D(x,d=>{let{title:u,legend:p,...h}=d;return h}):x}let s=U(t.type,t.grouping),l=a??N(s,r&&!i?{title:r}:{});if(a)try{l=L(a,x=>Q(x,s))}catch{}return i?L(l,x=>{let{title:d,...u}=x;return X({...u,autoTitleDeleted:!0},{visible:!1})}):l}function Me(t){return{chartType:f(t,"Chart type"),grouping:f(t,"Grouping"),title:f(t,"Chart title"),data:f(t,"Chart data"),dataHint:f(t,"chart.dataHint"),preview:f(t,"Preview")}}function Ve(t,i){let a=T(i?"Change Chart Type":"Insert Chart","dve-format-dialog dve-chart-dialog");_();let r=document.createElement("office-ui-chart-ex-options"),n=F("OK",!0);de();let s=document.createElement("office-ui-chart-picker");s.changeOnly=i;let l=document.createElement("p");l.setAttribute("role","status");let x=document.createElement("p");x.setAttribute("role","note"),x.className="dve-chart-note";let d=()=>{x.textContent=S(s.value.type)==="regionMap"?f(h,"chart.mapNotice"):""};s.addEventListener("office-chart-change",d);let u=F("Cancel"),p=F("OK",!0),h="en",e,o=()=>{A(a,!1),a.replaceChildren(),e=void 0,z(t.view())};return n.addEventListener("click",o),r.addEventListener("office-chart-ex-edit",g=>{let m=t.view();if(m){try{w(m,v=>D(v,C=>I(C,g.detail.action))),l.textContent=""}catch{l.textContent=f(h,"chart.readOnly")}r.space=$(m.state)?.chart.chartExSpace}}),u.addEventListener("click",o),q(a,o),p.addEventListener("click",()=>{let g=t.view(),{type:m,grouping:v,title:C}=s.value;if(g?.editable)if(i)xe(g,m,v);else{let R=S(m),W=C.trim()?{title:C.trim()}:{},fe=R?P(R,W):N(U(m,v),W),K=Z(g.state,ee(fe));K&&g.dispatch(K)}o()}),s.drawPreview=(g,m,v)=>{try{let C=Be(g,v,e);return te(C,m.width,m.height,t.theme()).svg??""}catch{return""}},{element:a,close:o,setLocale(g){h=g},get isOpen(){return j(a)},open(){let g=t.view();if(!g?.editable)return;let m=i?$(g.state):void 0;if(i&&m?.editable&&m.chart.chartExSpace){r.space=m.chart.chartExSpace,r.locale=h,l.textContent="",a.replaceChildren(r,l,y(n)),M(a,h),A(a,!0),n.focus();return}i&&!m?.editable?(l.textContent=f(h,"chart.readOnly"),a.replaceChildren(l,y(u))):(e=m?.chart,s.types=[...ce,...i?[]:pe].map(([v,C])=>({id:v,label:f(h,C)})),s.groupings=he.map(([v,C])=>({id:v,label:f(h,C)})),s.groupedTypes=[...me],s.labels=Me(h),s.value=e?{...ge(e),title:e.title??""}:{type:"column",grouping:"clustered",title:f(h,"Chart title")},d(),a.replaceChildren(s,x,y(u,p))),M(a,h),A(a,!0),(i&&!e?u:p).focus()}}}function Ge(t){let i=T("Edit Data","dve-format-dialog dve-chart-data-dialog");ue(),_();let a=document.createElement("office-ui-chart-ex-options"),r=document.createElement("office-ui-chart-data-sheet"),n=document.createElement("p");n.setAttribute("role","status");let s=F("OK",!0),l="en",x=()=>{A(i,!1),i.replaceChildren(),z(t.view())};return s.addEventListener("click",x),q(i,x),r.addEventListener("office-chart-data-change",d=>{let u=t.view(),{edits:p}=d.detail;if(!u)return;try{w(u,o=>J(o,p)),n.textContent=""}catch{n.textContent=f(l,"chart.readOnly")}a.space=$(u.state)?.chart.chartExSpace;let h=$(u.state)?.chart,e=B(h);e&&(r.data=e)}),a.addEventListener("office-chart-ex-edit",d=>{let u=t.view();if(!u)return;try{w(u,h=>D(h,e=>I(e,d.detail.action))),n.textContent=""}catch{n.textContent=f(l,"chart.readOnly")}a.space=$(u.state)?.chart.chartExSpace;let p=B($(u.state)?.chart);p&&(r.data=p)}),{element:i,close:x,setLocale(d){l=d},get isOpen(){return j(i)},open(){let d=t.view();if(!d?.editable)return;let u=B($(d.state)?.chart);if(!u)n.textContent=f(l,"chart.readOnly"),i.replaceChildren(n,y(s));else{r.labels=De(l),r.locale=l,r.data=u;let p=$(d.state)?.chart;a.space=p?.chartExSpace,a.locale=l,r.disabled=!!p?.chartExSpace?.chartData.externalData&&!p.workbookPartName,n.textContent=r.disabled?f(l,"chart.readOnly"):"",i.replaceChildren(...p?.chartExSpace?[a]:[],r,n,y(s))}M(i,l),ae(n,l),A(i,!0),s.focus()}}}export{Ge as createChartDataDialog,Ve as createChartTypeDialog};
