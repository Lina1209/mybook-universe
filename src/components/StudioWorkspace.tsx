"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { allWorks, saveWork, removeWork, commentsFor, saveComment, removeComment, type Work, type WorkKind, type CommentRecord } from "../lib/studio-store";
import { getToken, getUser } from "../lib/creator-auth";
import type { EpubBook } from "epubjs";

type Mode = "library" | "editor" | "blog" | "audio" | "publications" | "reader";
const base="/mybook-universe/studio";
const uid=()=>typeof crypto!=="undefined"&&"randomUUID" in crypto?crypto.randomUUID():String(Date.now())+Math.random().toString(36).slice(2);
const button="rounded border border-[#c4a574]/60 px-4 py-2 text-sm text-[#e8d5b3] hover:bg-[#c4a574]/15";
const field="w-full rounded border border-[#c4a574]/35 bg-[#171511] px-3 py-2 text-[#f1e8d9] outline-none focus:border-[#c4a574]";
const kinds: Record<Mode,WorkKind|undefined>={library:"book",editor:"book",blog:"post",audio:"audio",publications:undefined,reader:undefined};

export default function StudioWorkspace({mode}:{mode:Mode}) {
 const [items,setItems]=useState<Work[]>([]);
 const [editing,setEditing]=useState<Work|null>(null);
 const [title,setTitle]=useState(""); const [author,setAuthor]=useState(""); const [genre,setGenre]=useState("Рассказ");
 const [description,setDescription]=useState(""); const [body,setBody]=useState("");
 const [file,setFile]=useState<File|null>(null); const [cover,setCover]=useState<File|null>(null); const [formOpen,setFormOpen]=useState(false); const [removeCover,setRemoveCover]=useState(false); const [removeFile,setRemoveFile]=useState(false); const [rightsConfirmed,setRightsConfirmed]=useState(false);
 const [notice,setNotice]=useState(""); const [filter,setFilter]=useState("");
 const [active,setActive]=useState<Work|null>(null); const [readerText,setReaderText]=useState("");
 const [fontSize,setFontSize]=useState(20); const [theme,setTheme]=useState("paper");
 const [comments,setComments]=useState<CommentRecord[]>([]); const [commentText,setCommentText]=useState("");
 const [commentName,setCommentName]=useState("Читатель");
 const epubRef=useRef<HTMLDivElement>(null);
 const user=typeof window!=="undefined"?getUser():null;
 const isOwner=user?.role==="owner";
 const visible=useMemo(()=>items.filter(x=>(mode==="publications"?x.kind!=="audio":(!kinds[mode]||x.kind===kinds[mode]))&&[x.title,x.author,x.genre].join(" ").toLowerCase().includes(filter.toLowerCase())),[items,mode,filter]);
 async function refresh(){try{setItems(await allWorks())}catch(error){setNotice(error instanceof Error?error.message:"Не удалось загрузить общую библиотеку.")}}
 useEffect(()=>{refresh();},[]);
 useEffect(()=>{if(mode==="reader"){const id=localStorage.getItem("mbu_active_work"); if(id) allWorks().then(xs=>setActive(xs.find(x=>x.id===id)||null)).catch(error=>setNotice(error instanceof Error?error.message:"Не удалось открыть книгу."));}},[mode]);
 useEffect(()=>{if(active){commentsFor(active.id).then(setComments).catch(()=>setComments([]));setReaderText(active.body||"");if(!active.file&&active.fileUrl){fetch(active.fileUrl,{headers:{"Authorization":"Bearer "+(localStorage.getItem("mbu_api_token")||"")}}).then(response=>{if(!response.ok)throw new Error("Не удалось загрузить файл книги.");return response.blob()}).then(blob=>setActive(current=>current?.id===active.id?{...current,file:blob}:current)).catch(error=>setNotice(error instanceof Error?error.message:"Ошибка загрузки файла."));}}},[active]);
 useEffect(()=>{let alive=true;async function parse(){if(!active?.file)return;const ext=(active.fileName||"").split(".").pop()?.toLowerCase();
   if(ext==="pdf"){setReaderText("");return}
   if(ext==="epub"){setReaderText("");return}
   if(ext==="docx"){try{const mammoth=await import("mammoth");const result=await mammoth.extractRawText({arrayBuffer:await active.file!.arrayBuffer()});if(alive)setReaderText(result.value)}catch{if(alive)setReaderText("Не удалось прочитать DOCX. Скачайте оригинал и откройте в текстовом редакторе.")}return}
   const raw=await active.file!.text();
   let value=raw;
   if(ext==="fb2"){try{const xml=new DOMParser().parseFromString(raw,"text/xml");value=Array.from(xml.getElementsByTagName("p")).map(p=>p.textContent||"").join("\n\n")}catch{}}
   if(ext==="rtf") value=raw.replace(/\\par[d]?/g,"\n").replace(/\\'[0-9a-f]{2}/gi,"").replace(/\\[a-z]+-?\\d* ?/gi,"").replace(/[{}]/g,"");
   if(ext==="html"||ext==="htm"){const doc=new DOMParser().parseFromString(raw,"text/html");value=doc.body.innerText}
   if(alive)setReaderText(value);
  }parse();return()=>{alive=false}},[active]);
 useEffect(()=>{let book:EpubBook|undefined;let url:string|undefined;let alive=true;async function renderDocument(){if(!active?.file||!epubRef.current)return;const ext=(active.fileName||"").split(".").pop()?.toLowerCase();if(ext==="pdf"){url=URL.createObjectURL(active.file);const frame=document.createElement("iframe");frame.src=url;frame.title=active.title;frame.className="h-[72vh] w-full rounded bg-white";epubRef.current.replaceChildren(frame);return}if(ext==="epub"){try{url=URL.createObjectURL(active.file);const epub=(await import("epubjs")).default;book=epub(url);const rendition=book.renderTo(epubRef.current,{width:"100%",height:"72vh",flow:"paginated"});await rendition.display();}catch{if(alive)setReaderText("Не удалось открыть EPUB в читалке. Оригинал можно скачать кнопкой выше.")}}}renderDocument();return()=>{alive=false;if(book)book.destroy();if(url)URL.revokeObjectURL(url)}},[active]);
 function resetForm(){setEditing(null);setFormOpen(false);setTitle("");setAuthor(user?.name||"");setGenre("Рассказ");setDescription("");setBody("");setFile(null);setCover(null);setRemoveCover(false);setRemoveFile(false);setRightsConfirmed(false)}
 function startEdit(w?:Work){const x=w||null;setFormOpen(true);setRemoveCover(false);setRemoveFile(false);setEditing(x);setTitle(x?.title||"");setAuthor(x?.author||user?.name||"");setGenre(x?.genre||"Рассказ");setDescription(x?.description||"");setBody(x?.body||"");setFile(null);setCover(null);setRightsConfirmed(Boolean(x?.rightsConfirmed));window.scrollTo({top:0,behavior:"smooth"})}
 async function submit(e:React.FormEvent){e.preventDefault();if(!title.trim()){setNotice("Добавьте название.");return}
 const kind:WorkKind=mode==="blog"?"post":mode==="audio"?"audio":editing?.kind||"book";
 const w:Work={id:editing?.id||uid(),kind,title:title.trim(),author:author.trim()||user?.name||"Автор",genre,description,body,fileName:file?.name||(removeFile?undefined:editing?.fileName),file:file||undefined,cover:cover||undefined,removeFile,removeCover,rightsConfirmed,status:editing?.status,createdAt:editing?.createdAt||Date.now(),updatedAt:Date.now()};
 try{await saveWork(w);await refresh();resetForm();setNotice(rightsConfirmed?"Материал отправлен в облако.":"Черновик сохранён в облаке.")}catch(error){setNotice(error instanceof Error?error.message:"Не удалось сохранить материал.")}}
 function canManage(){return !!user&&(isOwner||user.role==="author")}
 async function del(w:Work){if(!canManage()){setNotice("Изменять и удалять материал может только его автор или владелец.");return}if(!confirm("Удалить материал без возможности восстановления?"))return;await removeWork(w.id);if(active?.id===w.id)setActive(null);await refresh();setNotice("Материал удалён.")}
 function download(blob?:Blob,name="download"){if(!blob)return;const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 async function downloadWork(w:Work){if(w.file){download(w.file,w.fileName||w.title);return}if(w.fileUrl){try{const response=await fetch(w.fileUrl,{headers:{Authorization:"Bearer "+getToken()}});if(!response.ok)throw new Error("Не удалось скачать файл.");download(await response.blob(),w.fileName||w.title)}catch(error){setNotice(error instanceof Error?error.message:"Не удалось скачать файл.")}return}const blob=new Blob([[w.title,w.author,w.description,w.body].filter(Boolean).join("\n\n")],{type:"text/plain;charset=utf-8"});download(blob,(w.title||"book")+".txt")}
 async function copy(w:Work){const text=[w.title,w.author,w.description,w.body].filter(Boolean).join("\n\n");try{await navigator.clipboard.writeText(text);setNotice("Текст скопирован.")}catch{setNotice("Копирование недоступно в этом браузере.")}}
 function openReader(w:Work){localStorage.setItem("mbu_active_work",w.id);window.location.href=base+"/reader"}
 async function addComment(e:React.FormEvent){e.preventDefault();if(!active||!commentText.trim())return;const c={id:uid(),workId:active.id,author:commentName||"Читатель",text:commentText.trim(),createdAt:Date.now()};await saveComment(c);setComments(await commentsFor(active.id));setCommentText("")}
 async function delComment(id:string){if(!isOwner)return;if(!confirm("Удалить комментарий?"))return;await removeComment(id);if(active)setComments(await commentsFor(active.id))}
 const shell="min-h-screen bg-[#12110e] px-4 py-8 text-[#efe6d6] md:px-8";
 const heading=<><p className="text-xs uppercase tracking-[.28em] text-[#a98d62]">MyBook Universe · Авторская студия</p><h1 className="mt-2 mb-6 text-3xl text-[#d5b77f] md:text-4xl">{({library:"Книжная полка",editor:"Редактор произведений",blog:"Блог автора",audio:"Аудиокниги",publications:"Публикации",reader:"Читалка"})[mode]}</h1></>;
 if(mode==="reader") return <main className={shell+" mx-auto max-w-5xl"}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs tracking-widest text-[#b99a67]">MYBOOK READER</p><h1 className="text-3xl text-[#d5b77f]">{active?.title||"Читалка"}</h1><p className="text-sm text-[#a39886]">{active?.author}</p></div><a className={button} href={base+"/library"}>← К полке</a></div>
 {!active?<p className="mt-10 text-[#a39886]">Сначала выберите книгу на полке.</p>:<><div className="my-5 flex flex-wrap items-center gap-3 border-y border-[#c4a574]/20 py-3"><label className="text-sm">Размер текста <input type="range" min="15" max="32" value={fontSize} onChange={e=>setFontSize(+e.target.value)}/></label><select className={field+" w-auto"} value={theme} onChange={e=>setTheme(e.target.value)}><option value="paper">Бумага</option><option value="sepia">Сепия</option><option value="night">Ночная</option></select><button className={button} onClick={()=>downloadWork(active)}>Скачать оригинал</button><button className={button} onClick={()=>{localStorage.setItem("mbu_bookmark_"+active.id,String(window.scrollY));setNotice("Закладка сохранена.")}}>Закладка</button><button className={button} onClick={()=>navigator.clipboard.writeText(readerText).then(()=>setNotice("Текст скопирован."))}>Копировать текст</button></div>
 <div ref={epubRef} className="mb-5"/><article style={{fontSize}} className={"mx-auto max-w-3xl whitespace-pre-wrap rounded-sm p-6 leading-[1.85] shadow-xl md:p-12 "+(theme==="night"?"bg-[#171a20] text-[#d9d7d0]":theme==="sepia"?"bg-[#e8dcc2] text-[#403323]":"bg-[#f4efe4] text-[#28231d]")}>{readerText||(!active.file?"У этого произведения пока нет текста.": "Загружаем документ…")}</article>
 {active.status==="published"&&<section className="mx-auto mt-8 max-w-3xl"><h2 className="mb-3 text-xl text-[#d5b77f]">Комментарии читателей</h2>{comments.map(c=><div key={c.id} className="mb-3 flex items-start justify-between gap-3 border-b border-[#c4a574]/20 py-3"><div><b>{c.author}</b><p>{c.text}</p></div>{isOwner&&<button className={button} onClick={()=>delComment(c.id)}>Удалить</button>}</div>)}<form onSubmit={addComment} className="mt-4 space-y-2"><input className={field} value={commentName} onChange={e=>setCommentName(e.target.value)} placeholder="Ваше имя"/><textarea className={field} value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Комментарий" rows={3}/><button className={button}>Отправить</button></form></section>}</>}</main>;
 return <main className={shell+" mx-auto max-w-6xl"}>{heading}
 {(mode==="editor"||mode==="blog"||mode==="audio"||((mode==="library"||mode==="publications")&&formOpen))&&<form onSubmit={submit} className="mb-8 grid gap-3 rounded border border-[#c4a574]/30 bg-[#191711] p-4 md:grid-cols-2">
 <h2 className="md:col-span-2 text-xl text-[#d5b77f]">{editing?"Редактировать материал":mode==="audio"?"Добавить аудиокнигу":mode==="blog"?"Новая запись блога":"Новое произведение"}</h2>
 <input className={field} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Название *" required/>
 <input className={field} value={author} onChange={e=>setAuthor(e.target.value)} placeholder="Автор"/>
 <input className={field} value={genre} onChange={e=>setGenre(e.target.value)} placeholder="Жанр / рубрика"/>
 <input className={field} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Краткое описание"/>
 {mode!=="audio"&&<textarea className={field+" md:col-span-2"} rows={7} value={body} onChange={e=>setBody(e.target.value)} placeholder="Текст произведения или записи блога"/>}
 <label className="text-sm text-[#c4a574]">Загрузить файл {mode==="audio"?"аудио":"книги"}<input className="mt-1 block w-full text-sm" type="file" accept={mode==="audio"?"audio/*":".txt,.md,.fb2,.rtf,.pdf,.epub,.docx,.html,.htm"} onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
 <label className="text-sm text-[#c4a574]">Обложка / изображение (можно заменить)<input className="mt-1 block w-full text-sm" type="file" accept="image/*" onChange={e=>setCover(e.target.files?.[0]||null)}/></label>
 {(editing?.cover||editing?.coverUrl||cover)&&!removeCover&&<div className="md:col-span-2 flex items-center gap-3">{cover?<img className="h-20 w-16 object-cover" src={URL.createObjectURL(cover)} alt={title + " — обложка"}/>:editing?.cover?<img className="h-20 w-16 object-cover" src={URL.createObjectURL(editing.cover)} alt={title + " — обложка"}/>:editing?.coverUrl?<img className="h-20 w-16 object-cover" src={editing.coverUrl} alt={title + " — обложка"}/>:null}<button type="button" className={button} onClick={()=>{setCover(null);setRemoveCover(true)}}>Удалить изображение</button></div>}{(editing?.file||editing?.fileUrl)&&!removeFile&&<button type="button" className={button+" md:col-span-2"} onClick={()=>{setFile(null);setRemoveFile(true)}}>Удалить прикреплённый файл</button>}
 <label className="md:col-span-2 flex items-start gap-2 text-sm text-[#c4a574]"><input type="checkbox" checked={rightsConfirmed} onChange={e=>setRightsConfirmed(e.target.checked)}/><span>Подтверждаю, что имею право размещать этот текст, книгу, изображение или аудиозапись. Без подтверждения материал останется черновиком.</span></label><div className="flex flex-wrap gap-2 md:col-span-2"><button className={button} type="submit">Сохранить</button><button className={button} type="button" onClick={resetForm}>Очистить форму</button></div>
 </form>}
 {notice&&<p className="mb-4 text-sm text-[#d5b77f]">{notice}</p>}
 <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><input className={field+" max-w-md"} value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Поиск по названию и автору"/>{mode==="library"&&<button className={button} onClick={()=>startEdit()}>＋ Добавить книгу</button>}{mode==="blog"&&<a className={button} href={base+"/editor"}>Перейти в редактор</a>}</div>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(w=><article key={w.id} className="overflow-hidden rounded border border-[#c4a574]/30 bg-[#191711]">
 {w.cover||w.coverUrl?<img className="h-52 w-full object-cover" src={w.cover?URL.createObjectURL(w.cover):w.coverUrl} alt={w.title}/>:<div className="flex h-40 items-center justify-center bg-[#211e17] text-4xl text-[#8c744e]">❧</div>}
 <div className="p-4"><p className="text-xs uppercase tracking-wider text-[#a98d62]">{w.genre}</p><h2 className="mt-1 text-xl text-[#e7d2ac]">{w.title}</h2><p className="text-sm text-[#a39886]">{w.author}</p>{w.description&&<p className="mt-2 text-sm">{w.description}</p>}
 {w.kind==="audio"&&w.status==="published"&&w.fileUrl&&<audio className="mt-3 w-full" controls src={w.fileUrl}/>}{w.kind==="audio"&&w.status!=="published"&&<p className="mt-3 text-xs text-[#a39886]">Аудиофайл сохранён · ожидает публикации</p>}
 <div className="mt-4 flex flex-wrap gap-2">{w.kind==="book"&&<button className={button} onClick={()=>openReader(w)}>Читать</button>}<button className={button} onClick={()=>copy(w)}>Копировать</button>{(w.file||w.fileUrl||w.body)&&<button className={button} onClick={()=>downloadWork(w)}>Скачать</button>}{(w.cover||w.coverUrl)&&<button className={button} onClick={async()=>{if(w.cover)download(w.cover,(w.title||"book")+"-cover");else if(w.coverUrl){try{const response=await fetch(w.coverUrl,{headers:{Authorization:"Bearer "+getToken()}});if(!response.ok)throw new Error("Не удалось скачать обложку.");download(await response.blob(),(w.title||"book")+"-cover")}catch(error){setNotice(error instanceof Error?error.message:"Не удалось скачать обложку.")}}}}>Обложка</button>}{canManage()&&<><button className={button} onClick={()=>startEdit(w)}>Изменить</button><button className={button} onClick={()=>del(w)}>Удалить</button></>}</div>
 </div>{w.status==="published"&&<WorkCommentPanel workId={w.id} isOwner={isOwner}/>}</article>)}</div>{visible.length===0&&<p className="py-10 text-center text-[#a39886]">Пока здесь нет материалов. Добавьте первую книгу или запись через редактор.</p>}
 </main>;
}


function WorkCommentPanel({workId,isOwner}:{workId:string;isOwner:boolean}) {
 const [comments,setComments]=useState<CommentRecord[]>([]);
 const [name,setName]=useState("Читатель");
 const [text,setText]=useState("");
 useEffect(()=>{commentsFor(workId).then(setComments)},[workId]);
 async function submit(e:React.FormEvent){e.preventDefault();if(!text.trim())return;await saveComment({id:uid(),workId,author:name.trim()||"Читатель",text:text.trim(),createdAt:Date.now()});setComments(await commentsFor(workId));setText("")}
 async function remove(id:string){if(!isOwner||!confirm("Удалить комментарий?"))return;await removeComment(id);setComments(await commentsFor(workId))}
 return <section className="border-t border-[#c4a574]/20 px-4 py-3"><p className="mb-2 text-xs uppercase tracking-wider text-[#b99a67]">Комментарии · {comments.length}</p>{comments.map(c=><div key={c.id} className="mb-2 flex items-start justify-between gap-2 text-sm"><p><b>{c.author}:</b> {c.text}</p>{isOwner&&<button className="text-xs text-[#d5b77f] underline" onClick={()=>remove(c.id)}>Удалить</button>}</div>)}<form onSubmit={submit} className="mt-2 space-y-2"><input className={field} value={name} onChange={e=>setName(e.target.value)} placeholder="Ваше имя"/><textarea className={field} rows={2} value={text} onChange={e=>setText(e.target.value)} placeholder="Оставить комментарий"/><button className={button}>Отправить</button></form></section>
}
