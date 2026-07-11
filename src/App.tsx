import React, { useState, useEffect, useRef } from "react";
import {
  Camera,
  Upload,
  History,
  Sparkles,
  Trash2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Leaf,
  Sprout,
  Shield,
  FileText,
  Send,
  ChevronRight,
  Image as ImageIcon,
  Info,
  Layers,
  Bot,
  User,
  Copy,
  Check,
  Smartphone,
  Eye,
  HelpCircle,
} from "lucide-react";
import { Scan, ChatMessage } from "./types";
import { motion, AnimatePresence } from "motion/react";

// Pre-defined SVG leaf data URLs to let users test AgriLens AI immediately
const SAMPLE_HEALTHY_LEAF = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><rect width="100" height="100" fill="%23f1f5f9"/><path d="M50,15 C65,35 80,45 80,60 C80,75 68,85 50,85 C32,85 20,75 20,60 C20,45 35,35 50,15 Z" fill="%2322c55e" stroke="%2315803d" stroke-width="2"/><path d="M50,15 L50,85" stroke="%2315803d" stroke-width="1.5" stroke-dasharray="1 1"/><path d="M50,35 Q65,40 72,48" stroke="%2315803d" stroke-width="1" fill="none"/><path d="M50,45 Q65,50 75,60" stroke="%2315803d" stroke-width="1" fill="none"/><path d="M50,55 Q65,60 72,70" stroke="%2315803d" stroke-width="1" fill="none"/><path d="M50,35 Q35,40 28,48" stroke="%2315803d" stroke-width="1" fill="none"/><path d="M50,45 Q35,50 25,60" stroke="%2315803d" stroke-width="1" fill="none"/><path d="M50,55 Q35,60 28,70" stroke="%2315803d" stroke-width="1" fill="none"/><circle cx="50" cy="50" r="2" fill="%2315803d" opacity="0.3"/></svg>`;

const SAMPLE_DISEASED_TOMATO = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><rect width="100" height="100" fill="%23f1f5f9"/><path d="M50,15 C65,35 80,45 80,60 C80,75 68,85 50,85 C32,85 20,75 20,60 C20,45 35,35 50,15 Z" fill="%2384cc16" stroke="%234d7c0f" stroke-width="2"/><path d="M50,15 L50,85" stroke="%234d7c0f" stroke-width="1.5" stroke-dasharray="1 1"/><path d="M50,35 Q65,40 72,48" stroke="%234d7c0f" stroke-width="1" fill="none"/><path d="M50,45 Q65,50 75,60" stroke="%234d7c0f" stroke-width="1" fill="none"/><path d="M50,55 Q65,60 72,70" stroke="%234d7c0f" stroke-width="1" fill="none"/><path d="M50,35 Q35,40 28,48" stroke="%234d7c0f" stroke-width="1" fill="none"/><path d="M50,45 Q35,50 25,60" stroke="%234d7c0f" stroke-width="1" fill="none"/><path d="M50,55 Q35,60 28,70" stroke="%234d7c0f" stroke-width="1" fill="none"/><circle cx="35" cy="45" r="5" fill="%23b58900" opacity="0.8"/><circle cx="35" cy="45" r="3" fill="%234a3700"/><circle cx="35" cy="45" r="7" stroke="%23eab308" stroke-width="1.5" fill="none"/><circle cx="62" cy="55" r="4" fill="%23b58900" opacity="0.8"/><circle cx="62" cy="55" r="2.5" fill="%234a3700"/><circle cx="62" cy="55" r="5.5" stroke="%23eab308" stroke-width="1.5" fill="none"/><circle cx="48" cy="70" r="6" fill="%23b58900" opacity="0.8"/><circle cx="48" cy="70" r="4" fill="%234a3700"/><circle cx="48" cy="70" r="8" stroke="%23eab308" stroke-width="1.5" fill="none"/><path d="M22,55 Q20,62 18,68" stroke="%23ca8a04" stroke-width="2" fill="none"/><path d="M74,38 Q78,42 76,49" stroke="%23ca8a04" stroke-width="2" fill="none"/></svg>`;

const SAMPLE_MILDEW_ROSE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400"><rect width="100" height="100" fill="%23f1f5f9"/><path d="M50,15 C65,35 80,45 80,60 C80,75 68,85 50,85 C32,85 20,75 20,60 C20,45 35,35 50,15 Z" fill="%2316a34a" stroke="%2314532d" stroke-width="2"/><path d="M50,15 L50,85" stroke="%2314532d" stroke-width="1.5"/><path d="M50,35 Q65,40 72,48" stroke="%2314532d" stroke-width="1" fill="none"/><path d="M50,45 Q65,50 75,60" stroke="%2314532d" stroke-width="1" fill="none"/><path d="M50,55 Q65,60 72,70" stroke="%2314532d" stroke-width="1" fill="none"/><path d="M50,35 Q35,40 28,48" stroke="%2314532d" stroke-width="1" fill="none"/><path d="M50,45 Q35,50 25,60" stroke="%2314532d" stroke-width="1" fill="none"/><path d="M50,55 Q35,60 28,70" stroke="%2314532d" stroke-width="1" fill="none"/><ellipse cx="45" cy="38" rx="8" ry="4" fill="%23ffffff" opacity="0.75" filter="blur(1px)"/><ellipse cx="65" cy="52" rx="10" ry="6" fill="%23ffffff" opacity="0.8" filter="blur(1px)"/><ellipse cx="32" cy="65" rx="7" ry="4" fill="%23ffffff" opacity="0.7" filter="blur(1px)"/><ellipse cx="52" cy="72" rx="9" ry="5" fill="%23ffffff" opacity="0.75" filter="blur(1px)"/></svg>`;

export default function App() {
  // Scans history
  const [history, setHistory] = useState<Scan[]>([]);
  const [activeScan, setActiveScan] = useState<Scan | null>(null);

  // General app state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [unrecognizedError, setUnrecognizedError] = useState<string | null>(null);
  const [isLowQualityWarning, setIsLowQualityWarning] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Tab control inside results
  const [activeTab, setActiveTab] = useState<"remedies" | "report">("remedies");

  // Camera settings
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Interactive chat settings
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // File uploading states
  const [dragActive, setDragActive] = useState(false);

  // DOM Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch scan history on load
  useEffect(() => {
    fetchHistory();
  }, []);

  // Scroll chat to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/scans");
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        if (data.length > 0 && !activeScan) {
          setActiveScan(data[0]);
          initChatWithScan(data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  };

  const initChatWithScan = (scan: Scan) => {
    setChatMessages([
      {
        role: "assistant",
        content: `Hello! I'm AgriLens AI. I've analyzed this image of your **${
          scan.plantType
        }** and diagnosed it as **${
          scan.status === "Healthy" ? "Healthy (No Disease Detected)" : scan.diseaseName
        }**. You can see immediate organic, chemical, and preventative remedies in the panel above. 

How can I help you manage your plant health today? Ask me anything about this diagnosis, treatments, or plant care.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  };

  // -------------------------------------------------------------
  // CAMERA CONTROLS
  // -------------------------------------------------------------
  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    setUnrecognizedError(null);

    try {
      if (videoRef.current?.srcObject) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1080 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Error starting camera:", err);
      setCameraError(
        "Could not access camera. Please check permissions or upload a file instead."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const toggleCameraFacing = () => {
    const nextMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextMode);
    // Restart camera with new facingMode
    setTimeout(() => {
      startCamera();
    }, 100);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (context) {
      const size = Math.min(video.videoWidth, video.videoHeight);
      canvas.width = size;
      canvas.height = size;

      // Center crop the video square
      const sx = (video.videoWidth - size) / 2;
      const sy = (video.videoHeight - size) / 2;

      context.drawImage(video, sx, sy, size, size, 0, 0, size, size);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);

      stopCamera();
      analyzePlantImage(dataUrl);
    }
  };

  // -------------------------------------------------------------
  // FILE UPLOAD CONTROLS
  // -------------------------------------------------------------
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const processSelectedFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload an image file (PNG, JPG, or WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        analyzePlantImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // -------------------------------------------------------------
  // PATHOLOGY RECONNAISSANCE ENGINE
  // -------------------------------------------------------------
  const analyzePlantImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    setUnrecognizedError(null);
    setIsLowQualityWarning(false);

    const steps = [
      "Optimizing image vectors...",
      "Analyzing leaf venation patterns...",
      "Detecting pigment chlorosis & lesions...",
      "Scanning agricultural knowledge base...",
      "Generating diagnostic pathology report...",
    ];

    let currentStepIndex = 0;
    setLoadingStep(steps[currentStepIndex]);

    const stepInterval = setInterval(() => {
      if (currentStepIndex < steps.length - 1) {
        currentStepIndex++;
        setLoadingStep(steps[currentStepIndex]);
      }
    }, 1500);

    try {
      const response = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64Image }),
      });

      clearInterval(stepInterval);

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Pathology analysis endpoint failed");
      }

      const data = await response.json();

      if (!data.isPlant) {
        setUnrecognizedError(data.message);
        setIsAnalyzing(false);
        return;
      }

      if (data.isLowQuality) {
        setIsLowQualityWarning(true);
      }

      // Update scans list
      const updatedScan = data.scan;
      setHistory((prev) => [updatedScan, ...prev]);
      setActiveScan(updatedScan);
      initChatWithScan(updatedScan);
      setActiveTab("remedies");
    } catch (error: any) {
      clearInterval(stepInterval);
      console.error(error);
      setUnrecognizedError(
        error.message || "An unexpected network error occurred while connecting to AgriLens pathologist."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Load a scan from history
  const loadScan = (scan: Scan) => {
    setActiveScan(scan);
    initChatWithScan(scan);
    setUnrecognizedError(null);
    setIsLowQualityWarning(false);
    setActiveTab("remedies");
  };

  // Deletion controls
  const deleteScan = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to remove this scan from your history?")) return;

    try {
      const res = await fetch(`/api/scans/${id}`, { method: "DELETE" });
      if (res.ok) {
        const updated = history.filter((s) => s.id !== id);
        setHistory(updated);
        if (activeScan?.id === id) {
          if (updated.length > 0) {
            loadScan(updated[0]);
          } else {
            setActiveScan(null);
            setChatMessages([]);
          }
        }
      }
    } catch (err) {
      console.error("Failed to delete scan:", err);
    }
  };

  const clearAllHistory = async () => {
    if (!confirm("Are you sure you want to clear your entire diagnostics history? This cannot be undone.")) return;

    try {
      const res = await fetch("/api/scans", { method: "DELETE" });
      if (res.ok) {
        setHistory([]);
        setActiveScan(null);
        setChatMessages([]);
      }
    } catch (err) {
      console.error("Failed to clear history:", err);
    }
  };

  // -------------------------------------------------------------
  // CONSULTATIVE CHAT CONTROLS
  // -------------------------------------------------------------
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const originalInput = chatInput;
    setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          currentScan: activeScan,
        }),
      });

      if (!res.ok) throw new Error("Consultation API error");
      const data = await res.json();

      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (error) {
      console.error(error);
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm having trouble connecting to my knowledge base. Please check your network connection and try asking again.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!activeScan) return;
    navigator.clipboard.writeText(activeScan.rawMarkdown);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* 🌿 BRAND NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 h-20 px-4 md:px-8 flex items-center shrink-0 shadow-sm">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-emerald-600 rounded-none flex items-center justify-center rotate-45 shrink-0 shadow-xs">
              <div className="-rotate-45 text-white font-bold text-xl font-display">A</div>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-800">
                AgriLens <span className="text-emerald-600 font-extrabold">AI</span>
              </h1>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                Expert Plant Pathology & Agricultural Diagnosis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">System Status</span>
              <span className="text-sm font-medium text-emerald-600 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Neural Engine Active
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN LAB WORKSPACE GRID */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: SCANNER + HISTORY (4 COLS) */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          
          {/* PLANT DETECTOR PANEL */}
          <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center gap-2.5">
              <div className="w-1.5 h-5 bg-emerald-600 shrink-0"></div>
              <div>
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-emerald-600" /> Plant Diagnostics Hub
                </h2>
                <p className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mt-0.5">
                  Specimen Input Terminal
                </p>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-center">
              {/* Camera Interface */}
              {cameraActive ? (
                <div className="relative aspect-square w-full rounded-none bg-black border border-slate-800 overflow-hidden flex items-center justify-center">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                  />
                  {/* Targeting frame overlay */}
                  <div className="absolute inset-8 border border-dashed border-emerald-400/50 rounded-none pointer-events-none flex items-center justify-center">
                    <span className="text-[10px] text-emerald-400 bg-slate-900 px-3 py-1 rounded-none font-mono tracking-widest uppercase border border-emerald-500/30">
                      FRAME BOTANICAL LEAF
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-0 right-0 px-4 flex justify-between items-center z-10">
                    <button
                      onClick={toggleCameraFacing}
                      className="p-2.5 bg-slate-950 text-white rounded-none border border-slate-800 hover:bg-slate-900 transition-colors"
                      title="Flip Camera"
                    >
                      <Smartphone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={capturePhoto}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-none shadow-sm transition-colors flex items-center gap-1.5"
                      title="Capture Image"
                    >
                      <Camera className="w-4 h-4" /> Capture Scan
                    </button>
                    <button
                      onClick={stopCamera}
                      className="p-2.5 bg-red-700 text-white rounded-none hover:bg-red-800 transition-colors text-xs font-black uppercase tracking-wider px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                /* Drag & Drop Upload Zone */
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`relative aspect-square w-full rounded-none border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all ${
                    dragActive
                      ? "border-emerald-500 bg-slate-50"
                      : "border-slate-300 bg-slate-50/50 hover:bg-slate-50"
                  }`}
                >
                  <Upload className="w-10 h-10 text-slate-400 mb-3" />
                  <p className="text-xs font-black uppercase tracking-widest text-slate-700">
                    Drag & Drop Plant Specimen
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1 mb-4">
                    PNG, JPG, or WEBP up to 10MB
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2 w-full max-w-xs px-4">
                    <button
                      onClick={triggerFileInput}
                      className="flex-1 py-2 bg-white hover:bg-slate-100 border border-slate-300 rounded-none text-[10px] font-black uppercase tracking-widest text-slate-700 transition-all flex items-center justify-center gap-1.5"
                    >
                      <ImageIcon className="w-3.5 h-3.5" /> Browse
                    </button>
                    <button
                      onClick={startCamera}
                      className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 rounded-none text-[10px] font-black uppercase tracking-widest text-white transition-all flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" /> Camera
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              )}

              {/* Sample plants container to quickly test with genuine SVGs */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">
                  Benchmark Specimens (Quick Test)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => analyzePlantImage(SAMPLE_HEALTHY_LEAF)}
                    className="group flex flex-col items-center p-1.5 rounded-none border border-slate-200 hover:border-emerald-600 hover:bg-slate-50 transition-all text-center"
                  >
                    <div className="w-10 h-10 rounded-none bg-white overflow-hidden mb-1 flex items-center justify-center border border-slate-200 group-hover:border-slate-300 transition-colors">
                      <img src={SAMPLE_HEALTHY_LEAF} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-[9px] font-bold text-slate-600 truncate w-full uppercase tracking-tight">Healthy</span>
                  </button>
                  <button
                    onClick={() => analyzePlantImage(SAMPLE_DISEASED_TOMATO)}
                    className="group flex flex-col items-center p-1.5 rounded-none border border-slate-200 hover:border-amber-500 hover:bg-slate-50 transition-all text-center"
                  >
                    <div className="w-10 h-10 rounded-none bg-white overflow-hidden mb-1 flex items-center justify-center border border-slate-200 group-hover:border-slate-300 transition-colors">
                      <img src={SAMPLE_DISEASED_TOMATO} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-[9px] font-bold text-slate-600 truncate w-full uppercase tracking-tight">Tomato Blight</span>
                  </button>
                  <button
                    onClick={() => analyzePlantImage(SAMPLE_MILDEW_ROSE)}
                    className="group flex flex-col items-center p-1.5 rounded-none border border-slate-200 hover:border-rose-500 hover:bg-slate-50 transition-all text-center"
                  >
                    <div className="w-10 h-10 rounded-none bg-white overflow-hidden mb-1 flex items-center justify-center border border-slate-200 group-hover:border-slate-300 transition-colors">
                      <img src={SAMPLE_MILDEW_ROSE} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                    </div>
                    <span className="text-[9px] font-bold text-slate-600 truncate w-full uppercase tracking-tight">Mildew</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* SCANNING HISTORY LIST */}
          <div className="bg-white rounded-none border border-slate-200 shadow-sm flex flex-col flex-1 max-h-[380px] overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 bg-slate-900 shrink-0"></div>
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-500" /> Lab Scan Records
                </h2>
              </div>
              {history.length > 0 && (
                <button
                  onClick={clearAllHistory}
                  className="text-[10px] font-black uppercase tracking-wider text-red-600 hover:text-red-700 flex items-center gap-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {history.length === 0 ? (
                <div className="py-12 px-4 text-center text-slate-400 flex flex-col items-center justify-center">
                  <div className="w-8 h-8 rounded-none border border-slate-300 rotate-45 flex items-center justify-center mb-3 opacity-60">
                    <Leaf className="-rotate-45 w-4 h-4 text-slate-400" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">No History Available</p>
                  <p className="text-[10px] mt-1 font-semibold uppercase tracking-wider text-slate-400">Scan specimen to begin logging</p>
                </div>
              ) : (
                history.map((scan) => {
                  const isCurrent = activeScan?.id === scan.id;
                  const isHealthy = scan.status === "Healthy";
                  const date = new Date(scan.timestamp).toLocaleDateString([], {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <div
                      key={scan.id}
                      onClick={() => loadScan(scan)}
                      className={`p-3.5 flex items-center justify-between gap-2 cursor-pointer transition-all border-b border-slate-100 last:border-b-0 ${
                        isCurrent ? "bg-slate-100 border-l-4 border-emerald-600" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-none overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                          <img
                            src={scan.imageUrl}
                            alt="Scan Thumbnail"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black uppercase tracking-tight text-slate-800 truncate">
                            {scan.plantType}
                          </p>
                          <p className="text-[9px] font-bold text-slate-400 font-mono mt-0.5">{date}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <span
                              className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-none border ${
                                isHealthy
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                  : "bg-rose-100 text-rose-800 border-rose-200"
                              }`}
                            >
                              {scan.status}
                            </span>
                            {!isHealthy && (
                              <span className="text-[10px] text-slate-500 font-bold truncate max-w-[120px] font-mono">
                                {scan.diseaseName}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => deleteScan(scan.id, e)}
                        className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-slate-100 rounded-none transition-all"
                        title="Remove entry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: LAB RESULT OR WELCOME CANVAS (8 COLS) */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <canvas ref={canvasRef} className="hidden" />

          {/* ⏳ PATHOLOGY ANALYSIS LOADER */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-none border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center justify-center min-h-[500px]"
              >
                <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
                  {/* Rotating scanner squares */}
                  <div className="absolute inset-0 border-2 border-slate-200 rotate-45"></div>
                  <div className="absolute inset-2 border-2 border-emerald-500 border-t-transparent animate-spin"></div>
                  <div className="absolute inset-4 border border-dashed border-slate-300 -rotate-45"></div>
                  <Leaf className="w-8 h-8 text-emerald-600 animate-pulse absolute" />
                </div>

                <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">
                  Running Neural Pathology Diagnostics
                </h3>
                <p className="text-xs font-semibold text-slate-400 mt-2 uppercase tracking-wider max-w-sm">
                  Deconstructing plant morphology, pigments & foliage venation.
                </p>

                {/* Loading Step Tag */}
                <div className="mt-8 bg-slate-900 border border-slate-800 text-white rounded-none px-5 py-2.5 max-w-sm flex items-center gap-3 shadow-md">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest font-mono text-emerald-400">
                    {loadingStep}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 🌿 DIAGNOSTIC RESULTS FRAMEWORK */}
          {!isAnalyzing && activeScan ? (
            <div className="flex flex-col gap-6">
              
              {/* UNRECOGNIZED IMAGE OR WARNINGS */}
              {unrecognizedError && (
                <div className="bg-red-50 border-l-4 border-l-red-600 border border-red-200 rounded-none p-4 flex gap-3 text-sm text-red-700">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-600" />
                  <div>
                    <h4 className="font-black uppercase tracking-wider text-xs text-red-800">Diagnostics Flag</h4>
                    <p className="mt-1 text-xs text-red-600 font-medium">{unrecognizedError}</p>
                  </div>
                </div>
              )}

              {isLowQualityWarning && (
                <div className="bg-amber-50 border-l-4 border-l-amber-500 border border-amber-200 rounded-none p-4 flex gap-3 text-sm text-amber-700">
                  <Info className="w-5 h-5 flex-shrink-0 text-amber-600" />
                  <div>
                    <h4 className="font-black uppercase tracking-wider text-xs text-amber-800">Foliage Quality Alert</h4>
                    <p className="mt-1 text-xs text-amber-600 font-medium">
                      Specimen scan indicates sub-optimal exposure or lighting. Recommended to scan closer in bright, indirect sunlight.
                    </p>
                  </div>
                </div>
              )}

              {/* PRIMARY RESULTS DASHBOARD */}
              <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 md:p-8 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-900 rounded-none flex items-center justify-center rotate-45 shrink-0">
                      <Activity className="w-5 h-5 text-emerald-400 -rotate-45" />
                    </div>
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono block">
                        DIAGNOSTICS RECORD ACQUIRED
                      </span>
                      <h2 className="text-lg md:text-xl font-black uppercase tracking-tight text-slate-800 mt-0.5">
                        Specimen: <span className="text-emerald-600">{activeScan.plantType}</span>
                      </h2>
                    </div>
                  </div>

                  {/* Diagnostic status badges */}
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-xs font-black uppercase tracking-widest rounded-none border ${
                        activeScan.status === "Healthy"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : "bg-rose-100 text-rose-800 border-rose-200"
                      }`}
                    >
                      {activeScan.status}
                    </span>
                    <span className="px-3 py-1 bg-white border border-slate-200 text-xs font-mono font-bold text-slate-600">
                      CONFIDENCE: <strong className="font-black text-slate-900">{activeScan.confidence}</strong>
                    </span>
                  </div>
                </div>

                <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Photo panel (5 cols) */}
                  <div className="md:col-span-5 flex flex-col gap-4">
                    <div className="relative aspect-square w-full rounded-none overflow-hidden bg-slate-100 border border-slate-300 shadow-inner group">
                      <img
                        src={activeScan.imageUrl}
                        alt="Scanned specimen"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      {/* Geometric targeting frame overlay */}
                      <div className="absolute inset-4 border border-emerald-500/30 pointer-events-none">
                        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-emerald-500"></div>
                        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-emerald-500"></div>
                        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-emerald-500"></div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-emerald-500"></div>
                      </div>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-4 flex justify-between items-center text-white text-[11px]">
                        <span className="font-mono uppercase tracking-widest text-emerald-400">Target Specimen</span>
                        <span className="bg-emerald-600/90 px-2 py-0.5 rounded-none font-mono font-bold text-[9px] uppercase tracking-wider">
                          INDEX {activeScan.id.substring(5, 11).toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Symptoms observed capsule list */}
                    <div className="bg-slate-50 rounded-none p-4 border border-slate-200">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-1 h-3.5 bg-slate-900 shrink-0"></div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                          Observed Symptoms
                        </h4>
                      </div>
                      {activeScan.symptoms.length === 0 ? (
                        <p className="text-xs text-emerald-800 font-bold uppercase tracking-wide flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Vigorous and disease-free.
                        </p>
                      ) : (
                        <ul className="flex flex-wrap gap-1.5">
                          {activeScan.symptoms.map((sym, index) => (
                            <li
                              key={index}
                              className="bg-white border border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-700 px-2.5 py-1 rounded-none flex items-center gap-1.5"
                            >
                              <span className="w-1.5 h-1.5 bg-rose-500 shrink-0"></span> {sym}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Core Diagnostic reports (7 cols) */}
                  <div className="md:col-span-7 flex flex-col h-full gap-6">
                    
                    {/* Geometric Identity & Diagnosis panels */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      
                      {/* Identification card */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-1 h-4 bg-emerald-600"></div>
                          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-800">Plant Identification</h2>
                        </div>
                        <div className="p-4 bg-slate-50 border-l-4 border-emerald-600 space-y-2 rounded-none border border-slate-200 border-l-0">
                          <div className="flex justify-between text-xs items-center">
                            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Plant Type</span>
                            <span className="font-black text-slate-800 uppercase tracking-tight">{activeScan.plantType}</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Status</span>
                            <span className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-none ${
                              activeScan.status === "Healthy"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : "bg-rose-100 text-rose-800 border border-rose-200"
                            }`}>
                              {activeScan.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Diagnosis card */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-1 h-4 bg-amber-500"></div>
                          <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-800">Diagnosis</h2>
                        </div>
                        <div className="p-4 bg-slate-50 border-l-4 border-amber-500 space-y-2 rounded-none border border-slate-200 border-l-0">
                          <div className="flex justify-between text-xs items-center">
                            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Suspected pathogen</span>
                            <span className="font-black text-slate-800 truncate max-w-[150px] uppercase tracking-tight" title={activeScan.diseaseName || "None"}>
                              {activeScan.status === "Healthy" ? "None (Healthy)" : activeScan.diseaseName}
                            </span>
                          </div>
                          <div className="flex justify-between text-xs items-center">
                            <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Confidence</span>
                            <span className="font-mono font-black text-amber-600 uppercase text-[10px]">{activeScan.confidence} (High)</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Tab Selection */}
                    <div className="border-b border-slate-200">
                      <div className="flex gap-4">
                        <button
                          onClick={() => setActiveTab("remedies")}
                          className={`pb-2.5 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 px-2 cursor-pointer ${
                            activeTab === "remedies"
                              ? "border-emerald-600 text-emerald-700"
                              : "border-transparent text-slate-400 hover:text-slate-600"
                          }`}
                        >
                          <Sprout className="w-3.5 h-3.5" /> Action Plan
                        </button>
                        <button
                          onClick={() => setActiveTab("report")}
                          className={`pb-2.5 text-[10px] font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-1.5 px-2 cursor-pointer ${
                            activeTab === "report"
                              ? "border-emerald-600 text-emerald-700"
                              : "border-transparent text-slate-400 hover:text-slate-600"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" /> Pathology Report
                        </button>
                      </div>
                    </div>

                    <div className="flex-1">
                      {activeTab === "remedies" ? (
                        /* Remedies Grid - Dark, Structured Geometric Style */
                        <div className="flex flex-col gap-4">
                          {activeScan.status === "Diseased" && (
                            <div className="bg-amber-50 border-l-4 border-amber-500 border border-amber-200/60 rounded-none p-3.5 text-xs text-amber-900 font-semibold uppercase tracking-wider">
                              <strong>Primary pathology alert:</strong> Suspected case of{" "}
                              <span className="underline decoration-amber-500 decoration-2 font-black">
                                {activeScan.diseaseName}
                              </span>
                              . Ensure isolation or immediate botanical sanitation.
                            </div>
                          )}

                          <div className="bg-slate-900 text-white p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden rounded-none shadow-md">
                            <div className="absolute top-0 right-0 p-2 text-[60px] font-black opacity-[0.03] pointer-events-none select-none">PLAN</div>
                            
                            <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-800 pb-4 md:pb-0 md:pr-4 last:border-0">
                              <h3 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-400"></span> Organic Remedy
                              </h3>
                              <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                                {activeScan.organicRemedy || "No organic remedies specified. Maintain optimal soil drainage and moisture."}
                              </p>
                            </div>

                            <div className="space-y-2 border-b md:border-b-0 md:border-r border-slate-800 pb-4 md:pb-0 md:pr-4 last:border-0">
                              <h3 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-400"></span> Chemical Remedy
                              </h3>
                              <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                                {activeScan.chemicalRemedy || "No specific chemical control required. Focus on mechanical maintenance."}
                              </p>
                            </div>

                            <div className="space-y-2 last:border-0">
                              <h3 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-emerald-400"></span> Prevention Plan
                              </h3>
                              <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                                {activeScan.prevention || "Clean your garden tools after pruning, avoid overhead irrigation, and prune lower leaves."}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* RAW Markdown Report Container */
                        <div className="flex flex-col h-full gap-3">
                          <div className="flex justify-between items-center bg-slate-100 rounded-none px-4 py-2.5 border border-slate-200">
                            <span className="text-[10px] font-black text-slate-500 font-mono uppercase tracking-wider">
                              DIAGNOSTICS MARKDOWN LOG
                            </span>
                            <button
                              onClick={copyToClipboard}
                              className="text-[10px] font-black uppercase tracking-widest text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition-all cursor-pointer"
                            >
                              {copiedReport ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" /> Copy Log
                                </>
                              )}
                            </button>
                          </div>
                          <div className="bg-slate-900 text-emerald-400 font-mono text-xs p-5 rounded-none overflow-auto max-h-[300px] border border-slate-800 leading-relaxed whitespace-pre-wrap select-all shadow-inner">
                            {activeScan.rawMarkdown}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* INTERACTIVE EXPERT CONSULTATION BOARD */}
              <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[420px]">
                <div className="p-4 md:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-slate-900 text-white flex items-center justify-center shrink-0 rotate-45 shadow-xs">
                      <Bot className="w-4 h-4 -rotate-45" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">
                        Consult AgriLens Pathologist
                      </h3>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider mt-0.5">
                        Interactive Guidance System
                      </p>
                    </div>
                  </div>

                  <HelpCircle className="w-4 h-4 text-slate-400" />
                </div>

                {/* Chat Message feed */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/30">
                  {chatMessages.map((msg, index) => {
                    const isAi = msg.role === "assistant";
                    return (
                      <div
                        key={index}
                        className={`flex gap-3 max-w-[85%] ${isAi ? "" : "ml-auto flex-row-reverse"}`}
                      >
                        <div
                          className={`w-8 h-8 rounded-none flex items-center justify-center shrink-0 border shadow-xs ${
                            isAi ? "bg-emerald-600 text-white border-emerald-500" : "bg-slate-200 text-slate-700 border-slate-300"
                          }`}
                        >
                          {isAi ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4 h-4" />}
                        </div>
                        <div>
                          <div
                            className={`p-3.5 rounded-none text-xs md:text-sm leading-relaxed border ${
                              isAi
                                ? "bg-white text-slate-700 border-slate-200"
                                : "bg-slate-900 text-white border-slate-950"
                            }`}
                          >
                            <p className="whitespace-pre-line">{msg.content}</p>
                          </div>
                          <span
                            className={`text-[9px] font-bold text-slate-400 mt-1 block uppercase tracking-wider ${
                              isAi ? "text-left" : "text-right"
                            }`}
                          >
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing / loading indicator */}
                  {isChatLoading && (
                    <div className="flex gap-3 max-w-[85%]">
                      <div className="w-8 h-8 rounded-none bg-emerald-600 text-white flex items-center justify-center shrink-0 border border-emerald-500">
                        <Bot className="w-4.5 h-4.5" />
                      </div>
                      <div className="bg-white border border-slate-200 p-3.5 rounded-none text-xs md:text-sm text-slate-400 flex items-center gap-1.5 shadow-xs">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider">Pathologist writing...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                {/* Quick pre-filled consultation suggestion questions */}
                <div className="p-2 border-t border-slate-200 bg-white overflow-x-auto whitespace-nowrap flex gap-2">
                  <button
                    onClick={() => setChatInput("Is this disease likely to spread to neighboring plants?")}
                    className="py-1 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-none text-[10px] font-black uppercase tracking-wider text-slate-600 transition-all inline-block cursor-pointer"
                  >
                    🌱 highly contagious?
                  </button>
                  <button
                    onClick={() => setChatInput("Are there any natural soil additives to strengthen plant defense?")}
                    className="py-1 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-none text-[10px] font-black uppercase tracking-wider text-slate-600 transition-all inline-block cursor-pointer"
                  >
                    🧪 soil additives?
                  </button>
                  <button
                    onClick={() => setChatInput("Is it safe to eat the remaining healthy fruit or foliage from this plant?")}
                    className="py-1 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-none text-[10px] font-black uppercase tracking-wider text-slate-600 transition-all inline-block cursor-pointer"
                  >
                    🍎 Safe fruit?
                  </button>
                </div>

                {/* Chat input box */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-3 border-t border-slate-200 bg-white flex gap-2 items-center"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Inquire follow-up treatments or diagnostics..."
                    className="flex-1 border border-slate-200 focus:border-emerald-600 outline-none rounded-none px-4 py-2.5 text-xs text-slate-700 bg-slate-50/50"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isChatLoading}
                    className="p-3 bg-slate-900 text-white rounded-none hover:bg-slate-800 active:scale-95 disabled:opacity-40 disabled:scale-100 transition-all shrink-0 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

            </div>
          ) : (
            /* WELCOME DISPLAY LAB SHEET */
            <div className="bg-white rounded-none border border-slate-200 shadow-sm overflow-hidden p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
              {unrecognizedError && (
                <div className="w-full max-w-lg mb-8 bg-red-50 border-l-4 border-l-red-600 border border-red-200 rounded-none p-4 flex gap-3 text-sm text-red-700 text-left">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-600" />
                  <div>
                    <h4 className="font-black uppercase tracking-wider text-xs">Specimen Unrecognized</h4>
                    <p className="mt-1 text-xs text-red-600 leading-relaxed font-semibold">{unrecognizedError}</p>
                  </div>
                </div>
              )}

              <div className="w-16 h-16 bg-slate-50 flex items-center justify-center text-emerald-600 mb-8 border border-slate-200 rotate-45 shrink-0 relative">
                <div className="-rotate-45">
                  <Sprout className="w-8 h-8 animate-pulse text-emerald-600" />
                </div>
              </div>

              <h2 className="text-lg md:text-xl font-black uppercase tracking-widest text-slate-800">
                AgriLens AI Pathology Lab
              </h2>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2 max-w-md leading-relaxed">
                Foliar Recognition & Agricultural Intelligence Terminal
              </p>
              <p className="text-xs text-slate-500 max-w-md mt-4 leading-relaxed font-medium">
                Submit a photograph or capture a live sample of crop leaves or stems. AgriLens AI analyzes specimen venation, spots, and lesions to prescribe targeted actions.
              </p>

              {/* Instructions list */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-xl mt-10 text-left">
                <div className="p-4 bg-slate-50 rounded-none border border-slate-200 border-t-4 border-t-emerald-600 flex flex-col justify-between">
                  <div>
                    <div className="w-6 h-6 bg-slate-900 text-white flex items-center justify-center font-bold text-[10px] mb-3">1</div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-800">Submit Plant Photo</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-semibold">Capture leaf or stem clearly in bright, natural daylight.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-none border border-slate-200 border-t-4 border-t-amber-500 flex flex-col justify-between">
                  <div>
                    <div className="w-6 h-6 bg-slate-900 text-white flex items-center justify-center font-bold text-[10px] mb-3">2</div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-800">Receive Diagnostics</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-semibold">AI examines symptoms, assessing overall crop health and safety.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-none border border-slate-200 border-t-4 border-t-slate-900 flex flex-col justify-between">
                  <div>
                    <div className="w-6 h-6 bg-slate-900 text-white flex items-center justify-center font-bold text-[10px] mb-3">3</div>
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-800">Heal & Protect</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 font-semibold">Apply immediate organic treatments or standard chemical remedies.</p>
                </div>
              </div>
            </div>
          )}

        </section>

      </main>

      {/* FOOTER ACCENTS */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-5 px-8 text-xs text-slate-400 font-semibold tracking-wider uppercase">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[10px]">AgriLens AI Pathology Lab v1.2 — Local Storage Active</span>
          <span className="flex items-center gap-1 text-[10px]">
            Powered by <strong className="text-emerald-600 font-black">Gemini 3.5 Flash</strong> Neural Engine
          </span>
        </div>
      </footer>
    </div>
  );
}
