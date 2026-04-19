import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { ScreenBrightness } from '@capacitor-community/screen-brightness';

interface State {
    isCameraMode: boolean;
    isLocked: boolean;
    opacity: number;
    scale: number;
    rotation: number;
    translateX: number;
    translateY: number;
    isInverted: boolean;
    showGrid: boolean;
    keepAwake: boolean;
    maxBrightness: boolean;
}

const state: State = {
    isCameraMode: true,
    isLocked: false,
    opacity: 50,
    scale: 1,
    rotation: 0,
    translateX: 0,
    translateY: 0,
    isInverted: false,
    showGrid: false,
    keepAwake: true,
    maxBrightness: false
};

// DOM Elements
const cameraVideo = document.getElementById('camera-video') as HTMLVideoElement;
const cameraContainer = document.getElementById('camera-container') as HTMLDivElement;
const traceImage = document.getElementById('trace-image') as HTMLImageElement;
const opacitySlider = document.getElementById('opacity-slider') as HTMLInputElement;
const btnUpload = document.getElementById('btn-upload') as HTMLButtonElement;
const btnMode = document.getElementById('btn-mode') as HTMLButtonElement;
const btnLock = document.getElementById('btn-lock') as HTMLButtonElement;
const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
const btnOptions = document.getElementById('btn-options') as HTMLButtonElement;
const fileInput = document.getElementById('file-input') as HTMLInputElement;
const gridOverlay = document.getElementById('grid-overlay') as HTMLDivElement;
const optionsPanel = document.getElementById('options-panel') as HTMLDivElement;
const uiLayer = document.getElementById('ui-layer') as HTMLDivElement;
const app = document.getElementById('app') as HTMLDivElement;

// Initialization
async function init() {
    setupEventListeners();
    updateUI();
    startUIAutoHide();
    
    // Default to Screen Mode if camera fails or is requested later
    toggleCamera(true);
}

function setupEventListeners() {
    btnUpload.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileUpload);
    
    btnMode.addEventListener('click', () => {
        state.isCameraMode = !state.isCameraMode;
        toggleCamera(state.isCameraMode);
        updateUI();
        Haptics.impact({ style: ImpactStyle.Light });
    });

    btnLock.addEventListener('click', () => {
        state.isLocked = !state.isLocked;
        updateUI();
        Haptics.impact({ style: ImpactStyle.Medium });
    });

    btnReset.addEventListener('click', () => {
        state.scale = 1;
        state.rotation = 0;
        state.translateX = 0;
        state.translateY = 0;
        applyTransforms();
    });

    opacitySlider.addEventListener('input', (e) => {
        state.opacity = parseInt((e.target as HTMLInputElement).value);
        traceImage.style.opacity = (state.opacity / 100).toString();
    });

    btnOptions.addEventListener('click', () => {
        optionsPanel.classList.remove('hidden');
    });

    document.getElementById('close-options')?.addEventListener('click', () => {
        optionsPanel.classList.add('hidden');
    });

    document.getElementById('toggle-grid')?.addEventListener('change', (e) => {
        state.showGrid = (e.target as HTMLInputElement).checked;
        gridOverlay.classList.toggle('hidden', !state.showGrid);
    });

    document.getElementById('toggle-awake')?.addEventListener('change', async (e) => {
        state.keepAwake = (e.target as HTMLInputElement).checked;
        if (state.keepAwake) {
            await KeepAwake.keepAwake();
        } else {
            await KeepAwake.allowSleep();
        }
    });

    document.getElementById('toggle-brightness')?.addEventListener('change', async (e) => {
        state.maxBrightness = (e.target as HTMLInputElement).checked;
        if (state.maxBrightness) {
            await ScreenBrightness.setBrightness({ brightness: 1 });
        } else {
            // Revert to a reasonable brightness or just allow system auto
            await ScreenBrightness.setBrightness({ brightness: -1 }); // -1 usually means system default
        }
    });

    document.getElementById('toggle-invert')?.addEventListener('change', (e) => {
        state.isInverted = (e.target as HTMLInputElement).checked;
        traceImage.style.filter = state.isInverted ? 'invert(1)' : 'none';
    });

    // Touch Handling for Scaling/Moving
    setupTouchControls();

    // UI Show on tap
    app.addEventListener('click', (e) => {
        if (e.target === app || e.target === cameraContainer || e.target === document.getElementById('canvas-container')) {
            showUI();
        }
    });
}

function handleFileUpload(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            traceImage.src = event.target?.result as string;
            traceImage.classList.remove('hidden');
            state.scale = 1;
            state.translateX = 0;
            state.translateY = 0;
            applyTransforms();
        };
        reader.readAsDataURL(file);
    }
}

async function toggleCamera(on: boolean) {
    if (on) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            cameraVideo.srcObject = stream;
            cameraContainer.classList.remove('hidden');
        } catch (err) {
            console.error("Camera access denied", err);
            state.isCameraMode = false;
            updateUI();
        }
    } else {
        const stream = cameraVideo.srcObject as MediaStream;
        stream?.getTracks().forEach(track => track.stop());
        cameraContainer.classList.add('hidden');
    }
}

function updateUI() {
    const modeText = document.getElementById('mode-text')!;
    modeText.textContent = state.isCameraMode ? 'Camera Mode' : 'Screen Mode';
    
    const lockText = document.getElementById('lock-text')!;
    const lockIcon = document.getElementById('lock-icon')!;
    
    lockText.textContent = state.isLocked ? 'Locked' : 'Unlocked';
    if (state.isLocked) {
        lockIcon.innerHTML = '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
        btnLock.classList.add('active');
    } else {
        lockIcon.innerHTML = '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><path d="M7 11V7a5 5 0 0 1 10 0v4" style="opacity: 0"/>';
        // Simplified icon logic for brevity, ideally use a different path for unlocked
        btnLock.classList.remove('active');
    }

    traceImage.style.opacity = (state.opacity / 100).toString();
}

function applyTransforms() {
    traceImage.style.transform = `translate(${state.translateX}px, ${state.translateY}px) scale(${state.scale}) rotate(${state.rotation}deg)`;
}

// Simple Gesture Logic
function setupTouchControls() {
    let lastTouchDistance = 0;
    let lastTouchAngle = 0;
    let lastCenterX = 0;
    let lastCenterY = 0;

    app.addEventListener('touchstart', (e) => {
        if (state.isLocked) return;
        if (e.touches.length === 2) {
            lastTouchDistance = getDistance(e.touches[0], e.touches[1]);
            lastTouchAngle = getAngle(e.touches[0], e.touches[1]);
        }
        if (e.touches.length === 1) {
            lastCenterX = e.touches[0].clientX;
            lastCenterY = e.touches[0].clientY;
        }
    }, { passive: false });

    app.addEventListener('touchmove', (e) => {
        if (state.isLocked) return;
        e.preventDefault();

        if (e.touches.length === 2) {
            const distance = getDistance(e.touches[0], e.touches[1]);
            const angle = getAngle(e.touches[0], e.touches[1]);
            
            const deltaScale = distance / lastTouchDistance;
            state.scale *= deltaScale;
            lastTouchDistance = distance;

            const deltaAngle = angle - lastTouchAngle;
            state.rotation += deltaAngle;
            lastTouchAngle = angle;

            applyTransforms();
        } else if (e.touches.length === 1) {
            const deltaX = e.touches[0].clientX - lastCenterX;
            const deltaY = e.touches[0].clientY - lastCenterY;
            
            state.translateX += deltaX;
            state.translateY += deltaY;
            
            lastCenterX = e.touches[0].clientX;
            lastCenterY = e.touches[0].clientY;
            
            applyTransforms();
        }
    }, { passive: false });
}

function getDistance(t1: Touch, t2: Touch) {
    return Math.sqrt(Math.pow(t2.clientX - t1.clientX, 2) + Math.pow(t2.clientY - t1.clientY, 2));
}

function getAngle(t1: Touch, t2: Touch) {
    return Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * 180 / Math.PI;
}

// UI Auto-hide
let uiTimer: any;
function startUIAutoHide() {
    showUI();
}

function showUI() {
    uiLayer.classList.remove('hidden-ui');
    clearTimeout(uiTimer);
    uiTimer = setTimeout(() => {
        if (!state.isLocked) {
           uiLayer.classList.add('hidden-ui');
        }
    }, 4000);
}

// Initial Call
init();
