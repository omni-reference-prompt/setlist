const API_KEY = '';

const generateBtn = document.getElementById('generateBtn');
const randomBtn = document.getElementById('randomBtn');
const refImagesInput = document.getElementById('refImages');
const clearAllBtn = document.getElementById('clearAllBtn');
const galleryWrapper = document.getElementById('galleryWrapper');

const durationSlider = document.getElementById('durationSlider');
const durationBadge = document.getElementById('durationBadge');
const durationValueText = document.getElementById('durationValueText');
const ticksContainer = document.getElementById('ticksContainer');
const mintThumb = document.getElementById('mintThumb');

const labelCam1 = document.getElementById('labelCam1');
const labelCam2 = document.getElementById('labelCam2');
const labelCam3 = document.getElementById('labelCam3');
const labelCam4 = document.getElementById('labelCam4');

const poseSelect = document.getElementById('poseSelect');
const expressionSelect = document.getElementById('expressionSelect');
const blinkSelect = document.getElementById('blinkSelect');
const voiceStyle = document.getElementById('voiceStyle');

const cam01 = document.getElementById('cam01');
const cam12 = document.getElementById('cam12');
const cam23 = document.getElementById('cam23');
const cam34 = document.getElementById('cam34');

const act01 = document.getElementById('act01');
const act12 = document.getElementById('act12');
const act23 = document.getElementById('act23');
const act34 = document.getElementById('act34');

const talk01 = document.getElementById('talk01');
const talk12 = document.getElementById('talk12');
const talk23 = document.getElementById('talk23');
const talk34 = document.getElementById('talk34');

const extraNotes = document.getElementById('extraNotes');
const statusText = document.getElementById('statusText');
const resultSection = document.getElementById('resultSection');
const promptOutput = document.getElementById('promptOutput');
const copyBtn = document.getElementById('copyBtn');

let uploadedImages = [];

function setupPillSelector(groupId) {
  const group = document.getElementById(groupId);
  const buttons = group.querySelectorAll('.pill-opt');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function getPillValue(groupId) {
  const active = document.querySelector(`#${groupId} .pill-opt.active`);
  return active ? active.dataset.value : '';
}

setupPillSelector('ratioGroup');
setupPillSelector('resGroup');
setupPillSelector('audioGroup');

// Build DomoAI's 27 discrete vertical tick marks (4s to 30s)
const MIN_DUR = 4;
const MAX_DUR = 30;
const TOTAL_TICKS = MAX_DUR - MIN_DUR + 1;
const tickBars = [];

for (let i = 0; i < TOTAL_TICKS; i++) {
  const slot = document.createElement('div');
  slot.className = 'domo-tick-slot';
  const bar = document.createElement('div');
  bar.className = 'domo-tick-bar';
  slot.appendChild(bar);
  ticksContainer.appendChild(slot);
  tickBars.push(bar);
}

function getTimelineIntervals() {
  const total = parseFloat(durationSlider.value);
  const step = total / 4;
  const fmt = (num) => (Number.isInteger(num) ? `${num}.0` : num.toFixed(2).replace(/\.?0+$/, ''));

  return {
    total,
    step: fmt(step),
    t1: `0.0–${fmt(step)}s`,
    t2: `${fmt(step)}–${fmt(step * 2)}s`,
    t3: `${fmt(step * 2)}–${fmt(step * 3)}s`,
    t4: `${fmt(step * 3)}–${fmt(total)}s`
  };
}

function updateDurationUI() {
  const iv = getTimelineIntervals();
  const activeIndex = iv.total - MIN_DUR;
  const progressPct = (activeIndex / (MAX_DUR - MIN_DUR)) * 100;

  mintThumb.style.left = `${progressPct}%`;
  durationValueText.textContent = `${iv.total}s`;
  durationBadge.textContent = `${iv.total}s (${iv.step}s per clip)`;
  labelCam1.textContent = `${iv.t1}:`;
  labelCam2.textContent = `${iv.t2}:`;
  labelCam3.textContent = `${iv.t3}:`;
  labelCam4.textContent = `${iv.t4}:`;

  // Wave height & glow effect on nearby tick bars like DomoAI
  tickBars.forEach((bar, idx) => {
    const dist = Math.abs(idx - activeIndex);
    if (dist === 0) {
      bar.style.height = '20px';
      bar.style.backgroundColor = 'rgba(255, 255, 255, 0.45)';
    } else if (dist === 1) {
      bar.style.height = '16px';
      bar.style.backgroundColor = 'rgba(255, 255, 255, 0.25)';
    } else if (dist === 2) {
      bar.style.height = '13.5px';
      bar.style.backgroundColor = 'rgba(255, 255, 255, 0.14)';
    } else {
      bar.style.height = '12px';
      bar.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
    }
  });
}

durationSlider.addEventListener('input', updateDurationUI);
updateDurationUI();

function renderGallery() {
  galleryWrapper.innerHTML = '';

  if (uploadedImages.length === 0) {
    galleryWrapper.hidden = true;
    clearAllBtn.hidden = true;
    return;
  }

  galleryWrapper.hidden = false;
  clearAllBtn.hidden = false;

  uploadedImages.forEach((imgObj, index) => {
    const card = document.createElement('div');
    card.className = 'thumb-card';

    const img = document.createElement('img');
    img.src = imgObj.dataUrl;
    img.alt = `Reference #${index + 1}`;

    const badge = document.createElement('span');
    badge.className = 'thumb-badge';
    badge.textContent = `#${index + 1}`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'thumb-remove';
    removeBtn.textContent = '×';
    removeBtn.title = 'Remove image';
    removeBtn.addEventListener('click', () => {
      uploadedImages.splice(index, 1);
      renderGallery();
    });

    card.appendChild(img);
    card.appendChild(badge);
    card.appendChild(removeBtn);
    galleryWrapper.appendChild(card);
  });
}

function addImageFiles(fileList) {
  Array.from(fileList).forEach((file) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const [header, base64Data] = dataUrl.split(',');
      const mimeMatch = header.match(/:(.*?);/);
      const mimeType = mimeMatch ? mimeMatch[1] : file.type;

      uploadedImages.push({ data: base64Data, mimeType, dataUrl });
      renderGallery();
    };
    reader.readAsDataURL(file);
  });
}

refImagesInput.addEventListener('change', (e) => {
  addImageFiles(e.target.files);
  refImagesInput.value = '';
});

window.addEventListener('paste', (e) => {
  if (e.clipboardData && e.clipboardData.files.length > 0) {
    addImageFiles(e.clipboardData.files);
  }
});

clearAllBtn.addEventListener('click', () => {
  uploadedImages = [];
  refImagesInput.value = '';
  renderGallery();
});

randomBtn.addEventListener('click', () => {
  const selects = [poseSelect, expressionSelect, blinkSelect, cam01, cam12, cam23, cam34];
  selects.forEach((sel) => {
    sel.selectedIndex = Math.floor(Math.random() * sel.options.length);
  });
});

const styleDropdowns = [poseSelect, expressionSelect, blinkSelect, voiceStyle];

styleDropdowns.forEach((sel) => {
  if (!sel || !sel.parentElement) return;
  const customBox = sel.parentElement.querySelector('textarea, input[type="text"]');
  if (!customBox) return;

  const updateLock = (isFocused = false) => {
    const shouldLock = isFocused || customBox.value.trim().length > 0;
    sel.disabled = shouldLock;
    sel.style.opacity = shouldLock ? '0.4' : '1';
    sel.style.filter = shouldLock ? 'grayscale(100%)' : 'none';
    sel.style.pointerEvents = shouldLock ? 'none' : 'auto';
    sel.style.transition = 'opacity 0.2s ease, filter 0.2s ease';
  };

  customBox.addEventListener('focus', () => updateLock(true));
  customBox.addEventListener('input', () => updateLock(document.activeElement === customBox));
  customBox.addEventListener('blur', () => updateLock(false));
});

const allCustomTextboxes = [act01, act12, act23, act34, talk01, talk12, talk23, talk34, extraNotes];

function setDropdownState(selectList, isDisabled) {
  selectList.forEach((sel) => {
    if (!sel) return;
    sel.disabled = isDisabled;
    sel.style.opacity = isDisabled ? '0.4' : '1';
    sel.style.filter = isDisabled ? 'blur(1px)' : 'none';
    sel.style.pointerEvents = isDisabled ? 'none' : 'auto';
    sel.style.transition = 'opacity 0.2s ease, filter 0.2s ease';
  });
}

function syncDropdownLock(isFocused = false) {
  const anyTextFilled = allCustomTextboxes.some((box) => box && box.value.trim().length > 0);
  const shouldLock = isFocused || anyTextFilled;
  setDropdownState(styleDropdowns, shouldLock);
}

allCustomTextboxes.forEach((box) => {
  if (!box) return;
  box.addEventListener('focus', () => syncDropdownLock(true));
  box.addEventListener('input', () => syncDropdownLock(document.activeElement === box));
  box.addEventListener('blur', () => syncDropdownLock(false));
});

generateBtn.addEventListener('click', async () => {
  if (!API_KEY) {
    alert('Paste your Gemini API key into line 1 of app.js first!');
    return;
  }

  const hasImages = uploadedImages.length > 0;
  const ratio = getPillValue('ratioGroup');
  const resolution = getPillValue('resGroup');
  const audioMode = getPillValue('audioGroup');
  const iv = getTimelineIntervals();

  const getCustomOrSelect = (sel) => {
  const customBox = sel?.parentElement?.querySelector('textarea, input[type="text"]');
  const customText = customBox ? customBox.value.trim() : '';
  return customText || sel.value;
  };

  const pose = getCustomOrSelect(poseSelect);
  const expression = getCustomOrSelect(expressionSelect);
  const blink = getCustomOrSelect(blinkSelect);
  const voice = getCustomOrSelect(voiceStyle);


  const cameras = {
    s1: cam01.value,
    s2: cam12.value,
    s3: cam23.value,
    s4: cam34.value
  };

  const actions = {
    s1: act01.value.trim(),
    s2: act12.value.trim(),
    s3: act23.value.trim(),
    s4: act34.value.trim()
  };

  const talks = {
    s1: talk01.value.trim(),
    s2: talk12.value.trim(),
    s3: talk23.value.trim(),
    s4: talk34.value.trim()
  };

  const hasAnyDialogue = Boolean(talks.s1 || talks.s2 || talks.s3 || talks.s4);
  const notes = extraNotes.value.trim();

  if (!hasImages && !notes) {
    alert('Please upload at least 1 reference image or enter extra details!');
    return;
  }

  const ratioTag = ratio === 'Auto' ? 'Aspect ratio matching the reference image' : ratio;

  const visionInstructions = hasImages
    ? `Carefully inspect ALL ${uploadedImages.length} attached reference image(s), referring to them strictly using DomoAI's native tags: @Image 1 through @Image ${uploadedImages.length}.
CRITICAL MULTI-IMAGE MERGING RULES:
1. Tight Head-Crop Hairstyle Rule: If ANY uploaded image is a close-up head, face, or profile crop (showing mainly the head and hair with little or no outfit), treat that image as the SOLE HAIRSTYLE REFERENCE. Completely replace the main subject's original hair with the exact hairstyle, cut, texture, and hair color from that close-up head image (e.g., "Use the subject and outfit from @Image 1, replacing her hair completely with the short pixie undercut from @Image 5"). Never keep the original hair from the outfit photo when a head crop is provided.
2. Outfit & Props: Detect the exact garments, textures, and colors from the body/outfit reference image(s) (do not invent shoes if feet are cropped out).
3. Environment & Lighting: Synthesize the background elements across the scene/architecture images.`
    : `Generate the subject, outfit, hair, props, and environment purely from the user's custom description below.`;

  let soundSectionInstructions = '';
  if (audioMode === 'OFF') {
    soundSectionInstructions = 'Audio is OFF (silent video, no dialogue, no music, no sound effects).';
  } else if (hasAnyDialogue) {
    soundSectionInstructions = `Audio is ON. Lip-sync the exact spoken line assigned to each timestamp (${voice}) with no subtitles or on-screen text, plus subtle ambient environment sounds.`;
  } else {
    soundSectionInstructions = 'Audio is ON. Include subtle, realistic ambient environment and fabric movement sounds matching the scene, with no dialogue and no subtitles.';
  }

  const extraDirection = notes ? `- User's Extra Details / Additions / Image Mixing: ${notes}` : '';

  const promptText = `You are an expert AI video prompt engineer specializing in DomoAI Omni Reference prompts.
Create a hyper-detailed, ready-to-paste ${iv.total}-second video generation prompt with an exact 4-part story timeline (${iv.t1}, ${iv.t2}, ${iv.t3}, ${iv.t4}).

${visionInstructions}
${extraDirection}
- Technical Specs: ${ratioTag}, ${iv.total} seconds, ${resolution}, photorealistic live-action quality, no UI, no subtitles, no watermarks.
- Base Model Pose: ${pose}
- Facial Expression: ${expression}
- Blink & Eye Action: ${blink}
- Important Writing Rule: Automatically fix any spelling/grammar typos in the Story Actions and rewrite them into vivid, natural cinematic action prose (including realistic hair and clothing physics), while keeping any Spoken Lines in quotes exact.
- ${iv.t1} Camera View: ${cameras.s1}${actions.s1 ? ` | Story Action: ${actions.s1}` : ''}${talks.s1 ? ` | Spoken Line: "${talks.s1}"` : ' | (No speech)'}
- ${iv.t2} Camera View: ${cameras.s2}${actions.s2 ? ` | Story Action: ${actions.s2}` : ''}${talks.s2 ? ` | Spoken Line: "${talks.s2}"` : ' | (No speech)'}
- ${iv.t3} Camera View: ${cameras.s3}${actions.s3 ? ` | Story Action: ${actions.s3}` : ''}${talks.s3 ? ` | Spoken Line: "${talks.s3}"` : ' | (No speech)'}
- ${iv.t4} Camera View: ${cameras.s4}${actions.s4 ? ` | Story Action: ${actions.s4}` : ''}${talks.s4 ? ` | Spoken Line: "${talks.s4}"` : ' | (No speech)'}
- Sound & Spoken Line Direction: ${soundSectionInstructions}

Format your output cleanly in this exact structure:

[Camera, Format & Environment]
${ratioTag}, ${iv.total} seconds, ${resolution}. Smooth multi-angle camera movement transitioning from ${cameras.s1} through ${cameras.s2} and ${cameras.s3} to ${cameras.s4}, detailed description of the detected background, lighting, and any props, photorealistic, no subtitles, no text.

[Subject, Hair & Outfit Lock]
Detailed description locking the subject's face, hairstyle, ${expression}, ${blink}, and every detected garment and accessory (fabric weight, texture, colors, patterns, fit, and drape).

[${iv.total}-Second Timeline]
${iv.t1} [${cameras.s1}]: (Write direct visual action prose starting immediately with the subject—never say "vividly describing" or "polished action". Action: "${actions.s1 || pose}" from ${cameras.s1}, with ${expression}${talks.s1 ? `. Spoken line (${voice}): "${talks.s1}"` : '. Mouth closed, no speech.'})
${iv.t2} [${cameras.s2}]: (Write direct visual action prose—never say "vividly describing" or "polished action". Camera transitions smoothly to ${cameras.s2} as the subject performs "${actions.s2 || `subtle micro-movement in the ${pose}`}", with ${blink}${talks.s2 ? `. Spoken line (${voice}): "${talks.s2}"` : '. Mouth closed, no speech.'})
${iv.t3} [${cameras.s3}]: (Write direct visual action prose—never say "vividly describing" or "polished action". Camera moves to ${cameras.s3} as the subject performs "${actions.s3 || 'showcasing hair movement and fabric drape'}", while ${expression} continues${talks.s3 ? `. Spoken line (${voice}): "${talks.s3}"` : '. Mouth closed, no speech.'})
${iv.t4} [${cameras.s4}]: (Write direct visual action prose—never say "vividly describing" or "polished action". Camera settles into ${cameras.s4} as the subject performs "${actions.s4 || `holding the poised ${pose}`}", with a lingering ${expression}${talks.s4 ? `. Spoken line (${voice}): "${talks.s4}"` : '. Mouth closed, no speech.'})

[Audio & Sound]
${audioMode === 'OFF' ? 'Silent video (Audio Off).' : hasAnyDialogue ? `Voice (${voice}) synchronized strictly to the timestamps above, paired with natural action foley, ambient environment acoustics, and soft fabric rustle.` : 'Natural action foley, ambient environment acoustics, and soft fabric movement. No dialogue.'}

Output ONLY the prompt in the format above with no extra commentary.`;

  const inputContent = [];
  if (hasImages) {
    uploadedImages.forEach((img, idx) => {
      inputContent.push({ type: 'text', text: `@Image ${idx + 1}:` });
      inputContent.push({
        type: 'image',
        mime_type: img.mimeType,
        data: img.data
      });
    });
  }
  inputContent.push({ type: 'text', text: promptText });

  generateBtn.disabled = true;
  resultSection.hidden = true;
  statusText.textContent = hasImages
    ? `Inspecting ${uploadedImages.length} reference(s) & building ${iv.total}s story prompt...`
    : `Building ${iv.total}s story prompt...`;

  try {
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const endpoint = `https://${host}/v1beta/interactions?key=${API_KEY}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gemini-3.5-flash-lite',
        input: inputContent,
        generation_config: {
          temperature: 1.05
        }
      })
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error?.message || 'Failed to generate prompt.');
    }

    const outputStep = data.steps?.find((s) => s.type === 'model_output');
    const generatedPrompt = outputStep?.content?.find((c) => c.type === 'text')?.text?.trim();

    if (!generatedPrompt) {
      throw new Error('No prompt text was returned by Gemini.');
    }

    statusText.textContent = '';
    promptOutput.value = generatedPrompt;
    resultSection.hidden = false;
    copyBtn.textContent = 'Copy Prompt';

  } catch (err) {
    console.error(err);
    statusText.textContent = 'Error: ' + err.message;
  } finally {
    generateBtn.disabled = false;
  }
});

copyBtn.addEventListener('click', async () => {
  if (!promptOutput.value) return;
  await navigator.clipboard.writeText(promptOutput.value);
  copyBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyBtn.textContent = 'Copy Prompt';
  }, 2000);
});
