import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechAudioMetrics = { volume: number; low: number; mid: number; high: number };

type LiveState = "idle" | "connecting" | "listening" | "speaking" | "error";
type GeminiLiveServerMessage = {
  setupComplete?: unknown;
  error?: { message?: string; code?: number; status?: string };
  serverContent?: {
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> };
    turnComplete?: boolean;
    interrupted?: boolean;
  };
};

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function downsampleTo16k(input: Float32Array, inputRate: number) {
  if (inputRate === 16000) return input;
  const ratio = inputRate / 16000;
  const output = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < output.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(Math.floor((i + 1) * ratio), input.length);
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    output[i] = sum / Math.max(end - start, 1);
  }
  return output;
}

function pcm16Base64(samples: Float32Array) {
  const buffer = new ArrayBuffer(samples.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true);
  }
  return bytesToBase64(new Uint8Array(buffer));
}

async function websocketFrameToText(data: string | Blob | ArrayBuffer) {
  if (typeof data === "string") return data;
  if (data instanceof Blob) return data.text();
  return new TextDecoder().decode(data);
}

export function useGeminiLiveInterview(sessionId: string | undefined, questionIndex: number, questionText: string | undefined) {
  const [state, setState] = useState<LiveState>("idle");
  const [candidateTranscript, setCandidateTranscript] = useState("");
  const [interviewerTranscript, setInterviewerTranscript] = useState("");
  const [currentInterviewerText, setCurrentInterviewerText] = useState("");
  const [error, setError] = useState("");
  const [clarifying, setClarifying] = useState(false);
  const clarifyingRef = useRef(false);
  const repeatReadyRef = useRef(false);
  const setClarificationMode = useCallback((enabled: boolean) => {
    clarifyingRef.current = enabled;
    setClarifying(enabled);
  }, []);
  const socketRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextPlayTimeRef = useRef(0);
  const transcriptRef = useRef("");
  const activeRef = useRef(false);
  const generationRef = useRef(0);
  const tokenAbortRef = useRef<AbortController | null>(null);
  const playbackRef = useRef(new Set<AudioBufferSourceNode>());
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const clearPlayback = useCallback(() => {
    for (const source of playbackRef.current) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    playbackRef.current.clear();
    nextPlayTimeRef.current = 0;
  }, []);

  const stop = useCallback(() => {
    activeRef.current = false;
    repeatReadyRef.current = false;
    generationRef.current += 1;
    tokenAbortRef.current?.abort();
    tokenAbortRef.current = null;
    clearPlayback();
    if (processorRef.current) processorRef.current.onaudioprocess = null;
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (socketRef.current) {
      socketRef.current.onopen = null;
      socketRef.current.onmessage = null;
      socketRef.current.onerror = null;
      socketRef.current.onclose = null;
      socketRef.current.close();
    }
    void contextRef.current?.close().catch(() => {});
    processorRef.current = null;
    sourceRef.current = null;
    streamRef.current = null;
    socketRef.current = null;
    contextRef.current = null;
    analyserRef.current?.disconnect();
    analyserRef.current = null;
    freqDataRef.current = null;
    setState("idle");
    setCurrentInterviewerText("");
    setClarificationMode(false);
  }, [clearPlayback, setClarificationMode]);

  const start = useCallback(async () => {
    if (!sessionId || !questionText || activeRef.current) return;
    // Reserve the connection before the first await, including permission/token waits.
    activeRef.current = true;
    repeatReadyRef.current = false;
    const generation = ++generationRef.current;
    const isCurrent = () => activeRef.current && generationRef.current === generation;
    const abort = new AbortController();
    tokenAbortRef.current = abort;
    const fail = (message: string) => {
      if (!isCurrent()) return;
      stop();
      setError(message);
      setState("error");
    };
    setError("");
    setInterviewerTranscript("");
    setCurrentInterviewerText("");
    setState("connecting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (!isCurrent()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const tokenResponse = await fetch(`/api/interviews/${sessionId}/live-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionIndex, questionText }),
        signal: abort.signal,
      });
      const tokenData = await tokenResponse.json();
      if (!isCurrent()) return;
      if (!tokenResponse.ok) throw new Error(tokenData.error || "Unable to connect to Gemini Live.");

      if (tokenData.questionIndex !== questionIndex || tokenData.questionText !== questionText) {
        throw new Error("Question is out of sync. Please reload the page to continue.");
      }

      const audioContext = new AudioContext();
      contextRef.current = audioContext;
      await audioContext.resume();
      if (!isCurrent()) return;
      let analyser: AnalyserNode | null = null;
      if (typeof audioContext.createAnalyser === "function") {
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.45;
        analyser.connect(audioContext.destination);
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);
      }
      const socket = new WebSocket(`wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=${encodeURIComponent(tokenData.token)}`);
      socket.binaryType = "arraybuffer";
      socketRef.current = socket;

      socket.onopen = () => {
        if (!isCurrent()) return;
        socket.send(JSON.stringify({ setup: { model: tokenData.model } }));
      };
      let setupReceived = false;
      let newOutputTurn = true;
      let modelTurnActive = true;
      let micReadyAt = Infinity;
      const finishPlayback = () => {
        if (!isCurrent() || modelTurnActive || playbackRef.current.size) return;
        // Leave a short tail so room/speaker echo is not captured as a new answer.
        micReadyAt = audioContext.currentTime + 0.25;
        repeatReadyRef.current = true;
        setState("listening");
        if (clarifyingRef.current) {
          setClarificationMode(false);
        }
      };
      const beginMicInput = () => {
        const input = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        sourceRef.current = input;
        processorRef.current = processor;
        processor.onaudioprocess = (audioEvent) => {
          audioEvent.outputBuffer.getChannelData(0).fill(0);
          if (!isCurrent() || socket.readyState !== WebSocket.OPEN) return;
          const samples = downsampleTo16k(audioEvent.inputBuffer.getChannelData(0), audioContext.sampleRate);
          // Keep the input clock/VAD running with silence while the interviewer speaks or clarifies.
          if (modelTurnActive || playbackRef.current.size || audioContext.currentTime < micReadyAt || clarifyingRef.current) samples.fill(0);
          socket.send(JSON.stringify({ realtimeInput: { audio: { data: pcm16Base64(samples), mimeType: "audio/pcm;rate=16000" } } }));
        };
        input.connect(processor);
        processor.connect(audioContext.destination);
      };

      socket.onmessage = async (event) => {
        let message: GeminiLiveServerMessage;
        try {
          message = JSON.parse(await websocketFrameToText(event.data)) as GeminiLiveServerMessage;
        } catch (cause) {
          console.error("Could not decode Gemini Live WebSocket frame", cause);
          fail("Gemini Live sent an unreadable response. Please try reconnecting.");
          return;
        }
        if (!isCurrent()) return;
        if (message.error) {
          const detail = message.error.message || message.error.status || "Error from Gemini Live.";
          console.error("Gemini Live server error", { code: message.error.code, detail });
          fail(`Gemini Live: ${detail}`);
          return;
        }
        if (message.setupComplete && !setupReceived) {
          setupReceived = true;
          beginMicInput();
          socket.send(JSON.stringify({
            clientContent: {
              turns: [{ role: "user", parts: [{ text: `Read this interviewer script verbatim exactly once, then wait for my answer. Do not add any other question or introduction: ${JSON.stringify(tokenData.spokenText || tokenData.questionText)}` }] }],
              turnComplete: true,
            },
          }));
        }

        const serverContent = message.serverContent;
        if (serverContent?.interrupted) {
          newOutputTurn = true;
          clearPlayback();
          modelTurnActive = false;
          finishPlayback();
        }
        if (serverContent?.modelTurn && !serverContent.interrupted) {
          repeatReadyRef.current = false;
          modelTurnActive = true;
          micReadyAt = Infinity;
        }
        if (serverContent?.inputTranscription?.text && !clarifyingRef.current) {
          const next = `${transcriptRef.current}${serverContent.inputTranscription.text}`;
          transcriptRef.current = next;
          setCandidateTranscript(next);
        }
        const outputText = serverContent?.outputTranscription?.text;
        if (outputText && !serverContent?.interrupted) {
          const startsTurn = newOutputTurn;
          newOutputTurn = false;
          setCurrentInterviewerText((previous) => startsTurn ? outputText : previous + outputText);
          setInterviewerTranscript((previous) => previous + (startsTurn && previous ? "\n\n" : "") + outputText);
        }
        const parts = serverContent?.interrupted ? [] : serverContent?.modelTurn?.parts || [];
        for (const part of parts) {
          if (!part.inlineData?.data || !part.inlineData.mimeType?.startsWith("audio/pcm")) continue;
          const raw = atob(part.inlineData.data);
          const samples = new Float32Array(Math.floor(raw.length / 2));
          const view = new DataView(Uint8Array.from(raw, (character) => character.charCodeAt(0)).buffer);
          for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32768;
          const buffer = audioContext.createBuffer(1, samples.length, 24000);
          buffer.copyToChannel(samples, 0);
          const source = audioContext.createBufferSource();
          source.buffer = buffer;
          source.connect(analyserRef.current ?? audioContext.destination);
          const startAt = Math.max(audioContext.currentTime, nextPlayTimeRef.current);
          playbackRef.current.add(source);
          source.start(startAt);
          nextPlayTimeRef.current = startAt + buffer.duration;
          setState("speaking");
          source.onended = () => {
            source.disconnect();
            if (!isCurrent()) return;
            playbackRef.current.delete(source);
            finishPlayback();
          };
        }
        if (serverContent?.turnComplete) {
          newOutputTurn = true;
          modelTurnActive = false;
          finishPlayback();
        }
      };
      socket.onerror = () => fail("Gemini Live connection error. Please try again.");
      socket.onclose = () => fail("Gemini Live disconnected.");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Unable to start voice conversation.";
      fail(message);
    }
  }, [sessionId, questionIndex, questionText, stop, clearPlayback, setClarificationMode]);

  const repeatQuestion = useCallback((customText?: string) => {
    const textToRead = customText || questionText;
    if (!textToRead || clarifyingRef.current) return;
    // Reserve synchronously: multiple clicks can arrive before React re-renders.
    if (activeRef.current && !repeatReadyRef.current) return;
    repeatReadyRef.current = false;

    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      clearPlayback();
      setClarificationMode(true);
      setState("speaking");
      socketRef.current.send(JSON.stringify({
        clientContent: {
          turns: [{
            role: "user",
            parts: [{
              text: `The candidate requested: "もう一度質問をお願いします" (Please repeat the question). Repeat the exact interviewer question clearly verbatim now, with no other intro: ${JSON.stringify(textToRead)}`
            }]
          }],
          turnComplete: true,
        }
      }));
    } else {
      setClarificationMode(true);
      void start();
    }
  }, [questionText, clearPlayback, start, setClarificationMode]);

  const getSpeechMetrics = useCallback((): SpeechAudioMetrics => {
    const analyser = analyserRef.current;
    const data = freqDataRef.current;
    if (!analyser || !data || playbackRef.current.size === 0) {
      return { volume: 0, low: 0, mid: 0, high: 0 };
    }
    analyser.getByteFrequencyData(data);
    const binHz = (analyser.context?.sampleRate || 48000) / analyser.fftSize;
    const avgBand = (minHz: number, maxHz: number) => {
      const start = Math.max(1, Math.floor(minHz / binHz));
      const end = Math.min(data.length - 1, Math.ceil(maxHz / binHz));
      if (end < start) return 0;
      let sum = 0;
      for (let i = start; i <= end; i++) sum += data[i];
      return sum / ((end - start + 1) * 255);
    };
    const low = avgBand(100, 450);
    const mid = avgBand(450, 1600);
    const high = avgBand(1600, 4200);
    const volume = Math.min(1, low * 0.45 + mid * 0.4 + high * 0.15);
    return { volume, low, mid, high };
  }, []);

  useEffect(() => stop, [sessionId, questionIndex, questionText, stop]);

  return { state, candidateTranscript, interviewerTranscript, currentInterviewerText, error, start, stop, clarifying, setClarificationMode, repeatQuestion, getSpeechMetrics };
}
