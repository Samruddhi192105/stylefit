"use client";

import { useEffect, useRef, useState } from "react";
import {
  Heart,
  Undo2, Redo2, RotateCcw, Sparkles,
  Check,
  ArrowLeft, Search,
} from "lucide-react";
import { maisonProducts, productTileStyle } from "./maisonProductCatalog";
import "./vell.css";
import "./maison-shop.css";

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const H = (file, w, quality = 85) =>
  "https://images.higgs.ai/?default=1&output=webp&url=" +
  encodeURIComponent(CDN + file) +
  `&w=${w}&q=${quality}`;

const maisonAssets = {
  base: "hf_20261113_132636_5eabfff6-e1ee-4368-b3a9-6582c1f1397b.png",
  t2: "hf_20261113_132720_0affdcfe-f56e-4943-a986-c2e87f5c57ff.png",
  t3: "hf_20261113_132720_f30c45fe-a7d7-4392-97f3-de87f324f3b2.png",
  k2: "hf_20261113_132721_9d39ba54-b830-4e1e-9076-1f45f5be7621.png",
  k3: "hf_20261113_132720_0986c806-cb61-488a-acf7-daa9d1c32adc.png",
  s2: "hf_20261113_132720_8c9da93a-bc4f-4496-957c-56cf9ac47131.png",
  s3: "hf_20261113_132719_dd94cd18-2c72-4272-a4d9-829761077f19.png",
  g2: "hf_20261113_132721_feb73af1-d27a-4122-848a-727dae3be59f.png",
  g3: "hf_20261113_132729_883f3a83-2c13-418d-a959-79708075153f.png",
};
const maisonCategories = ["All","Tops","Bottoms","Shoes","Bags"];
const regionBounds = {t:[.07,.53],k:[.335,.57],s:[.53,1],g:[.45,.75]};

function loadImage(url) {
  return new Promise((resolve,reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load styling image: ${url}`));
    image.src = url;
  });
}

function makeRegionMask(base, variant, region) {
  const width = 500;
  const height = 753;
  const baseCanvas = document.createElement("canvas");
  const variantCanvas = document.createElement("canvas");
  const maskCanvas = document.createElement("canvas");
  const softMask = document.createElement("canvas");
  [baseCanvas,variantCanvas,maskCanvas,softMask].forEach(canvas => {
    canvas.width = width;
    canvas.height = height;
  });
  const baseContext = baseCanvas.getContext("2d",{willReadFrequently:true});
  const variantContext = variantCanvas.getContext("2d",{willReadFrequently:true});
  baseContext.drawImage(base,0,0,width,height);
  variantContext.drawImage(variant,0,0,width,height);
  const basePixels = baseContext.getImageData(0,0,width,height).data;
  const variantPixels = variantContext.getImageData(0,0,width,height).data;
  const maskContext = maskCanvas.getContext("2d");
  const imageData = maskContext.createImageData(width,height);
  const [start,end] = regionBounds[region];
  const yStart = Math.floor(start*height);
  const yEnd = Math.ceil(end*height);
  for(let y=yStart;y<yEnd;y+=1){
    for(let x=0;x<width;x+=1){
      const pixel=(y*width+x)*4;
      if(basePixels[pixel+3]===0&&variantPixels[pixel+3]===0)continue;
      const difference=Math.max(
        Math.abs(basePixels[pixel]-variantPixels[pixel]),
        Math.abs(basePixels[pixel+1]-variantPixels[pixel+1]),
        Math.abs(basePixels[pixel+2]-variantPixels[pixel+2])
      );
      if(difference>26){
        imageData.data[pixel]=255;
        imageData.data[pixel+1]=255;
        imageData.data[pixel+2]=255;
        imageData.data[pixel+3]=Math.min(255,(difference-26)*5);
      }
    }
  }
  maskContext.putImageData(imageData,0,0);
  const softContext=softMask.getContext("2d");
  softContext.filter="blur(2.5px)";
  softContext.drawImage(maskCanvas,0,0);
  const maskedVariant=document.createElement("canvas");
  maskedVariant.width=width;
  maskedVariant.height=height;
  const maskedContext=maskedVariant.getContext("2d");
  maskedContext.drawImage(variant,0,0,width,height);
  maskedContext.globalCompositeOperation="destination-in";
  maskedContext.drawImage(softMask,0,0);
  return {mask:softMask,variant:maskedVariant};
}

function drawMaisonLook(canvas, images, masks, look) {
  if(!canvas||!images.base)return;
  const context=canvas.getContext("2d");
  context.clearRect(0,0,canvas.width,canvas.height);
  context.drawImage(images.base,0,0,canvas.width,canvas.height);
  ["s","k","t","g"].forEach(category=>{
    const key=look[category];
    if(key===`${category}1`)return;
    const region=masks[key];
    if(!region)return;
    context.globalCompositeOperation="destination-out";
    context.drawImage(region.mask,0,0,canvas.width,canvas.height);
    context.globalCompositeOperation="source-over";
    context.drawImage(region.variant,0,0,canvas.width,canvas.height);
  });
  context.globalCompositeOperation="source-over";
}

const backgroundUrl = H("hf_20261112_034551_6394b127-5366-40a8-9c82-3c416f1161f1.png",2400);
export default function StyleFitStudio() {
  const [height,setHeight] = useState(168);
  const [build,setBuild] = useState(50);
  const [framing,setFraming] = useState("full");
  const [history,setHistory] = useState([{height:168,build:50,maisonLook:{t:"t1",k:"k1",s:"s1",g:"g1"},maisonMode:true}]);
  const [historyIndex,setHistoryIndex] = useState(0);
  const [toast,setToast] = useState("");
  const [scale,setScale] = useState(1);
  const [scanKey,setScanKey] = useState(0);
  const [maisonLook,setMaisonLook] = useState({t:"t1",k:"k1",s:"s1",g:"g1"});
  const [maisonPendingLook,setMaisonPendingLook] = useState(null);
  const [maisonMode,setMaisonMode] = useState(true);
  const [maisonImages,setMaisonImages] = useState(null);
  const [maisonMasks,setMaisonMasks] = useState({});
  const [maisonError,setMaisonError] = useState(false);
  const [shopCategory,setShopCategory] = useState("All");
  const [shopSearch,setShopSearch] = useState("");
  const [savedProducts,setSavedProducts] = useState(["k2"]);
  const rootRef = useRef(null);
  const scanRef = useRef(null);
  const maisonCanvasRef = useRef(null);
  const maisonNextCanvasRef = useRef(null);
  const maisonImagesRef = useRef({});
  const maisonMasksRef = useRef({});
  const maisonAssetPromisesRef = useRef({});

  const activeMaisonLook=maisonPendingLook||maisonLook;
  const visibleMaisonProducts=maisonProducts.filter(product=>{
    const matchesCategory=shopCategory==="All"||shopCategory==="Saved"
      ?shopCategory==="All"||savedProducts.includes(product.key)
      :product.category===shopCategory;
    const matchesSearch=`${product.name} ${product.store} ${product.category} ${product.tags.join(" ")}`
      .toLowerCase().includes(shopSearch.toLowerCase());
    return matchesCategory&&matchesSearch;
  });
  const maisonRecommendations=maisonProducts.filter(product=>!Object.values(activeMaisonLook).includes(product.key)).slice(0,3);

  useEffect(() => {
    const resize = () => {
      const width=rootRef.current?.clientWidth??window.innerWidth;
      const height=rootRef.current?.clientHeight??window.innerHeight;
      setScale(Math.min(width/1600,height/900));
    };
    resize(); window.addEventListener("resize",resize);
    const move = (e) => {
      const x=e.clientX/window.innerWidth-.5,y=e.clientY/window.innerHeight-.5;
      document.documentElement.style.setProperty("--bx",`${-x*22}px`);
      document.documentElement.style.setProperty("--by",`${-y*12}px`);
      document.documentElement.style.setProperty("--mx",`${x*10}px`);
    };
    window.addEventListener("pointermove",move);
    return () => {window.removeEventListener("resize",resize);window.removeEventListener("pointermove",move)};
  },[]);

  useEffect(() => {
    let active=true;
    loadImage(H(maisonAssets.base,1000,88))
      .then(image=>{
        if(!active)return;
        maisonImagesRef.current={base:image};
        setMaisonImages(maisonImagesRef.current);
      })
      .catch(error=>{
        console.error("Could not load Maison Edit styling assets.",error);
        if(active)setMaisonError(true);
      });
    return ()=>{active=false};
  },[]);

  useEffect(()=>{
    if(maisonMode&&maisonImages&&maisonMasks){
      drawMaisonLook(maisonCanvasRef.current,maisonImages,maisonMasks,maisonLook);
    }
  },[maisonMode,maisonImages,maisonMasks,maisonLook]);

  useEffect(()=>{
    if(maisonMode&&maisonImages&&maisonMasks&&maisonPendingLook){
      drawMaisonLook(maisonNextCanvasRef.current,maisonImages,maisonMasks,maisonPendingLook);
    }
  },[maisonMode,maisonImages,maisonMasks,maisonPendingLook]);

  useEffect(() => {
    const onKey = (e) => {
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo();}
    };
    window.addEventListener("keydown",onKey);
    return () => window.removeEventListener("keydown",onKey);
  });

  function notify(text){ setToast(text); window.clearTimeout(notify.timer); notify.timer=window.setTimeout(()=>setToast(""),1800); }
  function replayScan(){ setScanKey(k=>k+1); }

  function commit(next){
    const state={
      height:next.height??height,
      build:next.build??build,
      maisonLook:next.maisonLook??maisonLook,
      maisonMode:next.maisonMode??maisonMode,
    };
    const tail=history.slice(0,historyIndex+1);
    tail.push(state);
    setHistory(tail);setHistoryIndex(tail.length-1);
  }

  function undo(){
    if(historyIndex<=0)return;
    const i=historyIndex-1,s=history[i];
    setHistoryIndex(i);applyState(s);
  }
  function redo(){
    if(historyIndex>=history.length-1)return;
    const i=historyIndex+1,s=history[i];
    setHistoryIndex(i);applyState(s);
  }
  function applyState(s){
    setHeight(s.height);setBuild(s.build);
    setMaisonLook(s.maisonLook||{t:"t1",k:"k1",s:"s1",g:"g1"});
    setMaisonMode(true);
    setMaisonPendingLook(null);
  }

  function finishMaisonTransition(){
    if(!maisonPendingLook)return;
    setMaisonLook(maisonPendingLook);
    setMaisonPendingLook(null);
  }

  async function wearMaisonProduct(product){
    try {
      if(!maisonImagesRef.current.base){
        if(!maisonAssetPromisesRef.current.base){
          maisonAssetPromisesRef.current.base=loadImage(H(maisonAssets.base,1000,88));
        }
        maisonImagesRef.current.base=await maisonAssetPromisesRef.current.base;
        setMaisonImages({...maisonImagesRef.current});
      }
      if(product.key!==`${product.key[0]}1`&&!maisonImagesRef.current[product.key]){
        if(!maisonAssetPromisesRef.current[product.key]){
          maisonAssetPromisesRef.current[product.key]=(async()=>{
            const image=await loadImage(H(maisonAssets[product.key],1000,88));
            const mask=makeRegionMask(maisonImagesRef.current.base,image,product.key[0]);
            return {image,mask};
          })();
        }
        const {image,mask}=await maisonAssetPromisesRef.current[product.key];
        maisonImagesRef.current={...maisonImagesRef.current,[product.key]:image};
        maisonMasksRef.current={...maisonMasksRef.current,[product.key]:mask};
        setMaisonImages(maisonImagesRef.current);
        setMaisonMasks(maisonMasksRef.current);
      }
    } catch(error) {
      console.error(`Could not apply ${product.name}.`,error);
      setMaisonError(true);
      notify("Could not load this piece. Check your connection and try again.");
      return;
    }
    const next={...activeMaisonLook,[product.key[0]]:product.key};
    if(Object.keys(next).every(key=>next[key]===activeMaisonLook[key]))return;
    setMaisonPendingLook(next);
    setMaisonMode(true);
    replayScan();
    commit({maisonLook:next,maisonMode:true});
    notify(`Trying on · ${product.name}`);
  }

  function cycleMaisonCategory(category){
    const keys=maisonProducts.filter(product=>product.key[0]===category).map(product=>product.key);
    const currentKey=activeMaisonLook[category];
    const nextKey=keys[(keys.indexOf(currentKey)+1)%keys.length];
    const product=maisonProducts.find(item=>item.key===nextKey);
    if(product)wearMaisonProduct(product);
    setShopCategory(category==="t"?"Tops":category==="k"?"Bottoms":category==="s"?"Shoes":"Bags");
  }

  function toggleSavedProduct(key){
    setSavedProducts(items=>items.includes(key)?items.filter(item=>item!==key):[...items,key]);
  }

  const heightCss=1+(height-168)/168*.9;
  const buildCss=1+(build-50)/50*.07;
  const modelFilter="none";

  return (
    <div className="vell-root" ref={rootRef} style={{"--s":scale,"--studio-background":`url("${backgroundUrl}")`}}>
      <div className="vell-stage">
        <div id="scene">
          <div id="bg" style={{backgroundImage:`url("${backgroundUrl}")`}}/>
          <div id="vignette"/>
        </div>

        <div className="vell-icons">
          <button className="vell-icon" title="Saved pieces" onClick={()=>setShopCategory("Saved")}><Heart fill={savedProducts.length?"currentColor":"none"}/><span className={savedProducts.length?"vell-badge bump":"vell-badge"}>{savedProducts.length}</span></button>
        </div>

        <main id="modelWrap" className={`vell-${framing}`}>
          <div id="shadow"/>
          <div id="modelInner" style={{"--height":heightCss,"--build":buildCss}}>
            <div id="breath">
              <div id="figs">
                <canvas ref={maisonCanvasRef} className="vell-fig" width="1000" height="1506" aria-label="Current Maison Edit outfit" style={{"--real":modelFilter}}/>
                {maisonPendingLook&&<canvas key={JSON.stringify(maisonPendingLook)} ref={maisonNextCanvasRef} className="vell-fig vell-composite-in" width="1000" height="1506" aria-label="Outfit change preview" onAnimationEnd={finishMaisonTransition} style={{"--real":modelFilter}}/>}
              </div>
              <div key={scanKey} id="scan" className={maisonPendingLook?"go maison-scan":"go"}/>
              {framing==="full"&&<div id="hotspots">{Object.entries({t:"Tops",k:"Bottoms",s:"Shoes",g:"Bags"}).map(([key,label])=>{const product=maisonProducts.find(item=>item.key===activeMaisonLook[key]);return product?<button key={key} className={`vell-hotspot vell-${key==="t"?"tops":key==="k"?"bottoms":key==="s"?"shoes":"acc"}`} onClick={()=>setShopCategory(label)}><i/><span>{product.name} · {product.store}</span></button>:null})}</div>}
            </div>
          </div>
        </main>

        <section id="panel" className="vell-glass">
          <div className="vell-view vell-shop-view">
            <header><h3>VIEW PIECES</h3><span>{visibleMaisonProducts.length} items</span></header>
            <div className="vell-shop-search"><Search/><input aria-label="Search products" placeholder="Search products, stores or styles" value={shopSearch} onChange={event=>setShopSearch(event.target.value)}/></div>
            <div className="vell-shop-categories">{[...maisonCategories,"Saved"].map(name=><button key={name} className={shopCategory===name?"active":""} onClick={()=>setShopCategory(name)}>{name}</button>)}</div>
            <div className="vell-shop-heading vell-products-heading"><h4>{shopCategory==="Saved"?"Saved pieces":"Popular in your style"}</h4><span>{visibleMaisonProducts.length}</span></div>
            {maisonError&&<p className="vell-shop-error" role="alert">Some model images could not be loaded. Check your connection and refresh.</p>}
            <div className="vell-product-grid">{visibleMaisonProducts.map(product=><article className={`vell-product ${Object.values(activeMaisonLook).includes(product.key)?"worn":""}`} key={product.key}>
              <button className="vell-product-pick" onClick={()=>wearMaisonProduct(product)} aria-label={`Try on ${product.name}`}>
                <span className="vell-product-image" style={productTileStyle(product)}/>
                {Object.values(activeMaisonLook).includes(product.key)&&<span className="vell-wearing">WEARING</span>}
                <span className="vell-try-on">Try on</span>
              </button>
              <button className={`vell-product-heart ${savedProducts.includes(product.key)?"saved":""}`} aria-label={`${savedProducts.includes(product.key)?"Unsave":"Save"} ${product.name}`} onClick={()=>toggleSavedProduct(product.key)}><Heart fill={savedProducts.includes(product.key)?"currentColor":"none"}/></button>
              <div className="vell-product-info"><small>{product.store}</small><span>{product.name}</span></div>
            </article>)}</div>
            {!visibleMaisonProducts.length&&<p className="vell-shop-empty">No pieces match these filters.</p>}
            <div className="vell-shop-heading"><h4>Recommended for you</h4><Sparkles/></div>
            <div className="vell-recommendations">{maisonRecommendations.map(product=><button key={product.key} onClick={()=>wearMaisonProduct(product)}><span className="vell-recommendation-image" style={productTileStyle(product)}/><small>{product.store}</small><b>{product.name}</b></button>)}</div>
          </div>
        </section>

        <div id="ctrl" className="vell-glass">
          <button disabled={historyIndex<=0} onClick={undo}><Undo2/>Undo</button>
          <button disabled={historyIndex>=history.length-1} onClick={redo}><Redo2/>Redo</button>
          <button className="vell-pose" onClick={()=>setFraming(v=>v==="full"?"mid":v==="mid"?"portrait":"full")}><RotateCcw/><span>{framing==="full"?"Full":framing==="mid"?"Mid":"Portrait"}</span></button>
          <button onClick={()=>{const initialLook={t:"t1",k:"k1",s:"s1",g:"g1"};setMaisonLook(initialLook);setMaisonPendingLook(null);setMaisonMode(true);setHeight(168);setBuild(50);setFraming("full");commit({height:168,build:50,maisonLook:initialLook,maisonMode:true});notify("Reset to default")}}><ArrowLeft/>Reset</button>
        </div>
        {toast&&<div className="vell-toast"><Check/> {toast}</div>}
      </div>
    </div>
  );
}
