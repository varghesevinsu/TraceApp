# TraceDraw AR - PWA Installation & Usage

TraceDraw AR is now ready as a Progressive Web App (PWA). You can run it locally and install it on your Android device for a native-like experience.

## Features Implemented
- **Dual Modes**: Camera Overlay (using `getUserMedia`) and Screen Trace (full-screen image).
- **Image Import**: Upload any image from your gallery.
- **Adjustable Transparency**: Smooth slider for overlay opacity.
- **Lock Feature**: Freeze image position, scale, and rotation for stable tracing.
- **Gestures**: Drag to move, pinch to zoom, and two-finger rotate when unlocked.
- **Screen Optimization**: 
    - **Grid Overlay** for precision.
    - **Invert Colors** for better visibility on different backgrounds.
    - **Keep Screen Awake** (prevents sleep during tracing).
    - **Maximize Brightness** (sets screen to full brightness).
- **Minimalist Design**: Glassmorphism UI that automatically hides during use.

## How to Run Locally
1. Navigate to the project directory:
   ```bash
   cd /Users/vvinsu/Drive/Experiments/TraceApp
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open the provided local URL in your browser.

## How to Install as a PWA (on Android)
To get the "native" experience on your phone:
1. Ensure your phone and computer are on the same WiFi.
2. Find your computer's IP address (e.g., `192.168.1.XX`).
3. Run the dev server with the `--host` flag:
   ```bash
   npx vite --host
   ```
4. On your Android phone, open Chrome and navigate to `http://<your-ip>:5173`.
5. Tap the **three dots** (menu) in Chrome and select **"Add to Home screen"** or **"Install App"**.
6. TraceDraw AR will now appear in your app drawer and run full-screen without a browser bar.

## Build and Preview (Production)
If you want to test the production build:
1. Build the project:
   ```bash
   npm run build
   ```
2. Preview the production build:
   ```bash
   npm run preview -- --host
   ```

## Note on Camera Access
PWAs require **HTTPS** for camera access unless running on `localhost`. For remote testing on a phone, use a service like `ngrok` or ensure your local environment is served over HTTPS.
