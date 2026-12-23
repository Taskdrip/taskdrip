const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/jspdf.es.min-DQvu2Sgv.js","assets/browser-B7gRLj2k.js","assets/index-CZN_fUXC.js","assets/index-BYlLWQHz.css"])))=>i.map(i=>d[i]);
import{G as e,K as t,Mt as n,cn as r,dn as i,ft as a,hn as o,ln as s,nn as c,on as l,rn as u,t as d,xt as f,yn as p}from"./index-CZN_fUXC.js";import{t as m}from"./navigation-fixed-BpwhyGBL.js";import{t as h}from"./arrow-left-CUxoAVpL.js";import{t as g}from"./trophy-CGwmjBgf.js";import{t as _}from"./loader-circle-BdScRG8U.js";import{t as v}from"./share-2-BP-eYXbU.js";var y=p(o(),1),b=r();function x(e,t){let n=e||``;for(let[e,r]of Object.entries(t))n=n.replace(RegExp(`{{\\s*${e}\\s*}}`,`g`),r);return n}function S(e,t,n){let r=1600,i=1131,a=t?.accentColor||`#7c3aed`,o=t?.bgColor||`#fdfaf6`,s=t?.institutionName||`BreedSkool Academy`,c=t?.headlineText||`Certificate of Completion`,l=e.studentName||`Student`,u=e.courseTitle||n?.title||`Course`,d=function(e){try{return new Date(e).toLocaleDateString(void 0,{year:`numeric`,month:`long`,day:`numeric`})}catch{return``}}(e.issuedAt),f=e.instructorName||``,p=x(t?.bodyTemplate||``,{studentName:l,courseTitle:u,date:d,instructorName:f}),m=t?.signatoryName||``,h=t?.signatoryTitle||``,g=e.certCode||``,_=t?.institutionLogoUrl||``,v=t?.signatureImageUrl||``,y=t?.sealImageUrl||``,b=t?.borderStyle||`classic`,S=e=>String(e||``).replace(/[&<>'"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,"'":`&apos;`,'"':`&quot;`})[e]||e),C=((e,t)=>{let n=e.split(/\s+/),r=[],i=``;for(let e of n)(i+` `+e).trim().length>t?(r.push(i),i=e):i=(i+` `+e).trim();return i&&r.push(i),r})(p,75).slice(0,4),w=b===`ornate`,T=b===`modern`,E=(e,t,n=!1)=>`
    <g transform="translate(${e} ${t}) ${n?`scale(-1 1)`:``}">
      <path d="M0 0 L70 0 M0 0 L0 70" stroke="${a}" stroke-width="3" fill="none"/>
      <circle cx="14" cy="14" r="5" fill="${a}"/>
    </g>`;return`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${i}" viewBox="0 0 ${r} ${i}">
  <defs>
    <linearGradient id="accentGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="1" stop-color="${a}" stop-opacity="0.6"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="${a}" fill-opacity="0.08"/>
    </pattern>
  </defs>

  <!-- background -->
  <rect width="${r}" height="${i}" fill="${o}"/>
  ${w?`<rect width="${r}" height="${i}" fill="url(#dots)"/>`:``}

  <!-- outer & inner borders -->
  <rect x="40" y="40" width="1520" height="1051" fill="none" stroke="${a}" stroke-width="${T?2:6}"/>
  <rect x="60" y="60" width="1480" height="1011" fill="none" stroke="${a}" stroke-width="1" stroke-dasharray="${T?`0`:`4 6`}" stroke-opacity="0.6"/>

  <!-- corner flourishes (ornate only) -->
  ${w?E(80,80)+E(1520,80,!0)+E(80,1051)+E(1520,1051,!0):``}

  <!-- top accent bar -->
  <rect x="60" y="60" width="1480" height="6" fill="url(#accentGrad)"/>

  <!-- logo -->
  ${_?`<image href="${S(_)}" x="${r/2-70}" y="100" width="140" height="140" preserveAspectRatio="xMidYMid meet"/>`:``}

  <!-- institution -->
  <text x="${r/2}" y="${_?285:180}" text-anchor="middle" font-family="Georgia, serif" font-size="32" fill="${a}" font-weight="700" letter-spacing="3">${S(s.toUpperCase())}</text>

  <!-- headline -->
  <text x="${r/2}" y="${_?380:280}" text-anchor="middle" font-family="Georgia, serif" font-size="68" fill="#1f2937" font-weight="700">${S(c)}</text>

  <!-- decorative line -->
  <line x1="${r/2-120}" y1="${_?410:310}" x2="920" y2="${_?410:310}" stroke="${a}" stroke-width="2"/>

  <!-- presented to -->
  <text x="${r/2}" y="${_?470:380}" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#6b7280" font-style="italic">This certificate is proudly presented to</text>

  <!-- student name -->
  <text x="${r/2}" y="${_?570:480}" text-anchor="middle" font-family="'Brush Script MT', 'Lucida Handwriting', cursive" font-size="92" fill="${a}" font-weight="700">${S(l)}</text>

  <!-- underline -->
  <line x1="${r/2-350}" y1="${_?595:505}" x2="1150" y2="${_?595:505}" stroke="${a}" stroke-width="2" stroke-opacity="0.5"/>

  <!-- body -->
  ${C.map((e,t)=>`<text x="${r/2}" y="${(_?655:565)+t*38}" text-anchor="middle" font-family="Georgia, serif" font-size="24" fill="#374151">${S(e)}</text>`).join(`
  `)}

  <!-- bottom row: signature | seal | date+code -->
  <!-- Left: signature -->
  <g>
    ${v?`<image href="${S(v)}" x="${r*.18-100}" y="851" width="200" height="80" preserveAspectRatio="xMidYMid meet"/>`:``}
    <line x1="${r*.18-130}" y1="931" x2="418" y2="931" stroke="#374151" stroke-width="2"/>
    <text x="${r*.18}" y="961" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#1f2937" font-weight="700">${S(m)}</text>
    <text x="${r*.18}" y="991" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#6b7280">${S(h)}</text>
  </g>

  <!-- Center: seal -->
  ${y?`<image href="${S(y)}" x="${r/2-70}" y="861" width="140" height="140" preserveAspectRatio="xMidYMid meet"/>`:`<g transform="translate(${r/2} 931)">
        <circle r="62" fill="${a}" fill-opacity="0.1" stroke="${a}" stroke-width="3"/>
        <circle r="48" fill="none" stroke="${a}" stroke-width="1" stroke-dasharray="2 4"/>
        <text text-anchor="middle" y="-4" font-family="Georgia, serif" font-size="14" fill="${a}" font-weight="700">OFFICIAL</text>
        <text text-anchor="middle" y="20" font-family="Georgia, serif" font-size="14" fill="${a}" font-weight="700">SEAL</text>
      </g>`}

  <!-- Right: date + tutor + cert code -->
  <g>
    <line x1="${r*.82-130}" y1="931" x2="1442" y2="931" stroke="#374151" stroke-width="2"/>
    <text x="${r*.82}" y="961" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#1f2937" font-weight="700">${S(d)}</text>
    <text x="${r*.82}" y="991" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#6b7280">Date Issued${f?` · Tutor: ${S(f)}`:``}</text>
  </g>

  <!-- Cert code (bottom) -->
  <text x="${r/2}" y="1051" text-anchor="middle" font-family="'Courier New', monospace" font-size="14" fill="#9ca3af" letter-spacing="2">CERTIFICATE ID: ${S(g)}</text>
</svg>`}async function C(e,t=2){return new Promise((n,r)=>{let i=new Blob([e],{type:`image/svg+xml;charset=utf-8`}),a=URL.createObjectURL(i),o=new Image;o.crossOrigin=`anonymous`,o.onload=()=>{let e=document.createElement(`canvas`);e.width=o.naturalWidth*t,e.height=o.naturalHeight*t;let i=e.getContext(`2d`);i?(i.fillStyle=`#ffffff`,i.fillRect(0,0,e.width,e.height),i.drawImage(o,0,0,e.width,e.height),URL.revokeObjectURL(a),n(e)):(URL.revokeObjectURL(a),r(Error(`Canvas context unavailable`)))},o.onerror=e=>{URL.revokeObjectURL(a),r(e)},o.src=a})}function w(e,t){let n=document.createElement(`a`);n.href=e,n.download=t,document.body.appendChild(n),n.click(),document.body.removeChild(n)}function T(){let{id:r}=i(),{isAuthenticated:o}=e(),{toast:p}=c(),[x,T]=y.useState(``),E=y.useRef(null),{data:D}=l({queryKey:[`/api/courses`,r],queryFn:async()=>(await fetch(`/api/courses/${r}`)).json(),enabled:!!r}),{data:O}=l({queryKey:[`/api/courses`,r,`progress`],queryFn:async()=>(await u(`GET`,`/api/courses/${r}/progress`)).json(),enabled:!!r&&o}),{data:k}=l({queryKey:[`/api/certificate-template`],queryFn:async()=>(await fetch(`/api/certificate-template`)).json()}),A=O?.certificate,j=y.useMemo(()=>!A||!k?``:S(A,k,D),[A,k,D]),M=async e=>{if(j){T(e);try{let t=await C(j,2),n=`certificate-${A.certCode}`;if(e===`png`)w(t.toDataURL(`image/png`),`${n}.png`);else if(e===`jpg`)w(t.toDataURL(`image/jpeg`,.95),`${n}.jpg`);else{let{jsPDF:e}=await d(async()=>{let{jsPDF:e}=await import(`./jspdf.es.min-DQvu2Sgv.js`);return{jsPDF:e}},__vite__mapDeps([0,1,2,3])),r=t.toDataURL(`image/jpeg`,.92),i=new e({orientation:`landscape`,unit:`pt`,format:`a4`}),a=i.internal.pageSize.getWidth(),o=i.internal.pageSize.getHeight();i.addImage(r,`JPEG`,0,0,a,o),i.save(`${n}.pdf`)}p({title:`Download started`,description:`Your certificate (${e.toUpperCase()}) is on its way!`})}catch(e){p({title:`Download failed`,description:e.message||`Could not export certificate`,variant:`destructive`})}finally{T(``)}}};return o?A?b.jsxs(`div`,{className:`min-h-screen bg-gradient-to-br from-violet-50 via-white to-cyan-50`,children:[b.jsx(m,{}),b.jsxs(`div`,{className:`pt-24 max-w-6xl mx-auto px-4 pb-16`,children:[b.jsxs(`div`,{className:`text-center mb-8`,children:[b.jsx(`div`,{className:`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-500 text-white shadow-xl mb-4 animate-bounce`,children:b.jsx(g,{className:`h-10 w-10`})}),b.jsx(`h1`,{className:`text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 bg-clip-text text-transparent mb-3`,children:`Congratulations, you did it! 🎉`}),b.jsxs(`p`,{className:`text-gray-600 max-w-2xl mx-auto text-lg`,children:[`You've officially earned your certificate for`,` `,b.jsx(`span`,{className:`font-semibold text-gray-900`,children:A.courseTitle}),`. Download it below — print it, frame it, share it. You earned it.`]}),b.jsxs(`div`,{className:`mt-3 inline-flex items-center gap-2 text-sm text-violet-600`,children:[b.jsx(a,{className:`h-4 w-4`}),b.jsxs(`span`,{children:[`Verification ID: `,b.jsx(`code`,{className:`font-mono text-xs bg-violet-100 px-2 py-0.5 rounded`,children:A.certCode})]})]})]}),b.jsxs(`div`,{className:`flex items-center justify-center gap-2 flex-wrap mb-6`,children:[b.jsx(s,{href:`/breedskool/${r}/learn`,children:b.jsxs(t,{variant:`outline`,"data-testid":`button-back-to-learn`,children:[b.jsx(h,{className:`h-4 w-4 mr-1`}),` Back to course`]})}),b.jsxs(t,{onClick:()=>M(`pdf`),disabled:!!x,className:`bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white`,"data-testid":`button-download-pdf`,children:[x===`pdf`?b.jsx(_,{className:`h-4 w-4 mr-1 animate-spin`}):b.jsx(f,{className:`h-4 w-4 mr-1`}),`Download PDF`]}),b.jsxs(t,{onClick:()=>M(`png`),disabled:!!x,className:`bg-cyan-600 hover:bg-cyan-700 text-white`,"data-testid":`button-download-png`,children:[x===`png`?b.jsx(_,{className:`h-4 w-4 mr-1 animate-spin`}):b.jsx(f,{className:`h-4 w-4 mr-1`}),`PNG`]}),b.jsxs(t,{onClick:()=>M(`jpg`),disabled:!!x,className:`bg-emerald-600 hover:bg-emerald-700 text-white`,"data-testid":`button-download-jpg`,children:[x===`jpg`?b.jsx(_,{className:`h-4 w-4 mr-1 animate-spin`}):b.jsx(f,{className:`h-4 w-4 mr-1`}),`JPG`]}),b.jsxs(t,{variant:`outline`,onClick:async()=>{let e=`${window.location.origin}/certificates/${A?.certCode}`;try{await navigator.clipboard.writeText(e),p({title:`Link copied!`,description:`Share this verification link with anyone.`})}catch{p({title:`Copy failed`,variant:`destructive`})}},"data-testid":`button-share-certificate`,children:[b.jsx(v,{className:`h-4 w-4 mr-1`}),` Copy share link`]})]}),b.jsx(`div`,{className:`bg-white rounded-2xl shadow-2xl border p-3 sm:p-6 overflow-hidden`,children:b.jsx(`div`,{ref:E,className:`w-full`,dangerouslySetInnerHTML:{__html:j},style:{maxHeight:`75vh`,overflow:`auto`}})}),b.jsxs(`div`,{className:`mt-6 text-center text-sm text-gray-500`,children:[`Anyone can verify this certificate at`,` `,b.jsx(s,{href:`/certificates/${A.certCode}`,children:b.jsxs(`span`,{className:`text-violet-600 underline`,children:[`/certificates/`,A.certCode]})})]})]})]}):b.jsxs(`div`,{className:`min-h-screen bg-gray-50`,children:[b.jsx(m,{}),b.jsxs(`div`,{className:`pt-32 max-w-lg mx-auto text-center px-4`,children:[b.jsx(n,{className:`h-12 w-12 mx-auto text-amber-500 mb-4`}),b.jsx(`h2`,{className:`text-xl font-bold mb-2`,children:`Certificate not yet available`}),b.jsxs(`p`,{className:`text-sm text-gray-600 mb-4`,children:[`Complete every lesson in this course to unlock your certificate.`,O&&` (${O.completedCount}/${O.totalLessons} done)`]}),b.jsx(s,{href:`/breedskool/${r}/learn`,children:b.jsx(t,{className:`bg-violet-600 hover:bg-violet-700`,children:`Continue learning`})})]})]}):b.jsxs(`div`,{className:`min-h-screen bg-gray-50`,children:[b.jsx(m,{}),b.jsxs(`div`,{className:`pt-32 max-w-md mx-auto text-center px-4`,children:[b.jsx(n,{className:`h-12 w-12 mx-auto text-gray-400 mb-4`}),b.jsx(`p`,{children:`Please sign in to view your certificate.`}),b.jsx(s,{href:`/login`,children:b.jsx(t,{className:`mt-3`,children:`Sign in`})})]})]})}export{T as default};