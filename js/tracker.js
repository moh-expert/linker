async function detectAdBlock() {
  return new Promise(resolve => {
    const bait = document.createElement('div');
    bait.className = 'adsbox';
    bait.style.position = 'absolute';
    bait.style.left = '-9999px';
    document.body.appendChild(bait);
    window.setTimeout(() => {
      const detected = (bait.offsetHeight === 0);
      bait.remove();
      resolve(detected);
    }, 100);
  });
}

async function getLocalIP() {
  return new Promise((resolve) => {
    let localIP = "Unavailable";
    try {
      const pc = new RTCPeerConnection({ iceServers: [] });
      pc.createDataChannel("");
      pc.createOffer().then(offer => pc.setLocalDescription(offer));
      pc.onicecandidate = e => {
        if (e && e.candidate && e.candidate.candidate) {
          const parts = e.candidate.candidate.split(" ");
          const ip = parts[4];
          if (ip && ip !== localIP) {
            localIP = ip;
            resolve(localIP);
            pc.close();
          }
        }
      };
      setTimeout(() => resolve(localIP), 1000);
    } catch {
      resolve(localIP);
    }
  });
}

function getGPUInfo() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return "Unavailable";
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      return gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    }
    return "Unavailable";
  } catch {
    return "Unavailable";
  }
}

async function isIncognito() {
  return new Promise(resolve => {
    const fs = window.RequestFileSystem || window.webkitRequestFileSystem;
    if (!fs) resolve("Unknown");
    else fs(window.TEMPORARY, 100, () => resolve("No"), () => resolve("Yes"));
  });
}

async function collectVisitorData() {
  const adBlock = await detectAdBlock();
  const incognito = await isIncognito();
  const localIP = await getLocalIP();
  const gpu = getGPUInfo();

  return {
    timestampUTC: new Date().toISOString(),
    userTime: new Date().toString(),
    language: navigator.language,
    languages: navigator.languages,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    orientation: screen.orientation ? screen.orientation.type : "N/A",
    screen: {
      width: screen.width,
      height: screen.height,
      colorDepth: screen.colorDepth,
      refreshRate: screen.refreshRate || "Not supported"
    },
    colorScheme: window.matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light",
    hdr: window.matchMedia("(dynamic-range: high)").matches ? "Yes" : "No",
    touchPoints: navigator.maxTouchPoints,
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    referrer: document.referrer || null,
    localIP: localIP,
    gpu: gpu,
    adBlock: adBlock,
    incognito: incognito,
  };
}

async function sendTracking() {
  const data = await collectVisitorData();
  try {
    await fetch('https://tracker.abdellaoui-ahmed-officiel.workers.dev/track', {  // Remplace TON_WORKER par ton URL Worker
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (e) {
    console.warn('Tracking failed:', e);
  }
}

sendTracking();
