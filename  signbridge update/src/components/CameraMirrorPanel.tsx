import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, FlipHorizontal2 } from 'lucide-react';
import { SignLetter } from '../data/aslAlphabet';
import { SignThumbnailCanvas } from './SignThumbnailCanvas';

interface CameraMirrorPanelProps {
  sign: SignLetter;
  mirrored: boolean;
}

export const CameraMirrorPanel: React.FC<CameraMirrorPanelProps> = ({ sign, mirrored }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [flipVideo, setFlipVideo] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Camera access is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setErrorMsg(
        'Camera permission was declined or no camera was detected. You can continue using the reference image and motion video.'
      );
      setCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        {/* Live Webcam Side */}
        <div className="relative aspect-[4/3] bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
          {cameraActive ? (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full object-cover ${
                  flipVideo ? '-scale-x-100' : ''
                }`}
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setFlipVideo((f) => !f)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-900/80 text-white hover:bg-slate-800 transition-colors"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  <span>{flipVideo ? 'Mirrored' : 'Unmirrored'}</span>
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md bg-white text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>Stop Camera</span>
                </button>
              </div>
            </>
          ) : (
            <div className="max-w-xs space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-slate-800 text-slate-200">
                <Camera className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-white">Live Hand Practice Mirror</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {errorMsg ??
                    'Turn on your local camera to compare your handshape side-by-side. Video stays private in your browser.'}
                </p>
              </div>
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#1D4ED8] text-white hover:bg-[#1E40AF] transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Enable Camera</span>
              </button>
            </div>
          )}
        </div>

        {/* Target Sign Reference Side */}
        <div className="relative aspect-[4/3] bg-[#0B1220]">
          <SignThumbnailCanvas pose={sign.pose} letter={sign.letter} mirrored={mirrored} />
          <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 text-xs font-medium text-slate-200">
            Target: Letter {sign.letter}
          </div>
        </div>
      </div>
    </div>
  );
};
