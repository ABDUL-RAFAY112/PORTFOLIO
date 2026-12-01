/* Abdul Rafay Portfolio V2 Enhanced — audio-timed facial animation */
const voiceButton = document.getElementById('voiceButton');
const voiceButtonText = document.getElementById('voiceButtonText');
const voiceNote = document.getElementById('voiceNote');
const introAudio = document.getElementById('introAudio');
const audioFallback = document.getElementById('audioFallback');
const hero = document.querySelector('.hero');
const avatarStage = document.getElementById('avatarStage');
const avatarImage = avatarStage ? avatarStage.querySelector('#avatarImage') : null;
let mouthLevel = 0;
let blinkClosed = false;
let activeFaceFrame = 'assets/abdul-rafay-avatar.png';

// Preload the seven tiny facial-state variants made from the exact supplied portrait.
const faceFrameCache = [];
for (const blink of [0, 1]) {
  for (let level = 0; level < 4; level++) {
    if (level === 0 && blink === 0) continue;
    const image = new Image();
    image.src = `assets/avatar-face-m${level}-b${blink}.webp`;
    faceFrameCache.push(image);
  }
}

function renderAvatarFrame() {
  if (!avatarImage) return;
  const src = (mouthLevel === 0 && !blinkClosed)
    ? 'assets/abdul-rafay-avatar.png'
    : `assets/avatar-face-m${mouthLevel}-b${blinkClosed ? 1 : 0}.webp`;
  if (src !== activeFaceFrame) {
    activeFaceFrame = src;
    avatarImage.src = src;
  }
}

// 30 samples per second, calculated from the supplied Brian MP3 itself.
const envelopeFps = 30;
const mouthEnvelope = [0.0,0.0009,0.0429,0.3461,0.3383,0.5245,0.3834,0.3538,0.3199,0.3297,0.3421,0.273,0.2197,0.1873,0.1199,0.0608,0.0407,0.0171,0.0084,0.0038,0.0042,0.0032,0.01,0.0228,0.1179,0.2528,0.3188,0.2501,0.2444,0.2077,0.2673,0.2784,0.2768,0.2411,0.2358,0.2973,0.2866,0.1641,0.1046,0.1032,0.2021,0.326,0.1606,0.1411,0.1265,0.0693,0.0995,0.3464,0.3826,0.369,0.3412,0.3331,0.3346,0.1885,0.227,0.3271,0.279,0.1649,0.0745,0.0498,0.0376,0.1948,0.2663,0.2555,0.2505,0.2275,0.1423,0.059,0.035,0.0459,0.0348,0.0061,0.0018,0.0028,0.0028,0.0031,0.0036,0.0037,0.0041,0.0036,0.0053,0.008,0.0021,0.0052,0.2715,0.3126,0.2332,0.2484,0.3117,0.3059,0.1628,0.284,0.3708,0.3732,0.2496,0.114,0.1112,0.1256,0.3148,0.2443,0.0848,0.1464,0.2886,0.2605,0.2271,0.1965,0.2071,0.064,0.015,0.0645,0.1632,0.2262,0.2289,0.2183,0.2042,0.1111,0.0422,0.0199,0.0309,0.1332,0.1699,0.1,0.1001,0.2239,0.2737,0.2246,0.0702,0.0555,0.2169,0.2623,0.2323,0.2073,0.1257,0.1431,0.3385,0.3096,0.2774,0.2008,0.0858,0.0774,0.1214,0.1838,0.2139,0.2316,0.3066,0.3339,0.286,0.2829,0.2746,0.1633,0.2826,0.2568,0.2416,0.2294,0.1916,0.1611,0.113,0.0594,0.0226,0.0272,0.0707,0.163,0.1472,0.125,0.1492,0.1472,0.0846,0.0081,0.0368,0.2057,0.2045,0.2255,0.2204,0.2054,0.1438,0.0504,0.1082,0.1379,0.301,0.3513,0.2504,0.103,0.0459,0.0362,0.0315,0.1362,0.1578,0.1281,0.0118,0.0781,0.1524,0.1974,0.1197,0.0595,0.0382,0.0254,0.0433,0.2534,0.2219,0.2605,0.177,0.216,0.1908,0.1432,0.1765,0.2508,0.2759,0.2873,0.2132,0.1573,0.2781,0.2678,0.2978,0.127,0.0859,0.1019,0.0937,0.1057,0.1853,0.2628,0.2382,0.2339,0.187,0.0509,0.0196,0.069,0.0746,0.0209,0.0026,0.0511,0.0839,0.0537,0.191,0.2493,0.2877,0.2951,0.2255,0.2563,0.3236,0.2505,0.1876,0.1192,0.0315,0.0835,0.0826,0.179,0.1727,0.1428,0.1106,0.1378,0.252,0.2757,0.238,0.2222,0.1999,0.1809,0.1826,0.1815,0.1586,0.1406,0.0957,0.0697,0.0462,0.0285,0.0245,0.0106,0.0624,0.0703,0.0296,0.0057,0.0029,0.0029,0.0028,0.0023,0.0026,0.003,0.0045,0.0061,0.0112,0.0194,0.0264,0.0224,0.0269,0.0355,0.01,0.1106,0.3307,0.3462,0.3119,0.335,0.3766,0.3178,0.2346,0.0362,0.02,0.0988,0.2908,0.2574,0.0348,0.0504,0.0369,0.01,0.1954,0.2952,0.2498,0.0709,0.1068,0.2532,0.1624,0.0478,0.1394,0.1856,0.2951,0.2824,0.2744,0.2674,0.2703,0.2611,0.2267,0.2366,0.2584,0.2525,0.257,0.2514,0.2281,0.1715,0.0981,0.0504,0.0164,0.0073,0.0519,0.0702,0.0899,0.1131,0.1321,0.2808,0.3328,0.3395,0.2968,0.3296,0.2436,0.1169,0.0742,0.0949,0.1612,0.266,0.2601,0.2841,0.2817,0.2059,0.0894,0.0786,0.0739,0.0773,0.0263,0.0109,0.1087,0.2131,0.2538,0.2027,0.0658,0.1367,0.2542,0.3747,0.3506,0.3286,0.2651,0.1042,0.1644,0.158,0.0955,0.1142,0.1428,0.0226,0.0669,0.1757,0.1751,0.1272,0.0546,0.0187,0.011,0.037,0.0079,0.0043,0.0054,0.0069,0.0154,0.0214,0.0191,0.0214,0.0211,0.0261,0.1787,0.2696,0.3163,0.3067,0.1869,0.05,0.1886,0.2881,0.1419,0.0812,0.1683,0.3143,0.3813,0.3076,0.1445,0.1356,0.1745,0.1729,0.3536,0.2133,0.1122,0.1702,0.2979,0.1453,0.0948,0.2942,0.2994,0.2865,0.2721,0.2937,0.1171,0.0244,0.0329,0.0049,0.1252,0.1755,0.2509,0.1737,0.0493,0.064,0.0431,0.042,0.0356,0.081,0.2371,0.2137,0.1228,0.0823,0.0197,0.032,0.0758,0.264,0.3452,0.366,0.1603,0.1094,0.0952,0.1068,0.1109,0.1521,0.2039,0.2554,0.1977,0.1804,0.0721,0.0128,0.0636,0.0388,0.0155,0.1112,0.1898,0.0591,0.0217,0.0077,0.004,0.0836,0.2923,0.2755,0.3367,0.281,0.2477,0.335,0.1106,0.088,0.2571,0.2562,0.2136,0.2135,0.0997,0.1016,0.0813,0.0717,0.1659,0.1949,0.0797,0.1805,0.1767,0.0639,0.0302,0.1588,0.2717,0.2688,0.2157,0.1728,0.1357,0.1427,0.1621,0.0878,0.0615,0.0283,0.0215,0.0068,0.0023,0.0018,0.0013,0.0006,0.001,0.001,0.0011,0.0015,0.0021,0.004,0.0076,0.0132,0.0175,0.0156,0.01,0.0036,0.0047,0.0051,0.0542,0.2982,0.3831,0.3125,0.1396,0.048,0.0324,0.0373,0.2396,0.3291,0.2538,0.2009,0.1649,0.4123,0.2364,0.3111,0.2054,0.0412,0.1164,0.1595,0.0986,0.0157,0.0065,0.0831,0.2828,0.3876,0.3839,0.2994,0.2226,0.2675,0.2611,0.2692,0.2461,0.0474,0.0574,0.0394,0.3048,0.3312,0.1698,0.0446,0.0275,0.0148,0.0244,0.158,0.317,0.3249,0.3052,0.2977,0.2986,0.2309,0.237,0.2884,0.2443,0.2439,0.2218,0.1497,0.0822,0.0365,0.0484,0.1148,0.1889,0.1696,0.0306,0.1312,0.217,0.2723,0.3121,0.1469,0.0285,0.1547,0.3657,0.3315,0.1703,0.0524,0.1012,0.2042,0.2108,0.1664,0.0292,0.045,0.1403,0.2474,0.284,0.2848,0.2293,0.0768,0.0535,0.1003,0.1344,0.0886,0.0513,0.0156,0.0098,0.034,0.0635,0.0729,0.0446,0.0126,0.0026,0.0024,0.0018,0.0018,0.0014,0.0011,0.0011,0.0011,0.0006,0.0015,0.0021,0.0015,0.0163,0.2888,0.3002,0.2919,0.1984,0.0599,0.0361,0.1514,0.3148,0.2447,0.0472,0.0972,0.2838,0.2166,0.1344,0.1062,0.2352,0.2781,0.1998,0.1089,0.1051,0.1686,0.075,0.1201,0.1035,0.0684,0.0475,0.0311,0.0397,0.0107,0.0009,0.0003,0.0001,0.0,0.0];
let mouthFrame = 0;
let lastFrameTime = 0;
let mouthValue = 0;
let blinkTimer = 0;
let blinkReleaseTimer = 0;
let isSpeaking = false;

function setMouth(opening) {
  if (!avatarStage || !avatarImage) return;
  // Select one of four restrained mouth frames from the real recording's changing envelope.
  // Hysteresis keeps transitions from flickering when the audio is between two levels.
  let nextLevel = 0;
  if (opening >= 0.58) nextLevel = 3;
  else if (opening >= 0.31) nextLevel = 2;
  else if (opening >= 0.095) nextLevel = 1;
  if (nextLevel !== mouthLevel) {
    mouthLevel = nextLevel;
    renderAvatarFrame();
  }
}

function waveformAt(seconds) {
  const position = Math.max(0, seconds * envelopeFps);
  const index = Math.floor(position);
  const fraction = position - index;
  const a = mouthEnvelope[Math.min(index, mouthEnvelope.length - 1)] || 0;
  const b = mouthEnvelope[Math.min(index + 1, mouthEnvelope.length - 1)] || 0;
  return a + (b - a) * fraction;
}

function animateMouth(timestamp) {
  if (!isSpeaking || !introAudio || introAudio.paused) return;
  const rms = waveformAt(introAudio.currentTime);
  // Silence stays closed; voiced parts open smoothly with the recording's real syllable rhythm.
  const target = Math.max(0, Math.min(1, (rms - 0.012) / 0.22));
  const attack = 0.42;
  const release = 0.25;
  mouthValue += (target - mouthValue) * (target > mouthValue ? attack : release);
  setMouth(mouthValue);
  lastFrameTime = timestamp;
  mouthFrame = requestAnimationFrame(animateMouth);
}

function setSpeaking(active) {
  isSpeaking = active;
  if (hero) hero.classList.toggle('character-speaking', active);
  if (voiceButton) voiceButton.setAttribute('aria-pressed', String(active));
  if (voiceButtonText) voiceButtonText.textContent = active ? 'Stop introduction' : 'Listen to my intro';
  const playIcon = voiceButton && voiceButton.querySelector('.play-icon');
  if (playIcon) playIcon.textContent = active ? 'Ⅱ' : '▶';
  if (voiceNote) voiceNote.textContent = active ? 'Playing your supplied Brian voice recording' : 'Press play to hear your recorded introduction';
  if (active) {
    if (mouthFrame) cancelAnimationFrame(mouthFrame);
    mouthValue = 0;
    setMouth(0);
    mouthFrame = requestAnimationFrame(animateMouth);
  } else {
    if (mouthFrame) cancelAnimationFrame(mouthFrame);
    mouthFrame = 0;
    mouthValue = 0;
    setMouth(0);
  }
}

// Natural, slightly irregular blinks continue both while idle and while the intro is speaking.
function scheduleBlink() {
  if (blinkTimer) clearTimeout(blinkTimer);
  const delay = 2600 + Math.random() * 3000;
  blinkTimer = window.setTimeout(doBlink, delay);
}
function doBlink() {
  if (!avatarStage || document.hidden) { scheduleBlink(); return; }
  blinkClosed = true;
  renderAvatarFrame();
  avatarStage.classList.add('is-blinking');
  if (blinkReleaseTimer) clearTimeout(blinkReleaseTimer);
  blinkReleaseTimer = window.setTimeout(() => {
    avatarStage.classList.remove('is-blinking');
    blinkClosed = false;
    renderAvatarFrame();
    // Occasional second, quick blink makes the timing feel less mechanical.
    if (Math.random() < 0.16) {
      blinkTimer = window.setTimeout(() => {
        avatarStage.classList.add('is-blinking');
        blinkClosed = true;
        renderAvatarFrame();
        blinkReleaseTimer = window.setTimeout(() => { avatarStage.classList.remove('is-blinking'); blinkClosed = false; renderAvatarFrame(); scheduleBlink(); }, 105);
      }, 145);
    } else scheduleBlink();
  }, 125);
}
scheduleBlink();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (blinkTimer) clearTimeout(blinkTimer);
    avatarStage && avatarStage.classList.remove('is-blinking');
    blinkClosed = false;
    renderAvatarFrame();
  } else scheduleBlink();
});

voiceButton.addEventListener('click', async () => {
  if (!introAudio) return;
  if (!introAudio.paused && !introAudio.ended) {
    introAudio.pause();
    introAudio.currentTime = 0;
    setSpeaking(false);
    return;
  }
  try {
    introAudio.currentTime = 0;
    // Called directly from the user's click, so Chrome's media gesture policy is satisfied.
    const playRequest = introAudio.play();
    if (playRequest && typeof playRequest.then === 'function') await playRequest;
    if (audioFallback) audioFallback.hidden = true;
  } catch (error) {
    setSpeaking(false);
    if (voiceNote) voiceNote.textContent = 'Audio could not start. Use the open-audio link below or check the MP3 file.';
    if (audioFallback) audioFallback.hidden = false;
  }
});

introAudio.addEventListener('playing', () => setSpeaking(true));
introAudio.addEventListener('pause', () => { if (!introAudio.ended) setSpeaking(false); });
introAudio.addEventListener('ended', () => setSpeaking(false));
introAudio.addEventListener('error', () => {
  setSpeaking(false);
  if (voiceNote) voiceNote.textContent = 'The supplied MP3 could not be loaded. Keep the assets folder next to index.html.';
  if (audioFallback) audioFallback.hidden = false;
});
introAudio.addEventListener('loadedmetadata', () => {
  if (voiceNote && !isSpeaking) voiceNote.textContent = `Recorded introduction ready · ${Math.round(introAudio.duration)} seconds`;
});

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const expanded = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(expanded));
  });
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Gmail compose plus a reliable copy fallback.
const copyEmailButton = document.getElementById('copyEmailButton');
const copyEmailStatus = document.getElementById('copyEmailStatus');
const portfolioEmail = 'a.rafayshaikh333@gmail.com';
if (copyEmailButton) {
  copyEmailButton.addEventListener('click', async () => {
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(portfolioEmail);
        copied = true;
      }
    } catch (_) { copied = false; }
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = portfolioEmail;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      field.style.pointerEvents = 'none';
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      field.remove();
    }
    if (copyEmailStatus) copyEmailStatus.textContent = copied ? 'Email address copied. Paste it into any email app.' : 'Copy manually: ' + portfolioEmail;
    copyEmailButton.innerHTML = copied ? 'Copied <span>✓</span>' : 'Copy email <span>⧉</span>';
  });
}

const projectVideo = document.getElementById('projectVideo');
if (projectVideo) {
  projectVideo.addEventListener('play', () => projectVideo.closest('.project-video-shell')?.classList.add('is-playing'));
  projectVideo.addEventListener('pause', () => projectVideo.closest('.project-video-shell')?.classList.remove('is-playing'));
  projectVideo.addEventListener('error', () => {
    const caption = projectVideo.closest('.project-video-shell')?.nextElementSibling;
    if (caption) caption.textContent = 'Project video unavailable — check that the assets folder is included.';
  });
}
