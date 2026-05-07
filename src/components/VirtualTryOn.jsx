import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera as CameraIcon, RefreshCw, Sun, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const JEWELRY_DATA = [
  { id: 0, src: '/grt-proxy/catalog/product/cache/529b66f1f87de88553487754ab9e4dd4/4/d/4d375830_base_1.png', type: 'earrings', name: 'Peacock Gold' },
  { id: 1, src: '/grt-proxy/catalog/product/cache/529b66f1f87de88553487754ab9e4dd4/4/d/4d375830_hover_1.png', type: 'earrings', name: 'Peacock Drop' },
  { id: 2, src: 'https://media.grtjewels.com/catalog/product/cache/529b66f1f87de88553487754ab9e4dd4/p/p/pp_53xxp_base.jpg', type: 'necklace', name: 'Gold Chain 1' },
  { id: 3, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdj581-KGWXVcBd9_P2xaknRZxOgeMn3pMcsqQ2rNG6INEQF977ZTzshBr0T5ZCoHaFoP6mOYf_zllry_UHiFG5G3WNejyMLcrCtPPM8lUBjfW2NRR24hi3qWAKQmAP3o-GeC1uKcfi8HgS9wiyf-ENVGsgIpOYodT0K1-RxdaD119SyzJ1Ivd1FIjSnhg4D4DUdnvluXbTtLST6f1viFCZMRwaZIEqO4qZpKSXc5Z_40lVsAds5OByC_DcfBGqXp-jmp7P5uNWRa-', type: 'necklace', name: 'Diamond Set' },
  { id: 4, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCB7UCeGTPnbmuNVdGxV9HgCD-J5mrOinImMA_eXXE9nRO9N382m42Qf0RM_boX7ZCqZWjLjFkw5cjTzWIirynKxaf-E8tWdu08bEw3txlJKiZh6ttdgeoBbHsKcYjUWQRvRahJGyX0IqrzSbknM5dxCU7U5IpBHvM1f-nlrR7q7FBYdUEXyoHgr0niXq748HhufG730o_oLYR3SPFA_lO-baZZU6BRnr9c_ysmmV8gPSXUVq5v5s0jC0NAXJMjeo5ATUWtDIlYRyTv', type: 'necklace', name: 'Gold Set 2' },
  { id: 5, src: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtceun_26IgqOQb_Uf1bztpWb3ni54xmiQphdT2tGq56U4TNemuhjLfoz-a3hRtofyRMpcZA2W2QPY9SeUmnkgSVgATIQXhwdF1zs4MNe11hZVQxLz705PIYU3cjHJm4Nf-2TN88vQsbl86Vrgw29ISDsUDbRELJp1si7ueZ_NBTJSGDFCfT620W-WNI259mJ0EO1X1SL0RWWO5ywQ7du__4_Lf2UIn99wfO_Rp8pCWnOmJzazc2Gh6OopE_JFjThOMP2VVPs-G6Oo', type: 'necklace', name: 'Pearl Necklace' },
];

const VirtualTryOn = () => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(0);
  const [active, setActive] = useState(true);
  const [category, setCategory] = useState('earrings');
  const [brightness, setBrightness] = useState(1);
  const [error, setError] = useState(null);

  const smoothRef = useRef(null);
  const imgRef = useRef(null);
  const activeJewelRef = useRef(JEWELRY_DATA[0]);

  const processAsset = (img) => {
    const off = document.createElement('canvas');
    off.width = img.width; off.height = img.height;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const idata = ctx.getImageData(0, 0, off.width, off.height);
    const data = idata.data;
    const cornerR = (data[0] + data[4] + data[8]) / 3;
    const isDark = cornerR < 120;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i+1], b = data[i+2];
      if (isDark) {
        if (r < 60 && g < 60 && b < 60) data[i+3] = 0;
      } else {
        if (r > 210 && g > 210 && b > 210) data[i+3] = 0;
      }
    }
    ctx.putImageData(idata, 0, 0);
    return off;
  };

  useEffect(() => {
    const jewel = JEWELRY_DATA.find(j => j.id === selectedId);
    activeJewelRef.current = jewel;
    const img = new Image();
    if (!jewel.src.startsWith('/')) img.crossOrigin = 'anonymous';
    img.src = jewel.src;
    img.onload = () => { imgRef.current = processAsset(img); };
    img.onerror = () => setError("Failed to load jewelry image.");
  }, [selectedId]);

  useEffect(() => {
    let camera = null;
    const init = async () => {
      if (!window.FaceMesh || !window.Camera) {
        setTimeout(init, 500); return;
      }

      const faceMesh = new window.FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
      });

      faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      faceMesh.onResults((results) => {
        if (!canvasRef.current || !webcamRef.current || !imgRef.current) return;
        const video = webcamRef.current.video;
        if (video.readyState !== 4) return;

        const W = video.videoWidth;
        const H = video.videoHeight;
        canvasRef.current.width = W;
        canvasRef.current.height = H;
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, W, H);

        if (results.multiFaceLandmarks && results.multiFaceLandmarks[0] && active) {
          const raw = results.multiFaceLandmarks[0];
          if (!smoothRef.current) {
            smoothRef.current = raw;
          } else {
            smoothRef.current = smoothRef.current.map((p, i) => ({
              x: p.x + (raw[i].x - p.x) * 0.4,
              y: p.y + (raw[i].y - p.y) * 0.4,
              z: p.z + (raw[i].z - p.z) * 0.4,
            }));
          }
          const lm = smoothRef.current;
          if (activeJewelRef.current.type === 'earrings') {
            drawEarrings(ctx, lm, W, H);
          } else {
            drawNecklace(ctx, lm, W, H);
          }
        }
      });

      camera = new window.Camera(webcamRef.current.video, {
        onFrame: async () => { if (webcamRef.current) await faceMesh.send({ image: webcamRef.current.video }); },
        width: 1280, height: 720,
      });
      await camera.start();
      setLoading(false);
    };

    init();
    return () => camera && camera.stop();
  }, [active]);

  const drawEarrings = (ctx, lm, W, H) => {
    // PROPER LANDMARKS: 234 (Right) and 454 (Left) for outermost ear placement
    // Using 177 and 401 as requested, but adding an outward offset for "proper" look
    const rightEarlobe = lm[177];
    const leftEarlobe = lm[401];
    const facePixelWidth = Math.sqrt(
      Math.pow((leftEarlobe.x - rightEarlobe.x) * W, 2) + 
      Math.pow((leftEarlobe.y - rightEarlobe.y) * H, 2)
    );

    // Dynamic sizing
    const earW = facePixelWidth * 0.32;
    const img = imgRef.current;
    const isPair = img.width > img.height * 1.2;
    const rotation = Math.atan2(leftEarlobe.y - rightEarlobe.y, leftEarlobe.x - rightEarlobe.x);

    const render = (lobe, isLeft) => {
      ctx.save();
      
      // Calculate outward offset (5% of face width) to move earrings off the cheek
      const offsetX = (isLeft ? 1 : -1) * (facePixelWidth * 0.1);
      
      ctx.translate(lobe.x * W + offsetX, lobe.y * H);
      ctx.rotate(rotation);
      
      // Add subtle drop shadow for "proper" depth
      ctx.shadowColor = "rgba(0,0,0,0.4)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      
      ctx.filter = `brightness(${brightness}) contrast(1.15)`;

      const sx = isPair ? (isLeft ? 0 : img.width / 2) : 0;
      const sw = isPair ? img.width / 2 : img.width;
      const sh = img.height;
      const earH = (sh / sw) * earW;

      ctx.drawImage(img, sx, 0, sw, sh, -earW / 2, 0, earW, earH);
      ctx.restore();
    };

    render(leftEarlobe, true);
    render(rightEarlobe, false);
  };

  const drawNecklace = (ctx, lm, W, H) => {
    const chin = lm[152];
    const leftJaw = lm[172];
    const rightJaw = lm[397];
    const img = imgRef.current;
    const facePixelWidth = Math.sqrt(Math.pow((lm[454].x - lm[234].x) * W, 2));
    const neckW = facePixelWidth * 1.0;
    const neckH = (img.height / img.width) * neckW;
    const yOff = (lm[152].y - lm[10].y) * H * 0.22;
    const angle = Math.atan2(rightJaw.y - leftJaw.y, rightJaw.x - leftJaw.x);

    ctx.save();
    ctx.translate(chin.x * W, chin.y * H + yOff);
    ctx.rotate(angle);
    ctx.filter = `brightness(${brightness}) contrast(1.1)`;
    ctx.globalAlpha = 0.96;
    ctx.drawImage(img, -neckW / 2, 0, neckW, neckH);
    ctx.restore();
  };

  return (
    <div className="vto-container">
      <AnimatePresence>
        {loading && (
          <motion.div className="loading-overlay" exit={{ opacity: 0 }}>
            <div className="spinner"></div>
            <p className="loading-text">Initializing FaceMesh AR...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="camera-view">
        <Webcam
          ref={webcamRef}
          mirrored={true}
          videoConstraints={{ width: 1280, height: 720, facingMode: "user" }}
        />
        <canvas ref={canvasRef} className="overlay-canvas" style={{ transform: 'scaleX(-1)' }} />
        
        {!loading && (
          <div className="status-badge">
            <div className="status-dot"></div>
            <span>PREMIUM AR ACTIVE</span>
          </div>
        )}

        <div className="lighting-control">
          <Sun size={14} color="#d4af37" />
          <input 
            type="range" min="0.5" max="1.5" step="0.05" 
            value={brightness} onChange={(e) => setBrightness(parseFloat(e.target.value))} 
            className="bright-slider"
          />
        </div>
      </div>

      <div className="jewellery-selector-container">
        <div className="category-tabs">
          {['necklace', 'earrings'].map(cat => (
            <button key={cat} className={`tab ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
              {cat.charAt(0).toUpperCase() + cat.slice(1)}s
            </button>
          ))}
        </div>
        <div className="selector-grid">
          {JEWELRY_DATA.filter(j => j.type === category).map((item) => (
            <motion.div 
              key={item.id}
              className={`selector-item ${selectedId === item.id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="img-wrapper">
                <img src={item.src} alt={item.name} />
              </div>
              {selectedId === item.id && <div className="active-glow"></div>}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="controls-bar">
        <div className="control-group">
          <motion.button className={`control-item ${active ? 'active' : ''}`} onClick={() => setActive(!active)}>
            <CameraIcon size={20} />
            <span>AR {active ? 'On' : 'Off'}</span>
          </motion.button>
          <div className="divider"></div>
          <motion.button className="control-item" onClick={() => window.location.reload()}>
            <RefreshCw size={20} />
            <span>Reset</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default VirtualTryOn;
