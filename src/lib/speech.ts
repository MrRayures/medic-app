const VOICES_TIMEOUT_MS = 1000;

function isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/** Resolves the available voices, or null when speech synthesis is not supported */
export function loadVoices(): Promise<SpeechSynthesisVoice[] | null> {
    if (!isSupported()) return Promise.resolve(null);
    const voices = speechSynthesis.getVoices();
    if (voices.length > 0) return Promise.resolve(voices);

    // Some browsers load voices asynchronously
    return new Promise((resolve) => {
        const done = (): void => resolve(speechSynthesis.getVoices());
        speechSynthesis.addEventListener('voiceschanged', done, { once: true });
        setTimeout(done, VOICES_TIMEOUT_MS);
    });
}

/** Reads a French instruction aloud, cancelling any speech in progress */
export function speak(text: string, voiceName?: string): void {
    if (!isSupported()) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.9;
    const voice = voiceName
        ? speechSynthesis.getVoices().find((v) => v.name === voiceName)
        : undefined;
    if (voice) utterance.voice = voice;
    speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
    if (isSupported()) speechSynthesis.cancel();
}
