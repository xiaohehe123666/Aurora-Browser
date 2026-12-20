import{a as v}from"./chunk-RQN45OY7.js";import{f as x}from"./chunk-J6ASPB7Y.js";import{i as o,m as d,q as g,s as h,u as m,v as p,y}from"./chunk-BIU4JXNC.js";var k={heading:"Comments",list:"Comments",close:"Close comments",newComment:"New comment",add:"Add comment",reply:"Reply",resolve:"Resolve",reopen:"Reopen",resolved:"Resolved",edit:"Edit",save:"Save",cancel:"Cancel",delete:"Delete",edited:"Edited",empty:"No comments"};function C(e){let t=e.trim().split(/\s+/).filter(Boolean);return(t.length>1?[t[0],t.at(-1)]:t).map(i=>[...i][0]??"").join("").toLocaleUpperCase()}function E(e,t){if(!e)return"";if(!/^\d{4}-\d{2}-\d{2}/.test(e))return e;let i=new Date(e);if(Number.isNaN(i.getTime()))return e;try{return new Intl.DateTimeFormat(t,{dateStyle:"medium",timeStyle:"short"}).format(i)}catch{return e}}var S=`:host {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	gap: var(--office-space-2);
	width: var(--office-comments-pane-width);
	padding: var(--office-space-2-5) var(--office-space-3);
	overflow-y: auto;
	border-inline-start: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: var(--office-font-size-sm) / var(--office-line-height) var(--office-font);
}
:host([hidden]) {
	display: none;
}
:host([list-only]) {
	width: auto;
	padding: 0;
	border: 0;
	background: transparent;
}
.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--office-space-2);
}
h2 {
	margin: 0;
	font-size: var(--office-font-size);
	font-weight: var(--office-font-weight-bold);
}
.composer,
.reply,
.edit {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: var(--office-space-1);
}
textarea {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-control-height-lg);
	resize: vertical;
	padding: var(--office-space-1) var(--office-space-1-5);
	font: inherit;
	color: inherit;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-background);
}
button {
	min-height: var(--office-input-height);
	padding: var(--office-space-0) var(--office-space-2);
	font: inherit;
	color: inherit;
	cursor: pointer;
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-background);
}
button:disabled,
textarea:disabled {
	opacity: 0.5;
	cursor: default;
}
.threads {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-2);
}
.thread {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1-5);
	padding: var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	cursor: pointer;
}
.thread[aria-current='true'] {
	border-color: var(--office-accent);
	box-shadow: inset var(--office-border-width-thick) 0 0 var(--office-accent);
}
.thread[data-resolved='true'] {
	opacity: 0.65;
}
.anchor {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.anchor-label {
	font-weight: var(--office-font-weight-medium);
}
.badge {
	padding: 0 var(--office-space-1);
	border-radius: var(--office-radius-full);
	background: var(--office-selected);
}
.comment {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
	cursor: auto;
}
.comment.reply {
	margin-inline-start: var(--office-space-3);
	padding-inline-start: var(--office-space-2);
	border-inline-start: var(--office-border-width) solid var(--office-border);
}
.meta {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
	min-width: 0;
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-xs);
}
.avatar {
	display: inline-grid;
	flex: none;
	place-items: center;
	width: var(--office-comment-avatar-size);
	height: var(--office-comment-avatar-size);
	border-radius: 50%;
	background: var(--office-accent);
	color: var(--office-accent-foreground);
	font-size: var(--office-font-size-2xs);
	font-weight: var(--office-font-weight-bold);
}
.author {
	overflow: hidden;
	color: var(--office-foreground);
	font-weight: var(--office-font-weight-medium);
	text-overflow: ellipsis;
	white-space: nowrap;
}
time {
	margin-inline-start: auto;
	white-space: nowrap;
}
.text {
	margin: 0;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
u.underline-double {
	text-decoration-style: double;
}
u.underline-dotted {
	text-decoration-style: dotted;
}
u.underline-dashed {
	text-decoration-style: dashed;
}
u.underline-wavy {
	text-decoration-style: wavy;
}
.mention {
	color: var(--office-accent, #0f6cbd);
	font-weight: var(--office-font-weight-medium);
}
.actions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--office-space-1);
}
.empty {
	margin: 0;
	color: var(--office-muted-foreground);
}
.thread:focus-visible,
textarea:focus-visible,
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
@media (forced-colors: active) {
	.thread[aria-current='true'] {
		border-color: Highlight;
	}
	.avatar {
		border: var(--office-border-width) solid CanvasText;
	}
}
`,T=(e,t)=>(t??[]).filter(i=>Number.isFinite(i.start)&&Number.isFinite(i.length)&&i.length>0&&i.start>=0&&i.start+i.length<=e.length).sort((i,a)=>i.start-a.start);function I(e,t){let i=String(e??""),a=[],r=0;for(let s of T(i,t))s.start<r||(s.start>r&&a.push({kind:"text",text:i.slice(r,s.start)}),a.push({kind:"mention",text:i.slice(s.start,s.start+s.length),...s.id!==void 0?{id:s.id}:{},...s.name!==void 0?{name:s.name}:{}}),r=s.start+s.length);return r<i.length&&a.push({kind:"text",text:i.slice(r)}),a}function R(e,t){let i=String(e??""),a=Math.max(0,Math.min(t,i.length));for(let r=a-1;r>=0;r-=1){let s=i[r];if(s==="@")return r>0&&!/\s/u.test(i[r-1])?null:{query:i.slice(r+1,a).toLowerCase(),start:r};if(/\s/u.test(s))return null}return null}function q(e,t,i,a){let r=String(e??""),s=Math.max(0,Math.min(i,r.length)),l=R(r,s),f=l?l.start:s,n=s,u=`@${a.name}`,$=u.length+1-(n-f),b=(t??[]).filter(c=>c.start>=n||c.start+c.length<=f).map(c=>c.start>=n?{...c,start:c.start+$}:c);return b.push({start:f,length:u.length,id:a.id,name:a.name}),b.sort((c,w)=>c.start-w.start),{text:`${r.slice(0,f)}${u} ${r.slice(n)}`,mentions:b,caret:f+u.length+1}}var A=new Set(["BUTTON","TEXTAREA","INPUT","A","SELECT"]),N=class extends y{static styles=m(S);static properties={threads:{attribute:!1},activeThreadId:{attribute:"active-thread-id",type:String},readOnly:{attribute:"read-only",...p},listOnly:{attribute:"list-only",...p},closable:p,addDisabled:{attribute:"add-disabled",...p},currentAuthor:{attribute:"current-author",type:String},canResolve:{attribute:!1},canDelete:{attribute:!1},labels:{attribute:!1},classNames:{attribute:!1},locale:{type:String}};focusedId;editing;constructor(){super(),this.threads=[],this.activeThreadId=null,this.readOnly=!1,this.listOnly=!1,this.closable=!1,this.addDisabled=!1,this.currentAuthor=null,this.canResolve=null,this.canDelete=null,this.labels={},this.classNames={},this.locale=null}get text(){return{...k,...this.labels}}get locked(){return h(this.readOnly)}get rovingId(){let e=this.threads.map(t=>t.id);return this.focusedId&&e.includes(this.focusedId)?this.focusedId:this.activeThreadId&&e.includes(this.activeThreadId)?this.activeThreadId:e[0]}card(e){return e===void 0?null:[...this.renderRoot.querySelectorAll(".thread")].find(t=>t.dataset.threadId===e)??null}focus(e){let t=this.card(this.rovingId)??this.renderRoot.querySelector("textarea");t?t.focus(e):super.focus(e)}focusComposer(){this.renderRoot.querySelector("textarea.new")?.focus()}submitNew(){let e=this.renderRoot.querySelector("textarea.new"),t=e?.value.trim();!e||!t||this.locked||h(this.addDisabled)||(e.value="",this.fire("comment-add",{text:t}))}submitReply(e){let t=this.card(e)?.querySelector("textarea.reply-box"),i=t?.value.trim();!t||!i||this.locked||(t.value="",this.fire("comment-reply",{threadId:e,text:i}))}startEdit({id:e,author:t,text:i}){this.editing={id:e,author:t,text:i},this.requestUpdate(),this.renderRoot.querySelector("textarea.edit-box")?.focus()}stopEdit(){this.editing=void 0,this.requestUpdate()}editConflict(e){return!!this.text.editConflict&&this.editing?.id===e.id&&(this.editing.text!==e.text||this.editing.author!==e.author||e.author!==this.currentAuthor||!!e.textReadOnly)}saveEdit(e,t){if(this.editConflict(t)||t.textReadOnly||t.author!==this.currentAuthor)return;let i=this.renderRoot.querySelector("textarea.edit-box")?.value;i?.trim()&&(this.stopEdit(),!(i===t.text||this.locked)&&this.fire("comment-edit",{threadId:e.id,commentId:t.id,text:i}))}onBoxKey(e,t){e.key==="Enter"&&(e.ctrlKey||e.metaKey)&&!e.isComposing&&(e.preventDefault(),t())}onEditKey(e,t,i){if(e.key!=="Escape")return this.onBoxKey(e,()=>this.saveEdit(t,i));e.preventDefault(),e.stopPropagation(),this.stopEdit()}select(e){this.focusedId=e,this.requestUpdate(),this.fire("thread-select",{threadId:e})}onThreadClick(e,t){e.composedPath().some(i=>i instanceof HTMLElement&&A.has(i.tagName))||this.select(t)}onListKey(e){let t=e.composedPath()[0];if(!(t instanceof HTMLElement)||!t.classList.contains("thread"))return;let i=this.threads.map(s=>s.id),a=i.indexOf(t.dataset.threadId??"");if(a<0)return;let r={ArrowDown:Math.min(a+1,i.length-1),ArrowUp:Math.max(a-1,0),Home:0,End:i.length-1}[e.key];r!==void 0?(e.preventDefault(),this.focusedId=i[r],this.requestUpdate(),this.card(this.focusedId)?.focus()):(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),this.select(i[a]))}renderActions(e,t,i){if(h(this.listOnly))return d;let a=this.text,r=this.locked,s=!!this.currentAuthor&&t.author===this.currentAuthor&&!t.textReadOnly,l=e.id,f=e.resolved?"reopen":"resolve",n=i&&(this.canResolve?.(e)??!0),u=this.canDelete?.(e,t)??!0;return o`<div class="actions"
			>${n?o`<button type="button" data-action=${f} ?disabled=${r} @click=${()=>e.resolved?this.fire("thread-reopen",{threadId:l}):this.fire("thread-resolve",{threadId:l})}>${e.resolved?a.reopen:a.resolve}</button>`:d}${s&&this.editing?.id!==t.id?o`<button type="button" data-action="edit" ?disabled=${r} @click=${()=>this.startEdit(t)}>${a.edit}</button>`:d}${u?o`<button
							type="button"
							data-action="delete"
							?disabled=${r}
							@click=${()=>this.fire("comment-delete",{threadId:l,commentId:t.id})}
							>${a.delete}</button
						>`:d}</div
		>`}commentBody(e){return!e.mentions?.length&&e.displayRuns?.map(t=>t.text).join("")===e.text?e.displayRuns.map(t=>{let i=t.text;return t.bold&&(i=o`<strong>${i}</strong>`),t.italic&&(i=o`<em>${i}</em>`),t.underline&&(i=o`<u
						class=${v(t.underlineStyle&&`underline-${t.underlineStyle}`)}
						>${i}</u
					>`),t.strike&&(i=o`<s>${i}</s>`),t.verticalAlign==="subscript"&&(i=o`<sub>${i}</sub>`),t.verticalAlign==="superscript"&&(i=o`<sup>${i}</sup>`),i}):e.mentions?.length?I(e.text,e.mentions).map(t=>t.kind==="mention"?o`<span class="mention" data-mention="">${t.text}</span>`:t.text):e.text}renderComment(e,t,i){let a=this.text,r=E(t.created,this.locale??void 0),s=this.editing?.id===t.id&&!this.locked?o`<div class="edit">
						<textarea
							class="edit-box"
							aria-label=${a.edit}
							.value=${a.editConflict?this.editing.text:t.text}
							@keydown=${l=>this.onEditKey(l,e,t)}
						></textarea
						>${this.editConflict(t)?o`<div role="alert">${a.editConflict}</div>`:d}<div
							class="actions"
							><button
								type="button"
								data-action="save"
								?disabled=${this.editConflict(t)}
								@click=${()=>this.saveEdit(e,t)}
								>${a.save}</button
							><button type="button" data-action="cancel" @click=${()=>this.stopEdit()}
								>${a.cancel}</button
							></div
						></div
					>`:o`<p class="text">${this.commentBody(t)}</p>`;return o`<div
			class="comment ${i?"root":"reply"} ${this.classNames.comment??""}"
			data-comment-id=${t.id}
			data-resolved=${String(e.resolved)}
			><div class="meta"
				><span
					class="avatar"
					aria-hidden="true"
					style=${v(t.color?`background:${t.color}`:void 0)}
					>${t.initials||C(t.author)}</span
				><span class="author">${t.author}</span
				>${r?o`<time datetime=${v(t.created)}>${r}</time>`:d}${t.edited?o`<span class="edited">${a.edited}</span>`:d}</div
			>${s}${this.renderActions(e,t,i)}</div
		>`}renderThread(e,t){let i=this.text,[a,...r]=e.comments,s=e.resolved&&i.resolved,l=e.anchorLabel||s?o`<div class="anchor"
						>${e.anchorLabel?o`<span class="anchor-label">${e.anchorLabel}</span>`:d}${s?o`<span class="badge">${i.resolved}</span>`:d}</div
					>`:d,f=h(this.listOnly)?d:o`<div class="reply">
					<textarea
						class="reply-box"
						aria-label=${i.reply}
						placeholder=${i.reply}
						?disabled=${this.locked}
						@keydown=${n=>this.onBoxKey(n,()=>this.submitReply(e.id))}
					></textarea
					><button
						type="button"
						data-action="reply"
						?disabled=${this.locked}
						@click=${()=>this.submitReply(e.id)}
						>${i.reply}</button
					></div
				>`;return o`<article
			role="listitem"
			class="thread ${this.classNames.thread??""}"
			data-thread-id=${e.id}
			data-resolved=${String(e.resolved)}
			aria-current=${v(e.id===this.activeThreadId?"true":void 0)}
			tabindex=${e.id===t?"0":"-1"}
			@click=${n=>this.onThreadClick(n,e.id)}
			>${l}${a?this.renderComment(e,a,!0):d}${r.map(n=>this.renderComment(e,n,!1))}${f}</article
		>`}render(){let e=this.text,t=h(this.closable),i=e.heading||t?o`<div class="header"
						>${e.heading?o`<h2>${e.heading}</h2>`:d}${t?o`<button type="button" class="close" data-action="close" aria-label=${e.close} @click=${()=>this.fire("comments-close",{})}>${e.close}</button>`:d}</div
					>`:d,a=h(this.listOnly)?d:o`<div class="composer">
					<textarea
						class="new"
						aria-label=${e.newComment}
						placeholder=${e.newComment}
						?disabled=${this.locked}
						@keydown=${l=>this.onBoxKey(l,()=>this.submitNew())}
					></textarea
					><button
						type="button"
						data-action="add"
						?disabled=${this.locked||h(this.addDisabled)}
						@click=${()=>this.submitNew()}
						>${e.add}</button
					></div
				>`,r=this.rovingId,s=this.threads.length?o`<div class="threads" role="list" aria-label=${e.list} @keydown=${this.onListKey}
					>${x(this.threads,l=>l.id,l=>this.renderThread(l,r))}</div
				>`:o`<p class="empty">${e.empty}</p>`;return o`${i}${a}${s}`}},M=g("office-ui-comments-pane",()=>N);export{R as a,q as b,N as c,M as d};
