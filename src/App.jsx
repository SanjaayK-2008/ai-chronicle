import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, BrainCircuit, ChevronRight,
  Clock3, Search, Menu, X, Sparkles, Trophy, Network, Users, Cpu,
  Library, Telescope, Info, RotateCcw, Check, Circle
} from 'lucide-react';
import { timelineEvents, researchers, breakthroughs, technologies, glossaryTerms, futureTopics, aiFacts, quizQuestions, wikipediaSources, extendedProfiles, editorialNotes } from './data';
import './index.css';

const nav = [
  ['Home','/','Overview'], ['Timeline','/timeline','History'], ['Breakthroughs','/breakthroughs','Discoveries'],
  ['Researchers','/researchers','People'], ['Technologies','/technologies','Systems'], ['Glossary','/glossary','Reference'],
  ['Future','/future','Horizons'], ['Quiz','/quiz','Knowledge'], ['Bookmarks','/bookmarks','Collection'], ['About','/about','Story'],
];

function useBookmarks() {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ai-chronicle-bookmarks')) || []; } catch { return []; }
  });
  useEffect(() => localStorage.setItem('ai-chronicle-bookmarks', JSON.stringify(items)), [items]);
  const toggle = (type, id) => setItems(v => v.some(x => x.type === type && x.id === id) ? v.filter(x => !(x.type === type && x.id === id)) : [...v, {type,id}]);
  const has = (type,id) => items.some(x => x.type === type && x.id === id);
  return {items, toggle, has};
}

const BookmarkButton = ({bookmarks,type,id,label='Bookmark'}) => (
  <span
    role="button"
    tabIndex={0}
    className={`icon-button bookmark-button ${bookmarks.has(type,id) ? 'saved' : ''}`}
    onClick={e => { e.stopPropagation(); bookmarks.toggle(type,id); }}
    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); bookmarks.toggle(type,id); } }}
    aria-label={bookmarks.has(type,id) ? `Remove ${label}` : `Save ${label}`}
  >
    {bookmarks.has(type,id) ? <BookmarkCheck size={17}/> : <Bookmark size={17}/>}
  </span>
);

function Modal({title,eyebrow,children,onClose}) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <motion.div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
      <motion.section className="modal" role="dialog" aria-modal="true" aria-label={title} initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} exit={{y:24,opacity:0}}>
        <header className="modal-header">
          <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={20}/></button>
        </header>
        <div className="modal-content">{children}</div>
      </motion.section>
    </motion.div>
  );
}

function Shell({children,bookmarks}) {
  const [menu,setMenu]=useState(false); const [search,setSearch]=useState(false); const [query,setQuery]=useState('');
  const navigate=useNavigate();
  const searchItems=useMemo(() => {
    const source=[
      ...timelineEvents.map(x=>({...x,kind:'Timeline'})),
      ...breakthroughs.map(x=>({...x,kind:'Breakthrough'})),
      ...researchers.map(x=>({...x,kind:'Researcher'})),
      ...technologies.map(x=>({...x,kind:'Technology'})),
      ...glossaryTerms.map(x=>({...x,kind:'Glossary'})),
      ...futureTopics.map(x=>({...x,kind:'Future'})),
    ];
    if(!query.trim()) return [];
    const q=query.toLowerCase();
    return source.filter(x=>`${x.title||x.name} ${x.description||x.definition||x.bio||x.description||''} ${x.category||x.field||''}`.toLowerCase().includes(q)).slice(0,24);
  },[query]);
  const openResult=x=>{
    setSearch(false); setQuery('');
    const route={Timeline:'/timeline',Breakthrough:'/breakthroughs',Researcher:'/researchers',Technology:'/technologies',Glossary:'/glossary',Future:'/future'}[x.kind];
    navigate(route);
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menu?'open':''}`}>
        <NavLink to="/" className="brand" onClick={()=>setMenu(false)}><span className="brand-mark"><Network size={18}/></span><span><strong>AI</strong> CHRONICLE</span></NavLink>
        <nav className="side-nav" aria-label="Main navigation">
          {nav.map(([label,to,detail])=>(
            <NavLink key={to} to={to} end={to==='/'} onClick={()=>setMenu(false)} className={({isActive})=>`nav-item ${isActive?'active':''}`}>
              <span className="nav-index">{String(nav.findIndex(n=>n[1]===to)+1).padStart(2,'0')}</span><span><strong>{label}</strong><small>{detail}</small></span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><span>Edition 1.0</span><span className="status-dot"/> <span>Live archive</span></div>
      </aside>
      {menu && <button className="menu-scrim" onClick={()=>setMenu(false)} aria-label="Close menu"/>}
      <main className="main">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={()=>setMenu(v=>!v)} aria-label="Toggle navigation">{menu?<X/>:<Menu/>}</button>
          <div className="topbar-title">AI CHRONICLE <span>/ DIGITAL MUSEUM</span></div>
          <button className="search-trigger" onClick={()=>setSearch(true)}><Search size={16}/><span>Search the archive</span><kbd>⌘ K</kbd></button>
        </header>
        <div className="page">{children}</div>
      </main>
      <AnimatePresence>{search && (
        <motion.div className="search-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>e.target===e.currentTarget&&setSearch(false)}>
          <motion.div className="search-panel" initial={{y:-20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-20,opacity:0}}>
            <div className="search-input-wrap"><Search/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events, people, concepts..."/><button onClick={()=>setSearch(false)}>ESC</button></div>
            <div className="search-results">
              {!query ? <div className="search-empty"><Sparkles/><p>Search across the entire archive</p></div> : searchItems.length ? searchItems.map((x,i)=>(
                <button key={`${x.kind}-${x.id}-${i}`} className="search-result" onClick={()=>openResult(x)}><span className="result-kind">{x.kind}</span><span><strong>{x.title||x.name}</strong><small>{x.category||x.field||x.difficulty||''}</small></span><ChevronRight size={16}/></button>
              )) : <div className="search-empty"><Search/><p>No entries match “{query}”</p></div>}
            </div>
          </motion.div>
        </motion.div>
      )}</AnimatePresence>
    </div>
  );
}

function PageFrame({eyebrow,title,subtitle,children,aside}) {
  return <motion.section className="page-frame" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.35}}>
    <header className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{subtitle&&<p className="subtitle">{subtitle}</p>}</div>{aside}</header>
    {children}
  </motion.section>;
}

function Home({bookmarks}) {
  const navigate=useNavigate(); const [fact,setFact]=useState(0);
  const featured=timelineEvents.filter(x=>['turing-test','dartmouth','perceptron','imagenet','transformer','chatgpt'].includes(x.id));
  return (
    <PageFrame eyebrow="Archive 1956–Present" title="The history of intelligence, reimagined." subtitle="Explore the ideas, people, machines, and breakthroughs that shaped artificial intelligence." aside={
      <button className="secondary-button" onClick={()=>navigate('/timeline')}>Browse collection <ArrowRight size={16}/></button>
    }>
      <div className="hero-grid">
        <div className="hero-orbit"><div className="orbit orbit-1"/><div className="orbit orbit-2"/><div className="node n1"/><div className="node n2"/><div className="node n3"/><div className="hero-core"><BrainCircuit size={38}/><span>INTELLIGENCE<br/>ARCHIVE</span></div></div>
        <div className="hero-actions">
          <button className="primary-button" onClick={()=>navigate('/timeline')}><Clock3 size={17}/>Explore the timeline</button>
          <button className="secondary-button" onClick={()=>navigate('/glossary')}><Library size={17}/>Discover concepts</button>
        </div>
      </div>
      <section className="stats-grid">
        {[['1956','Field formally established'],[timelineEvents.length,'Timeline milestones'],[researchers.length,'Featured researchers'],[technologies.length,'Technologies explored']].map(([v,l])=><div className="stat" key={l}><strong>{v}</strong><span>{l}</span></div>)}
      </section>
      <section className="section-block">
        <div className="section-heading"><div><p className="eyebrow">Selected records</p><h2>Featured milestones</h2></div><button className="text-button" onClick={()=>navigate('/timeline')}>View chronology <ArrowRight size={15}/></button></div>
        <div className="milestone-grid">{featured.slice(0,4).map(x=><button className="milestone-card" key={x.id} onClick={()=>navigate('/timeline')}><div className="card-top"><span>{x.year}</span><BookmarkButton bookmarks={bookmarks} type="timeline" id={x.id}/></div><p className="category">{x.category}</p><h3>{x.title}</h3><p>{x.description}</p><div className="importance"><span style={{width:x.importance==='Critical'?'100%':x.importance==='High'?'72%':'46%'}}/></div></button>)}</div>
      </section>
      <section className="two-column">
        <div className="section-block"><div className="section-heading"><div><p className="eyebrow">People</p><h2>Research pioneers</h2></div></div><div className="people-strip">{researchers.slice(0,4).map((p,i)=><button className="person-mini" key={p.id} onClick={()=>navigate('/researchers')}><span className={`avatar avatar-${i}`}>{p.name.split(' ').map(n=>n[0]).join('')}</span><strong>{p.name}</strong><small>{p.field}</small></button>)}</div></div>
        <div className="fact-panel"><div className="fact-label"><Sparkles size={16}/><span>Daily AI fact</span></div><blockquote>{aiFacts[fact]}</blockquote><button className="text-button" onClick={()=>setFact(v=>(v+1)%aiFacts.length)}><RotateCcw size={15}/>Another fact</button></div>
      </section>
    </PageFrame>
  );
}

function Timeline({bookmarks}) {
  const [era,setEra]=useState('All'); const [category,setCategory]=useState('All'); const [query,setQuery]=useState(''); const [selected,setSelected]=useState(timelineEvents[0]);
  const eras=['All',...new Set(timelineEvents.map(x=>x.era))]; const categories=['All',...new Set(timelineEvents.map(x=>x.category))];
  const filtered=timelineEvents.filter(x=>(era==='All'||x.era===era)&&(category==='All'||x.category===category)&&(`${x.title} ${x.description}`.toLowerCase().includes(query.toLowerCase())));
  const selectedIndex=filtered.findIndex(x=>x.id===selected?.id);
  const go=(delta)=>{ if(!filtered.length)return; const next=(Math.max(0,selectedIndex)+delta+filtered.length)%filtered.length; setSelected(filtered[next]); };
  return <PageFrame eyebrow="Chronology" title="Timeline of AI" subtitle="From formal computation to generative intelligence." aside={<span className="record-count">{filtered.length} records</span>}>
    <div className="filter-bar"><label className="search-field"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search events"/></label><select value={era} onChange={e=>setEra(e.target.value)}><option>All eras</option>{eras.slice(1).map(x=><option key={x}>{x}</option>)}</select><select value={category} onChange={e=>setCategory(e.target.value)}><option>All categories</option>{categories.slice(1).map(x=><option key={x}>{x}</option>)}</select><button className="text-button" onClick={()=>{setEra('All');setCategory('All');setQuery('')}}><RotateCcw size={14}/>Clear</button></div>
    <div className="timeline-layout"><div className="timeline-axis">{!filtered.length?<div className="empty-state"><Clock3/><h3>No events found</h3><p>Try changing your filters.</p></div>:filtered.map((x,i)=><button key={x.id} className={`timeline-entry ${selected?.id===x.id?'selected':''}`} onClick={()=>setSelected(x)}><span className="axis-year">{x.year}</span><span className="axis-dot"/><span className="timeline-card"><span className="category">{x.category}</span><strong>{x.title}</strong><small>{x.description}</small></span></button>)}</div>
      {selected&&<aside className="detail-panel"><div className="detail-head"><span className="category">{selected.category}</span><BookmarkButton bookmarks={bookmarks} type="timeline" id={selected.id}/></div><p className="detail-year">{selected.year}</p><h2>{selected.title}</h2><p>{selected.description}</p><p className="detail-context">{selected.importance==='Critical'?'This is a pivotal marker whose effects remained visible across later generations of systems and research.':selected.importance==='High'?'This entry represents a major transition in models, institutions, methods, or public understanding.':'This entry provides a revealing stage in the broader development of AI, even when its direct influence was narrower.'}</p><div className="era-label">{selected.era}</div><a className="source-link" href={wikipediaSources.history} target="_blank" rel="noreferrer">Read historical overview on Wikipedia <ArrowRight size={13}/></a><div className="detail-nav"><button onClick={()=>go(-1)}><ArrowLeft size={16}/>Previous</button><button onClick={()=>go(1)}>Next<ArrowRight size={16}/></button></div></aside>}
    </div>
  </PageFrame>;
}

function CardGrid({items,kind,titleKey='title',subtitleKey,bookmarks,onSelect,searchable=true,extraFilters=[]}) {
  const [query,setQuery]=useState(''); const [filter,setFilter]=useState('All');
  const qs=query.toLowerCase();
  const final=items.filter(x=>(filter==='All'||x.category===filter||x.field===filter||x.difficulty===filter||x.era===filter)&&`${x[titleKey]} ${x.subtitle||x.definition||x.bio||x.description||''} ${x.category||''}`.toLowerCase().includes(qs));
  return <><div className="filter-bar">{searchable&&<label className="search-field"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${kind.toLowerCase()}`}/></label>}{extraFilters.length>0&&<select value={filter} onChange={e=>setFilter(e.target.value)}><option>All {kind}</option>{extraFilters.map(x=><option key={x}>{x}</option>)}</select>}</div><div className="card-grid">{final.map((x,i)=> <button className="archive-card" key={x.id} onClick={()=>onSelect(x)}><div className="card-top"><span className="category">{x.category||x.field||x.difficulty||x.period}</span><BookmarkButton bookmarks={bookmarks} type={kind.toLowerCase()} id={x.id}/></div>{titleKey==='name'&&<span className={`avatar large avatar-${i%5}`}>{x.name.split(' ').map(n=>n[0]).join('')}</span>}<h3>{x[titleKey]}</h3>{x.year&&<strong className="card-year">{x.year}</strong>}<p>{x.subtitle||x.definition||x.bio||x.description||x.current||x.introduced}</p><div className="card-link">View record <ChevronRight size={15}/></div></button>)}</div></>;
}

function Breakthroughs({bookmarks}) {
  const [selected,setSelected]=useState(null);
  return <PageFrame eyebrow="Discoveries" title="Breakthroughs" subtitle="Key ideas that changed how machines learn, perceive, and generate." aside={<span className="record-count">{breakthroughs.length} breakthroughs</span>}><CardGrid items={breakthroughs} kind="Breakthrough" bookmarks={bookmarks} onSelect={setSelected} extraFilters={[...new Set(breakthroughs.map(x=>x.category))]}/><AnimatePresence>{selected&&<Modal title={selected.title} eyebrow={`${selected.year} · ${selected.category}`} onClose={()=>setSelected(null)}><div className="detail-grid"><div><p className="detail-label">Introduced</p><p>{selected.introduced}</p></div><div><p className="detail-label">Problem addressed</p><p>{selected.solved}</p></div><div><p className="detail-label">Why it mattered</p><p>{selected.mattered}</p></div><div><p className="detail-label">Limitations</p><p>{selected.limitations}</p></div><div className="span-two"><p className="detail-label">Historical influence</p><p>{selected.influence}</p><p>Its importance should be interpreted relative to the data, hardware, evaluation methods, and institutional context of its period. Many advances arrived through cumulative work rather than a single isolated invention.</p></div></div><p className="detail-source">Researchers / organization: {selected.researchers}</p><a className="source-link" href={wikipediaSources.history} target="_blank" rel="noreferrer">Read the AI history overview on Wikipedia <ArrowRight size={13}/></a></Modal>}</AnimatePresence></PageFrame>;
}

function Researchers({bookmarks}) {
  const [selected,setSelected]=useState(null); const [field,setField]=useState('All');
  const fields=['All',...new Set(researchers.map(x=>x.field))]; const [q,setQ]=useState('');
  const items=researchers.filter(x=>(field==='All'||x.field===field)&&`${x.name} ${x.bio} ${x.concepts.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  return <PageFrame eyebrow="People" title="AI Pioneers" subtitle="The researchers and engineers who shaped the field." aside={<span className="record-count">{researchers.length} profiles</span>}><div className="filter-bar"><label className="search-field"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search researchers"/></label><select value={field} onChange={e=>setField(e.target.value)}>{fields.map(x=><option key={x}>{x==='All'?'All fields':x}</option>)}</select></div><div className="card-grid">{items.map((p,i)=><button className="archive-card person-card" key={p.id} onClick={()=>setSelected(p)}><div className="card-top"><span className="category">{p.period}</span><BookmarkButton bookmarks={bookmarks} type="researcher" id={p.id}/></div><span className={`avatar large avatar-${i%5}`}>{p.name.split(' ').map(n=>n[0]).join('')}</span><h3>{p.name}</h3><p className="category">{p.field}</p><p>{p.bio}</p><div className="tag-row">{p.concepts.slice(0,3).map(c=><span key={c}>{c}</span>)}</div></button>)}</div><AnimatePresence>{selected&&<Modal title={selected.name} eyebrow={`${selected.period} · ${selected.field}`} onClose={()=>setSelected(null)}><div className="profile-modal"><div><p className="detail-label">Biography</p><p>{selected.bio}</p>{extendedProfiles[selected.id]?.overview&&<p>{extendedProfiles[selected.id].overview}</p>}</div><div><p className="detail-label">Major contributions</p><div className="tag-row">{selected.contributions.map(c=><span key={c}>{c}</span>)}</div></div><div className="span-two"><p className="detail-label">Historical context</p><p>{extendedProfiles[selected.id]?.historicalContext || 'This researcher worked across a changing scientific landscape in which ideas, laboratories, datasets, hardware, and institutions developed together. Details should be read as part of a collaborative history rather than an isolated invention.'}</p></div><div className="span-two"><p className="detail-label">Legacy and interpretation</p><p>{extendedProfiles[selected.id]?.legacy || 'The full significance of the work is best understood through follow-on systems, later theory, and the historical problems the researcher helped make tractable.'}</p></div><div><p className="detail-label">Associated concepts</p><div className="tag-row">{selected.concepts.map(c=><span key={c}>{c}</span>)}</div></div></div>{extendedProfiles[selected.id]?.source&&<a className="source-link" href={extendedProfiles[selected.id].source} target="_blank" rel="noreferrer">Read the Wikipedia profile <ArrowRight size={13}/></a>}</Modal>}</AnimatePresence></PageFrame>;
}

function Technologies({bookmarks}) {
  const [selected,setSelected]=useState(null); const [category,setCategory]=useState('All'); const [q,setQ]=useState('');
  const cats=['All',...new Set(technologies.map(x=>x.category))];
  const items=technologies.filter(x=>(category==='All'||x.category===category)&&`${x.title} ${x.definition}`.toLowerCase().includes(q.toLowerCase()));
  return <PageFrame eyebrow="How AI works" title="Technology Explorer" subtitle="A field guide to ideas and architectures behind intelligent systems." aside={<span className="record-count">{technologies.length} concepts</span>}><div className="filter-bar"><label className="search-field"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search technologies"/></label><select value={category} onChange={e=>setCategory(e.target.value)}>{cats.map(x=><option key={x}>{x==='All'?'All categories':x}</option>)}</select></div><div className="card-grid">{items.map((t,i)=><button className="archive-card" key={t.id} onClick={()=>setSelected(t)}><div className="card-top"><span className="category">{t.category}</span><BookmarkButton bookmarks={bookmarks} type="technology" id={t.id}/></div><span className="tech-icon"><Cpu size={20}/></span><h3>{t.title}</h3><p>{t.definition}</p><div className="difficulty"><span>{t.difficulty}</span><span className={`dots d-${i%3}`}>● ● ●</span></div></button>)}</div><AnimatePresence>{selected&&<Modal title={selected.title} eyebrow={`${selected.category} · ${selected.difficulty}`} onClose={()=>setSelected(null)}><div className="detail-grid"><div><p className="detail-label">Intuitive explanation</p><p>{selected.intuitive}</p></div><div><p className="detail-label">How it works</p><p>{selected.works}</p></div><div><p className="detail-label">Advantages</p><p>{selected.advantages}</p></div><div><p className="detail-label">Limitations</p><p>{selected.limitations}</p></div><div className="span-two"><p className="detail-label">Applications</p><div className="tag-row">{selected.applications.map(x=><span key={x}>{x}</span>)}</div></div><div className="span-two"><p className="detail-label">Related reading</p><p>This concept can be interpreted at several levels: mathematical formulation, software architecture, practical task, and historical development. Use the linked overview to continue from the concise model presented here.</p></div></div><a className="source-link" href={wikipediaSources[selected.category==='Modern AI'?'deepLearning':'machineLearning']} target="_blank" rel="noreferrer">Continue with a Wikipedia overview <ArrowRight size={13}/></a></Modal>}</AnimatePresence></PageFrame>;
}

function Glossary({bookmarks}) {
  const [q,setQ]=useState(''); const [cat,setCat]=useState('All'); const [selected,setSelected]=useState(null);
  const cats=['All',...new Set(glossaryTerms.map(x=>x.category))]; const items=glossaryTerms.filter(x=>(cat==='All'||x.category===cat)&&`${x.title} ${x.definition}`.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.title.localeCompare(b.title));
  return <PageFrame eyebrow="Reference" title="AI Glossary" subtitle="Technical language, organized for fast exploration." aside={<span className="record-count">{glossaryTerms.length} terms</span>}><div className="filter-bar"><label className="search-field"><Search size={16}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search terms"/></label><select value={cat} onChange={e=>setCat(e.target.value)}>{cats.map(x=><option key={x}>{x==='All'?'All categories':x}</option>)}</select></div><div className="glossary-list">{items.map(x=><button className="glossary-row" key={x.id} onClick={()=>setSelected(x)}><span className="glossary-letter">{x.title[0]}</span><span><strong>{x.title}</strong><small>{x.definition}</small></span><span className="difficulty-label">{x.difficulty}</span><ChevronRight size={16}/></button>)}</div><AnimatePresence>{selected&&<Modal title={selected.title} eyebrow={`${selected.category} · ${selected.difficulty}`} onClose={()=>setSelected(null)}><p>{selected.definition}</p><p>Use this term as part of a system-level explanation: it may describe a dataset, objective, architecture, training stage, generated artifact, or way of evaluating behavior. Definitions become clearer when paired with the other terms around them.</p><p className="detail-label">Related terms</p><div className="tag-row">{selected.related.map(x=><span key={x}>{x}</span>)}</div><a className="source-link" href={wikipediaSources.ai} target="_blank" rel="noreferrer">Read the broader AI overview on Wikipedia <ArrowRight size={13}/></a></Modal>}</AnimatePresence></PageFrame>;
}

function Future({bookmarks}) {
  const [selected,setSelected]=useState(null);
  return <PageFrame eyebrow="Forward view" title="The Future of AI" subtitle="Emerging directions, open challenges, and questions still under investigation." aside={<span className="record-count">15 directions</span>}><div className="future-grid">{futureTopics.map((x,i)=><button className="future-card" key={x.id} onClick={()=>setSelected(x)}><span className="future-number">{String(i+1).padStart(2,'0')}</span><div><p className="category">Emerging direction</p><h3>{x.title}</h3><p>{x.current}</p></div><ArrowRight size={18}/></button>)}</div><AnimatePresence>{selected&&<Modal title={selected.title} eyebrow="Future direction" onClose={()=>setSelected(null)}><div className="detail-grid"><div><p className="detail-label">Current state</p><p>{selected.current}</p></div><div><p className="detail-label">Key challenges</p><p>{selected.challenges}</p></div><div><p className="detail-label">Potential impact</p><p>{selected.impact}</p></div><div><p className="detail-label">Open question</p><p>{selected.question}</p></div></div><p className="detail-source">Forecasts are deliberately qualified: this section describes active research directions and plausible impacts, not settled outcomes.</p><a className="source-link" href={selected.title.includes('Safety')||selected.title.includes('Alignment')?wikipediaSources.alignment:wikipediaSources.ethics} target="_blank" rel="noreferrer">Explore AI ethics and safety on Wikipedia <ArrowRight size={13}/></a></Modal>}</AnimatePresence></PageFrame>;
}

function Quiz() {
  const [started,setStarted]=useState(false); const [questions,setQuestions]=useState([]); const [index,setIndex]=useState(0); const [score,setScore]=useState(0); const [answer,setAnswer]=useState(null); const [finished,setFinished]=useState(false);
  const [high,setHigh]=useState(()=>Number(localStorage.getItem('ai-chronicle-high-score')||0));
  const start=()=>{const shuffled=[...quizQuestions].sort(()=>Math.random()-.5).slice(0,10);setQuestions(shuffled);setIndex(0);setScore(0);setAnswer(null);setFinished(false);setStarted(true)};
  const choose=i=>{if(answer!==null)return;setAnswer(i);if(i===questions[index].answer)setScore(v=>v+1)};
  const next=()=>{if(index===questions.length-1){const final=answer===questions[index].answer?score:score;const nextHigh=Math.max(high,final);setHigh(nextHigh);localStorage.setItem('ai-chronicle-high-score',String(nextHigh));setFinished(true)}else{setIndex(v=>v+1);setAnswer(null)}};
  if(!started)return <PageFrame eyebrow="Knowledge test" title="AI Chronicle Quiz" subtitle="Ten randomized questions from across the archive." aside={<div className="high-score"><Trophy size={16}/><span>High score</span><strong>{high}/10</strong></div>}><div className="quiz-start"><div className="quiz-orb"><BrainCircuit size={44}/></div><p>Test your knowledge of AI history, people, models, and terminology.</p><button className="primary-button" onClick={start}>Begin quiz <ArrowRight size={17}/></button></div></PageFrame>;
  if(finished){const pct=Math.round(score/10*100);return <PageFrame eyebrow="Results" title="Session complete" aside={<button className="secondary-button" onClick={start}><RotateCcw size={16}/>Restart quiz</button>}><div className="quiz-result"><div className="result-ring" style={{'--score':`${pct*3.6}deg`}}><span>{score}<small>/10</small></span></div><h2>{pct>=80?'Exceptional recall':pct>=60?'Strong understanding':'Keep exploring'}</h2><p>{pct>=80?'You have an excellent command of the archive.':pct>=60?'You have a solid foundation across the key periods.':'Return to the timeline and glossary to build context.'}</p><button className="primary-button" onClick={start}>Try another set</button></div></PageFrame>}
  const q=questions[index];
  return <PageFrame eyebrow={`Question ${index+1} of ${questions.length}`} title={q.topic} aside={<div className="quiz-score">Score <strong>{score}</strong></div>}><div className="quiz-progress"><span style={{width:`${((index+(answer!==null?1:0))/questions.length)*100}%`}}/></div><section className="quiz-card"><p className="question-difficulty">{q.difficulty}</p><h2>{q.question}</h2><div className="answer-grid">{q.options.map((option,i)=><button key={option} className={`answer ${answer!==null?(i===q.answer?'correct':i===answer?'incorrect':''):''}`} onClick={()=>choose(i)} disabled={answer!==null}><span>{String.fromCharCode(65+i)}</span><strong>{option}</strong>{answer!==null&&i===q.answer&&<Check size={18}/>}</button>)}</div>{answer!==null&&<div className="answer-feedback"><div>{answer===q.answer?<Check size={18}/>:<Circle size={18}/>}<strong>{answer===q.answer?'Correct':'Review this one'}</strong></div><p>{q.explanation}</p><button className="primary-button" onClick={next}>{index===questions.length-1?'View results':'Next question'}<ArrowRight size={16}/></button></div>}</section></PageFrame>;
}

function Bookmarks({bookmarks}) {
  const collections=[
    ['timeline','Timeline events',timelineEvents],['breakthrough','Breakthroughs',breakthroughs],['researcher','Researchers',researchers],
    ['technology','Technologies',technologies],['glossary','Glossary terms',glossaryTerms],
  ];
  const saved=collections.map(([type,label,data])=>[type,label,bookmarks.items.filter(x=>x.type===type).map(x=>data.find(d=>d.id===x.id)).filter(Boolean)]).filter(([, ,data])=>data.length);
  return <PageFrame eyebrow="My collection" title="Bookmarks" subtitle="Saved entries from across AI Chronicle." aside={<span className="record-count">{bookmarks.items.length} saved</span>}><AnimatePresence>{saved.length?saved.map(([type,label,data])=><motion.section className="bookmark-section" key={type} initial={{opacity:0}} animate={{opacity:1}}><div className="section-heading"><h2>{label}</h2><span>{data.length}</span></div><div className="bookmark-list">{data.map(x=><div className="bookmark-row" key={x.id}><span><strong>{x.title||x.name}</strong><small>{x.category||x.field||x.difficulty||x.year||''}</small></span><BookmarkButton bookmarks={bookmarks} type={type} id={x.id}/></div>)}</div></motion.section>):<div className="empty-state"><Bookmark size={28}/><h3>Your collection is empty</h3><p>Use the bookmark control on any archive entry to save it here.</p></div>}</AnimatePresence></PageFrame>;
}

function About() {
  return <PageFrame eyebrow="About AI Chronicle" title="An educational archive for a consequential technology." subtitle="AI Chronicle makes the history and mechanics of artificial intelligence approachable, contextual, and explorable." aside={<span className="edition">Archive edition 1.1</span>}><div className="about-grid"><section><p className="eyebrow">Purpose</p><h2>What this archive covers</h2><p>AI Chronicle brings together historical milestones, foundational concepts, notable researchers, breakthrough systems, and emerging directions. It is designed as a visual reference rather than a single linear textbook.</p></section><section><p className="eyebrow">Organization</p><h2>How to explore</h2><p>Move chronologically through the timeline, search the complete archive, follow a concept into a detail record, or use the quiz to test your understanding across disciplines.</p></section><section><p className="eyebrow">Editorial note</p><h2>History has multiple contributors</h2><p>{editorialNotes.timeline}</p></section><section><p className="eyebrow">Sources</p><h2>Wikipedia as an entry point</h2><p>{editorialNotes.wikipedia}</p><a className="source-link" href={wikipediaSources.history} target="_blank" rel="noreferrer">History of AI <ArrowRight size={13}/></a><a className="source-link" href={wikipediaSources.ai} target="_blank" rel="noreferrer">Artificial intelligence <ArrowRight size={13}/></a></section><section><p className="eyebrow">Data</p><h2>Curated and local</h2><p>The application uses curated static datasets and stores only favorites, theme preferences, and quiz performance locally in your browser. It does not require accounts or external APIs.</p></section></div></PageFrame>;
}

export default function App() {
  const bookmarks=useBookmarks();
  useEffect(()=>{
    const onKey=e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();document.querySelector('.search-trigger')?.click()} };
    window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);
  },[]);
  return <BrowserRouter><Shell bookmarks={bookmarks}><Routes>
    <Route path="/" element={<Home bookmarks={bookmarks}/>}/>
    <Route path="/timeline" element={<Timeline bookmarks={bookmarks}/>}/>
    <Route path="/breakthroughs" element={<Breakthroughs bookmarks={bookmarks}/>}/>
    <Route path="/researchers" element={<Researchers bookmarks={bookmarks}/>}/>
    <Route path="/technologies" element={<Technologies bookmarks={bookmarks}/>}/>
    <Route path="/glossary" element={<Glossary bookmarks={bookmarks}/>}/>
    <Route path="/future" element={<Future bookmarks={bookmarks}/>}/>
    <Route path="/quiz" element={<Quiz/>}/>
    <Route path="/bookmarks" element={<Bookmarks bookmarks={bookmarks}/>}/>
    <Route path="/about" element={<About/>}/>
  </Routes></Shell></BrowserRouter>;
}
