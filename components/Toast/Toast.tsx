"use client";
import { CheckCircle2, AlertCircle, Clock, Info, ExternalLink, X, Terminal } from "lucide-react";
import React, { useEffect, useState } from "react";
import { ToastType } from "./ToastProvider";

interface ToastProps {
  toast: ToastType;
  onClose: () => void;
}

const Toast = ({ toast, onClose }: ToastProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 10);
  }, []);

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev - 100 / (toast.duration! / 100);
          return newProgress > 0 ? newProgress : 0;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [toast.duration]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const typeConfig = {
    success: {
      accentColor: "#CCFF00",
      textColor: "text-[#CCFF00]",
      borderColor: "border-[#CCFF00]/30",
      icon: <CheckCircle2 className="w-4 h-4" />,
      label: "SUCCESS",
    },
    error: {
      accentColor: "#FF4444",
      textColor: "text-[#FF4444]",
      borderColor: "border-[#FF4444]/30",
      icon: <AlertCircle className="w-4 h-4" />,
      label: "ERROR",
    },
    pending: {
      accentColor: "#4CA2FF",
      textColor: "text-[#4CA2FF]",
      borderColor: "border-[#4CA2FF]/30",
      icon: <Clock className="w-4 h-4 animate-pulse" />,
      label: "PENDING",
    },
    info: {
      accentColor: "#4CA2FF",
      textColor: "text-[#4CA2FF]",
      borderColor: "border-[#4CA2FF]/30",
      icon: <Info className="w-4 h-4" />,
      label: "INFO",
    },
  };

  const config = typeConfig[toast.type];

  const getExplorerUrl = (txHash: string) => {
    return `https://suiscan.xyz/testnet/tx/${txHash}`;
  };

  return (
    <div
      className={`relative bg-[#05050A]/95 backdrop-blur-xl border ${config.borderColor} shadow-[0_0_20px_-5px_${config.accentColor}] overflow-hidden transition-all duration-300 transform ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
      style={{
        boxShadow: `0 0 20px -5px ${config.accentColor}40`,
      }}
    >
      {/* Grid Texture */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

      {/* Progress Bar */}
      {toast.duration && toast.duration > 0 && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
          <div
            className="h-full transition-all duration-100 ease-linear"
            style={{
              width: `${progress}%`,
              backgroundColor: config.accentColor,
              boxShadow: `0 0 10px ${config.accentColor}`,
            }}
          ></div>
        </div>
      )}

      <div className="relative p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className={`${config.textColor}`}>{config.icon}</div>
            <span className={`font-mono text-[10px] font-bold tracking-widest ${config.textColor}`}>[ {config.label} ]</span>
          </div>
          <button onClick={handleClose} className="text-gray-500 hover:text-white transition-colors" aria-label="Close notification">
            <X className="w-3 h-3" />
          </button>
        </div>

        {/* Content */}
        <div className="pl-6">
          <p className="font-mono text-xs text-gray-300 leading-relaxed mb-2">{toast.message}</p>

          {toast.txHash && (
            <a href={getExplorerUrl(toast.txHash)} target="_blank" rel="noopener noreferrer" className={`font-mono text-[10px] ${config.textColor} hover:underline flex items-center gap-1 group`}>
              <Terminal className="w-3 h-3" />
              VIEW_ON_EXPLORER
              <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </a>
          )}

          {/* Pending animation */}
          {toast.type === "pending" && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: config.accentColor, animationDelay: "0ms" }}></div>
                <div className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: config.accentColor, animationDelay: "150ms" }}></div>
                <div className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: config.accentColor, animationDelay: "300ms" }}></div>
              </div>
              <span className="font-mono text-[10px] text-gray-500 animate-pulse">PROCESSING...</span>
            </div>
          )}
        </div>
      </div>

      {/* Left accent border */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[2px]"
        style={{
          backgroundColor: config.accentColor,
          boxShadow: `0 0 10px ${config.accentColor}`,
        }}
      ></div>
    </div>
  );
};

export default Toast;
