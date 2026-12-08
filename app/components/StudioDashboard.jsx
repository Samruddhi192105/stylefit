"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Shirt, Sparkles, Camera, Upload, UserRound,
  ChevronDown, ChevronRight, Check, Plus, Ruler, Clock3, WandSparkles, Menu,
  X, Image as ImageIcon, ArrowRight, RefreshCw, Info, Scissors,
  CircleHelp, ScanFace, Trash2, LogOut
} from 'lucide-react';
import MaisonEditStudio from './MaisonEditStudio';
import TailoringPatternBuilder from './TailoringPatternBuilder';
import MyWardrobePage from './MyWardrobePage';
import { SizeGuidance } from './MeasurementsProfilePage';
import "./studio-polish.css";

const previewGarment = {name:'Garment preview',color:'#d6c7ad',type:'shirt'};
function GarmentArt({item, large=false}) {
  const common = {width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center'};
  return <div className={`garment-art ${large?'large':''}`} style={{...common,'--garment':item.color}}>
    <svg viewBox="0 0 180 190" role="img" aria-label={item.name}>
      <ellipse cx="90" cy="170" rx="52" ry="7" fill="#000" opacity=".07"/>
      {item.type==='dress' ? <path d="M69 22 L82 17 L98 17 L111 22 L125 49 L112 62 L121 151 Q90 166 59 151 L68 62 L55 49Z" fill={item.color} stroke="#000" strokeOpacity=".09" strokeWidth="1.5"/> :
      item.type==='blazer' ? <><path d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 66 L109 56 L116 149 L64 149 L71 56 L62 66 L51 42Z" fill={item.color}/><path d="M82 18 L90 38 L98 18 L105 54 L90 70 L75 54Z" fill="#e5e0d7"/><path d="M90 38 L90 145" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5"/><circle cx="96" cy="83" r="2" fill="#d9d4ca"/><circle cx="96" cy="98" r="2" fill="#d9d4ca"/></> :
      item.type==='jacket' ? <><path d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 66 L109 56 L116 149 L64 149 L71 56 L62 66 L51 42Z" fill={item.color}/><path d="M90 31 L90 149 M73 49 L73 140 M107 49 L107 140" stroke="#e4edf4" strokeOpacity=".55" strokeWidth="2"/><circle cx="96" cy="78" r="2" fill="#e4edf4"/></> :
      <><path d="M69 22 L82 17 L98 17 L111 22 L129 42 L118 65 L107 53 L112 146 L68 146 L73 53 L62 65 L51 42Z" fill={item.color}/><path d="M82 18 Q90 34 98 18" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2"/>{item.type==='shirt'&&<><path d="M82 18 L90 34 L98 18 L96 55 L90 61 L84 55Z" fill="#f7f3eb" opacity=".8"/><path d="M90 35 L90 137" stroke="#000" strokeOpacity=".12"/><circle cx="93" cy="72" r="1.7" fill="#f7f3eb"/><circle cx="93" cy="86" r="1.7" fill="#f7f3eb"/><circle cx="93" cy="100" r="1.7" fill="#f7f3eb"/></>}</>}
    </svg>
  </div>
}
function StyleFitMark() {
  return <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M15.5 4.5c1.2 7 2 7.8 9 9-7 1.2-7.8 2-9 9-1.2-7-2-7.8-9-9 7-1.2 7.8-2 9-9Z"/>
    <path d="m25 4.5 1.1 2.9L29 8.5l-2.9 1.1L25 12.5l-1.1-2.9L21 8.5l2.9-1.1L25 4.5Z"/>
  </svg>;
}
function App({ initialTab = 'tryon', userName = 'StyleFit Studio' }){
  const [activeTab,setActiveTab] = useState(initialTab);
  const [personImage,setPersonImage] = useState('');
  const [garmentImage,setGarmentImage] = useState('');
  const [garmentPrompt,setGarmentPrompt] = useState('');
  const [mode,setMode] = useState('upload');
  const [measureMode,setMeasureMode] = useState('manual');
  const [measurements,setMeasurements] = useState({height:'168',bust:'88',waist:'72',hip:'94',shoulder:'39'});
  const [sizes,setSizes] = useState({tops:'M',bottoms:'M',dresses:'M',shoes:'UK 6'});
  const [fitPreference,setFitPreference] = useState('Regular');
  const setSize=(key,value)=>setSizes(prev=>({...prev,[key]:value}));
  const [generated,setGenerated] = useState(false);
  const [loading,setLoading] = useState(false);
  const [notice,setNotice] = useState('');
  const [showMeasurements,setShowMeasurements] = useState(false);
  const [cameraOpen,setCameraOpen] = useState(false);
  const fileRef = useRef(null), garmentRef = useRef(null), videoRef = useRef(null), streamRef = useRef(null);
  useEffect(()=>()=>{ if(streamRef.current) streamRef.current.getTracks().forEach(t=>t.stop()); },[]);
  useEffect(()=>{
    let active=true;
    async function loadMeasurements(){
      try {
        const response=await fetch('/api/profile/measurements',{cache:'no-store'});
        const result=await response.json();
        if(!response.ok)throw new Error(result.error||'Unable to load your saved measurements.');
        if(active&&result.profile){
          setMeasurements(result.profile.measurements);
          setSizes(result.profile.sizes);
          setFitPreference(result.profile.fitPreference);
        }
      } catch(error){
        if(active)setNotice(error.message||'Unable to load your saved measurements.');
      }
    }
    loadMeasurements();
    return ()=>{active=false;};
  },[]);
  function imageFromFile(file, setter){ if(!file)return; if(!file.type.startsWith('image/')){setNotice('Please choose an image file.');return;} setter(URL.createObjectURL(file)); setGenerated(false); setNotice('Image ready to use.'); }
  async function startCamera(){
    try { const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false}); streamRef.current=stream; setCameraOpen(true); setTimeout(()=>{if(videoRef.current)videoRef.current.srcObject=stream;},80); }
    catch(e){setNotice('Camera access was blocked or is unavailable. Use Upload Photo instead.');}
  }
  function capture(){
    const video=videoRef.current;if(!video)return;
    const canvas=document.createElement('canvas');canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;
    canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);setPersonImage(canvas.toDataURL('image/jpeg',.9));setGenerated(false);stopCamera();setNotice('Photo captured successfully.');
  }
  function stopCamera(){if(streamRef.current)streamRef.current.getTracks().forEach(t=>t.stop());streamRef.current=null;setCameraOpen(false);}
  function generate(){if(!personImage){setNotice('Upload or capture a person photo first.');return;}if(!garmentImage&&!garmentPrompt.trim()){setNotice('Upload a garment image or describe the garment first.');return;}setLoading(true);setNotice('');setTimeout(()=>{setLoading(false);setGenerated(true);setNotice('Your try-on preview is ready. Update your garment or description to create another.');},1200);}
  const setMeasure=(key,val)=>setMeasurements(m=>({...m,[key]:val}));
  async function saveMeasurements(){
    try {
      const response=await fetch('/api/profile/measurements',{
        method:'PUT',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({measurements,sizes,fitPreference})
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'Unable to save your measurements.');
      setMeasurements(result.profile.measurements);
      setSizes(result.profile.sizes);
      setFitPreference(result.profile.fitPreference);
      setNotice('Your measurements have been saved.');
    } catch(error){
      setNotice(error.message||'Unable to save your measurements.');
    }
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><StyleFitMark /></div><div><strong>stylefit</strong><span>AI WARDROBE STUDIO</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>
        <button className={activeTab==='tryon'?'nav-item active':'nav-item'} onClick={()=>setActiveTab('tryon')}><WandSparkles size={18}/> Virtual try-on <span className="nav-pill">AI</span></button>
        <button className={activeTab==='style'?'nav-item active':'nav-item'} onClick={()=>setActiveTab('style')}><Sparkles size={18}/> Style studio</button>
        <button className={activeTab==='wardrobe'?'nav-item active':'nav-item'} onClick={()=>setActiveTab('wardrobe')}><Shirt size={18}/> My Wardrobe</button>
        <button className={activeTab==='tailoring'?'nav-item active':'nav-item'} onClick={()=>setActiveTab('tailoring')}><Scissors size={18}/> Tailoring</button>
        <button className={activeTab==='profile'?'nav-item active':'nav-item'} onClick={()=>setActiveTab('profile')}><UserRound size={18}/> My measurements</button>
      </nav>
      <div className="sidebar-bottom"><div className="user-profile"><div className="avatar" title={userName}>{userName.charAt(0).toUpperCase()}</div><div><strong>StyleFit Studio</strong><span>Your personal wardrobe</span></div><ChevronDown size={16}/></div></div>
    </aside>
    <main className="main-area">
      {activeTab==='style'&&<MaisonEditStudio />}
      <header className="topbar"><div className="mobile-brand"><div className="brand-mark" aria-hidden="true"><StyleFitMark /></div><strong>stylefit</strong></div><div className="breadcrumbs"><Link href="/" style={{color:'inherit',textDecoration:'none'}}>Studio</Link> <ChevronRight size={14}/> <span>{({tryon:'Virtual try-on',style:'Style studio',wardrobe:'My Wardrobe',tailoring:'Tailoring',profile:'My measurements'})[activeTab]}</span></div><div className="top-actions"><button className="icon-button" title="Help" onClick={()=>setNotice('Choose a photo and a garment to start styling.')}><CircleHelp size={18}/></button><form action="/api/auth/logout" method="post"><button className="icon-button" type="submit" title="Log out" aria-label="Log out"><LogOut size={18}/></button></form><div className="avatar small" title={userName}>{userName.charAt(0).toUpperCase()}</div></div></header>
      {notice&&<div className="notice"><Info size={16}/><span>{notice}</span><button onClick={()=>setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
      {activeTab==='wardrobe'&&<MyWardrobePage />}
      {activeTab==='tryon'&&<div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><Sparkles size={14}/> YOUR PERSONAL FITTING ROOM</div><h1>See it on <em>you.</em></h1><p>Try a new look before you commit. Upload your photo, choose a piece, and let your style take shape.</p></div><div className="heading-chip"><span className="live-dot"/> AI STUDIO <span className="chip-divider"/> v1.0</div></div>
        <div className="studio-grid">
          <section className="panel person-panel">
            <div className="panel-heading"><div className="step-number">01</div><div><h2>Your photo</h2><p>Use a clear, front-facing photo for best results.</p></div><button className="more-button" onClick={()=>setNotice('Photo tip: use good lighting, keep your full upper body visible, and avoid oversized clothing.')}>Photo tips <Info size={14}/></button></div>
            <div className="photo-tabs"><button className={mode==='upload'?'selected':''} onClick={()=>setMode('upload')}><Upload size={15}/> Upload photo</button><button className={mode==='camera'?'selected':''} onClick={()=>{setMode('camera');startCamera();}}><Camera size={15}/> Capture live</button></div>
            <div className={`person-dropzone ${personImage?'has-image':''}`}>
              {cameraOpen?<div className="camera-view"><video ref={videoRef} autoPlay playsInline muted/><div className="camera-controls"><button className="btn-primary" onClick={capture}><Camera size={16}/> Capture photo</button><button className="btn-secondary" onClick={stopCamera}>Cancel</button></div></div>:personImage?<><img src={personImage} alt="Your uploaded person preview" className="person-preview"/><div className="image-overlay"><span><Check size={14}/> Photo ready</span><button onClick={()=>fileRef.current?.click()}><RefreshCw size={14}/> Change photo</button></div></>:<div className="upload-prompt"><div className="upload-icon"><ImageIcon size={25}/></div><h3>Start with a photo of you</h3><p>Drag a file here, or browse from your device</p><button className="btn-primary" onClick={()=>fileRef.current?.click()}><Upload size={16}/> Choose photo</button><span className="file-hint">JPG, PNG or WEBP · Up to 10 MB</span><div className="privacy-note"><span className="lock-dot"/> Your photo is used only for this fitting session</div></div>}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={e=>imageFromFile(e.target.files?.[0],setPersonImage)}/>
            </div>
            <div className="photo-footer"><span><ScanFace size={15}/> Full-body or waist-up photos work best</span>{personImage&&<button onClick={()=>{setPersonImage('');setGenerated(false);}}>Clear photo</button>}</div>
            <div className="measurement-inline"><button className="measurement-toggle" onClick={()=>setShowMeasurements(v=>!v)}><div className="toggle-icon"><Ruler size={17}/></div><div><strong>Fit preferences & measurements</strong><span>Help us personalize your size suggestions</span></div><ChevronDown className={showMeasurements?'rotate':''} size={17}/></button>
              {showMeasurements&&<div className="measurement-content"><div className="segmented"><button className={measureMode==='manual'?'active':''} onClick={()=>setMeasureMode('manual')}>Enter manually</button><button className={measureMode==='estimate'?'active':''} onClick={()=>setMeasureMode('estimate')}>AI-assisted estimate</button></div>{measureMode==='estimate'&&<div className="estimate-note"><Info size={15}/> Enter your height and measurements to build a more complete fit profile.</div>}<div className="size-input-block"><h3>Usual clothing sizes</h3><p>Select your current sizes to help personalize fit suggestions.</p><div className="size-input-grid">{[['tops','Tops / shirts',['XS','S','M','L','XL','XXL']],['bottoms','Trousers / jeans',['XS','S','M','L','XL','XXL']],['dresses','Dresses',['XS','S','M','L','XL','XXL']],['shoes','Shoes (UK)',['UK 3','UK 4','UK 5','UK 6','UK 7','UK 8','UK 9','UK 10']]].map(([k,label,opts])=><label key={k}>{label}<select value={sizes[k]} onChange={e=>setSize(k,e.target.value)}>{opts.map(opt=><option key={opt}>{opt}</option>)}</select></label>)}</div><label className="fit-select">Preferred fit<select value={fitPreference} onChange={e=>setFitPreference(e.target.value)}><option>Slim</option><option>Regular</option><option>Relaxed</option><option>Oversized</option></select></label></div><div className="measurement-fields">{[['height','Height','cm'],['bust','Bust / chest','cm'],['waist','Waist','cm'],['hip','Hip','cm'],['shoulder','Shoulder width','cm']].map(([k,l,u])=><label key={k}>{l}<div className="input-unit"><input type="number" min="0" value={measurements[k]} onChange={e=>setMeasure(k,e.target.value)}/><span>{u}</span></div></label>)}</div><div className="measurement-foot"><span><Info size={13}/> Measurements are optional.</span><button onClick={saveMeasurements}>Save measurements</button></div></div>}
            </div>
          </section>
          <section className="panel garment-panel">
            <div className="panel-heading"><div className="step-number">02</div><div><h2>Add a garment</h2><p>Upload a garment image or describe one for your try-on.</p></div><button className="upload-garment" onClick={()=>garmentRef.current?.click()}><Plus size={15}/> Upload garment</button><input ref={garmentRef} type="file" accept="image/*" hidden onChange={e=>imageFromFile(e.target.files?.[0],setGarmentImage)}/></div>
            {garmentImage&&<div className="custom-garment"><img src={garmentImage} alt="Custom garment"/><div><strong>Custom garment</strong><span>Ready for try-on</span></div><button onClick={()=>{setGarmentImage('');setGenerated(false);}} aria-label="Remove garment"><Trash2 size={16}/></button></div>}
            <div className="garment-prompt-block"><label htmlFor="garment-prompt">Describe your garment <span>OPTIONAL</span></label><textarea id="garment-prompt" value={garmentPrompt} onChange={e=>{setGarmentPrompt(e.target.value);setGenerated(false);}} rows={4} maxLength={600} placeholder="E.g., a navy-blue formal shirt with a slim fit, full sleeves, a Mandarin collar, and subtle white embroidery."/><div className="prompt-help"><span>Describe style, colour, pattern, fabric, fit, or changes to the uploaded garment.</span><span>{garmentPrompt.length}/600</span></div><p className="prompt-combination-note">Use a prompt alone, an image alone, or combine both.</p></div>
            <button className="generate-button" onClick={generate} disabled={loading}>{loading?<><span className="spinner"/> Preparing preview...</>:<><Sparkles size={18}/> Generate virtual try-on <ArrowRight size={17}/></>}</button><div className="generation-foot"><span><Clock3 size={13}/> Create a look tailored to your style</span><span><span className="green-dot"/> Ready to style</span></div>
          </section>
        </div>
        <section className="result-section"><div className="result-heading"><div><div className="eyebrow">THE MAGIC MOMENT</div><h2>Your fitting room</h2></div><span className="result-label">{generated?'LOOK READY':'WAITING FOR YOUR PHOTO'}</span></div><div className={`result-stage ${generated?'result-ready':''}`}>{generated?<div className="result-content"><div className="result-person">{personImage?<img src={personImage} alt="Person preview"/>:<div className="result-placeholder"><UserRound size={56}/></div>}<div className="demo-watermark">YOUR PHOTO</div></div><div className="result-arrow"><Sparkles size={21}/><span>STYLE<br/>SHIFT</span><ArrowRight size={20}/></div><div className="result-person styled-result">{personImage?<img src={personImage} alt="Preview with selected style"/>:<div className="result-placeholder"><UserRound size={56}/></div>}<div className="mock-garment">{garmentImage?<img src={garmentImage} alt="Uploaded garment preview" style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<GarmentArt item={previewGarment} large/>}</div><div className="demo-watermark">STYLE PREVIEW</div></div><div className="result-caption"><strong>Your look</strong><p>See how your garment could complement your personal style.</p><button className="btn-secondary" onClick={()=>setGenerated(false)}>Create another look <ArrowRight size={15}/></button></div></div>:<div className="empty-result"><div className="result-orbit"><div className="orbit-icon"><WandSparkles size={25}/></div><div className="orbit-dot one"/><div className="orbit-dot two"/><div className="orbit-dot three"/></div><h3>Your new look starts here</h3><p>Upload a photo, then add a garment image or description to see your try-on preview.</p><div className="result-steps"><span><Upload size={14}/> Add your photo</span><ChevronRight size={14}/><span><Shirt size={14}/> Add a garment</span><ChevronRight size={14}/><span><Sparkles size={14}/> Generate</span></div></div>}</div></section>
        <footer className="page-footer"><span>✦ Designed for a more confident way to shop.</span><span>StyleFit AI · Your personal style studio</span></footer>
      </div>}
      {activeTab==='tailoring'&&<TailoringPatternBuilder measurements={measurements}/>}
      {activeTab === 'profile' && (
        <div className="page-content secondary-page">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><Ruler size={14} /> YOUR FIT PROFILE</div>
              <h1>Fit that feels <em>like you.</em></h1>
              <p>Add your measurements and clothing sizes to keep your fit preferences in one place.</p>
            </div>
          </div>
          <div className="profile-layout">
            <section className="panel profile-panel">
              <div className="panel-heading">
                <div className="toggle-icon"><Ruler size={18} /></div>
                <div>
                  <h2>Body measurements</h2>
                  <p>Use centimetres. Measure over light clothing for consistency.</p>
                </div>
              </div>
              <div className="profile-size-fields">
                <h3>Usual clothing sizes</h3>
                <p>Choose your current size in each category. Brand sizing can vary.</p>
                <div className="size-input-grid">
                  {[
                    ['tops', 'Tops / shirts', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                    ['bottoms', 'Trousers / jeans', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                    ['dresses', 'Dresses', ['XS', 'S', 'M', 'L', 'XL', 'XXL']],
                    ['shoes', 'Shoes (UK)', ['UK 3', 'UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10']],
                  ].map(([key, label, options]) => (
                    <label key={key}>
                      {label}
                      <select value={sizes[key]} onChange={(event) => setSize(key, event.target.value)}>
                        {options.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    </label>
                  ))}
                </div>
                <label className="fit-select">
                  Preferred fit
                  <select value={fitPreference} onChange={(event) => setFitPreference(event.target.value)}>
                    <option>Slim</option>
                    <option>Regular</option>
                    <option>Relaxed</option>
                    <option>Oversized</option>
                  </select>
                </label>
              </div>
              <div className="profile-fields">
                {[
                  ['height', 'Height', 'cm'],
                  ['bust', 'Bust / chest', 'cm'],
                  ['waist', 'Waist', 'cm'],
                  ['hip', 'Hip', 'cm'],
                  ['shoulder', 'Shoulder width', 'cm'],
                ].map(([key, label, unit]) => (
                  <label key={key}>
                    {label}
                    <div className="input-unit">
                      <input
                        type="number"
                        value={measurements[key]}
                        onChange={(event) => setMeasure(key, event.target.value)}
                      />
                      <span>{unit}</span>
                    </div>
                  </label>
                ))}
              </div>
              <div className="profile-actions">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setMeasurements({ height: '', bust: '', waist: '', hip: '', shoulder: '' });
                    setSizes({ tops: 'M', bottoms: 'M', dresses: 'M', shoes: 'UK 6' });
                    setFitPreference('Regular');
                  }}
                >
                  Clear all
                </button>
                <button className="btn-primary" onClick={saveMeasurements}>
                  Save profile <Check size={15} />
                </button>
              </div>
            </section>
            <SizeGuidance measurements={measurements} sizes={sizes} />
          </div>
        </div>
      )}
    </main>
    <div className="toast-space" aria-live="polite"/>
  </div>
}
export default App;