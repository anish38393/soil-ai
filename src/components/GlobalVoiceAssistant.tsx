import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2, Volume2, X } from "lucide-react";
import { toast } from "sonner";

// Type definitions for Web Speech API
interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message: string;
}

interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
    length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    isFinal: boolean;
    length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    abort(): void;
    onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
    onend: ((this: SpeechRecognition, ev: Event) => void) | null;
    onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
}

interface Window {
    SpeechRecognition?: { new(): SpeechRecognition };
    webkitSpeechRecognition?: { new(): SpeechRecognition };
}

interface GlobalVoiceAssistantProps {
    context?: unknown;
    onAction?: (action: { type: string; payload: unknown }) => void;
}

const LANGUAGES = [
    { code: 'en-US', label: 'English' },
    { code: 'kn-IN', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'te-IN', label: 'తెలుగు (Telugu)' },
    { code: 'ta-IN', label: 'தமிழ் (Tamil)' },
];

export default function GlobalVoiceAssistant({ context, onAction }: GlobalVoiceAssistantProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [language, setLanguage] = useState('en-US');
    const [lastResponse, setLastResponse] = useState<string | null>(null);

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const synthRef = useRef<SpeechSynthesis | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            synthRef.current = window.speechSynthesis;
        }

        const windowWithSpeech = window as unknown as Window;
        const SpeechRecognitionAPI = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;

        if (SpeechRecognitionAPI) {
            const recognition = new SpeechRecognitionAPI();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = language;

            recognition.onresult = async (event: SpeechRecognitionEvent) => {
                const current = event.resultIndex;
                const transcript = event.results[current][0].transcript;

                setIsListening(false);
                setIsProcessing(true);

                try {
                    const response = await fetch('http://localhost:5000/api/chat', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ transcript, context }),
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }

                    const parsedData = await response.json();

                    if (parsedData.action && onAction) {
                        onAction(parsedData.action);
                    }

                    if (parsedData.spoken_response) {
                        setLastResponse(parsedData.spoken_response);
                        speakResponse(parsedData.spoken_response);
                    }

                } catch (error) {
                    console.error("Error processing voice chat:", error);
                    toast.error("Failed to process conversation.");
                } finally {
                    setIsProcessing(false);
                }
            };

            recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
                setIsListening(false);
                if (event.error !== 'no-speech') {
                    toast.error(`Microphone error: ${event.error}.`);
                }
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognition;
        } else {
            console.warn("Speech Recognition API is not supported in this browser.");
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.abort();
            }
            if (synthRef.current) {
                synthRef.current.cancel();
            }
        };
    }, [context, language, onAction]);

    const speakResponse = (text: string) => {
        if (!synthRef.current) return;

        // Cancel any ongoing speech
        synthRef.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        synthRef.current.speak(utterance);
    };

    const toggleListening = () => {
        if (!recognitionRef.current) {
            toast.error("Speech recognition is not supported in your browser.");
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
        } else {
            // Stop TTS if speaking
            if (synthRef.current && isSpeaking) {
                synthRef.current.cancel();
                setIsSpeaking(false);
            }
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error("Could not start speech recognition:", e);
            }
        }
    };

    if (!recognitionRef.current) {
        return null;
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
            {/* Popout menu when open */}
            {isOpen && (
                <div className="bg-card border shadow-xl rounded-xl p-4 w-72 flex flex-col gap-4 animate-in slide-in-from-bottom-5 pointer-events-auto">
                    <div className="flex justify-between items-center">
                        <h3 className="font-semibold flex items-center gap-2">
                            <Mic className="w-4 h-4 text-primary" />
                            Voice Assistant
                        </h3>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsOpen(false)}>
                            <X className="w-4 h-4" />
                        </Button>
                    </div>

                    <div className="space-y-4">
                        <select
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                            disabled={isListening || isProcessing || isSpeaking}
                            className="w-full flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {LANGUAGES.map(lang => (
                                <option key={lang.code} value={lang.code}>{lang.label}</option>
                            ))}
                        </select>

                        <Button
                            onClick={toggleListening}
                            disabled={isProcessing || isSpeaking}
                            className={`w-full relative overflow-hidden transition-all duration-300 ${isListening ? 'bg-destructive hover:bg-destructive/90 animate-pulse' : ''}`}
                            size="lg"
                        >
                            {isProcessing ? (
                                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Thinking...</>
                            ) : isListening ? (
                                <><MicOff className="mr-2 h-5 w-5" /> Stop Listening</>
                            ) : isSpeaking ? (
                                <><Volume2 className="mr-2 h-5 w-5 animate-pulse" /> Speaking...</>
                            ) : (
                                <><Mic className="mr-2 h-5 w-5" /> Tap to Speak</>
                            )}
                        </Button>

                        {lastResponse && !isProcessing && !isListening && (
                            <div className="text-sm bg-muted/50 p-3 rounded-lg border">
                                <p className="text-muted-foreground mb-1 text-xs font-semibold">Assistant said:</p>
                                <p>"{lastResponse}"</p>
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground text-center">
                            Ask for crop advice, fertilizer tips, input soil data, or ask about the weather!
                        </p>
                    </div>
                </div>
            )}

            {/* FAB Button */}
            {!isOpen && (
                <Button
                    size="icon"
                    onClick={() => setIsOpen(true)}
                    className="h-14 w-14 rounded-full shadow-2xl hover:scale-105 transition-transform bg-primary text-primary-foreground pointer-events-auto flex items-center justify-center relative group"
                >
                    <Mic className="h-6 w-6" />
                    <span className="sr-only">Open Voice Assistant</span>
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                    </span>
                    <div className="absolute right-full mr-4 bg-black text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Talk to AgriSoil
                    </div>
                </Button>
            )}
        </div>
    );
}
