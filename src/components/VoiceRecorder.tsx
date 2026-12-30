"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Play, Pause, Trash2 } from "lucide-react";

export function VoiceRecorder({ value, onChange }: { value?: string; onChange: (url?: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setRecording(false);
  };

  const startRecording = async () => {
    setError("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Voice recording isn't supported in this browser, but you can still add a song link and written letter.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size > 550_000) {
          setError("This recording is a little too large for a shareable link. Try keeping it under 30 seconds.");
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") onChange(reader.result);
        };
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 44) {
            stopRecording();
            return 45;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError("Microphone access was blocked. Allow microphone permission in your browser, or skip the voice note.");
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !value) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setError("Could not play this audio recording."));
    }
  };

  return (
    <div className="rounded-2xl border border-[#ebdad7] bg-[#fbf5f2] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#3a1e28]">Voice note from the heart <span className="font-normal text-[#927780]">(optional)</span></p>
          <p className="mt-0.5 text-xs text-[#8a6e78]">Up to 45 seconds. They&apos;ll hear it inside your envelope.</p>
        </div>
        {!value ? (
          <button type="button" onClick={recording ? stopRecording : startRecording} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-all ${recording ? "bg-[#b4233c] animate-pulse" : "bg-[#74223d] hover:bg-[#8e2c4c]"}`}>
            {recording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {recording ? `Stop recording · ${seconds}s` : "Record a voice note"}
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <audio ref={audioRef} src={value} onEnded={() => setPlaying(false)} className="hidden" />
            <button type="button" onClick={togglePlay} className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-3.5 py-2 text-xs font-semibold text-white"><Play className="h-3.5 w-3.5" /> {playing ? "Pause" : "Listen"}</button>
            <button type="button" onClick={() => onChange(undefined)} className="rounded-full border border-[#e1c8cd] bg-white p-2 text-[#9e415e] hover:bg-[#fcecef]" aria-label="Delete voice note"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        )}
      </div>
      {error && <p className="mt-2 text-xs text-[#a93850]">{error}</p>}
    </div>
  );
}
