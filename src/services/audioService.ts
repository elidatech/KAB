
class AudioService {
    private enabled: boolean = JSON.parse(localStorage.getItem('kuts_audio_enabled') ?? 'true');
    private synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;

    constructor() {
        // Persist setting
        localStorage.setItem('kuts_audio_enabled', JSON.stringify(this.enabled));
    }

    public isEnabled(): boolean {
        return this.enabled;
    }

    public setEnabled(enabled: boolean) {
        this.enabled = enabled;
        localStorage.setItem('kuts_audio_enabled', JSON.stringify(enabled));
        if (!enabled) {
            this.cancel();
        }
        window.dispatchEvent(new CustomEvent('kuts-audio-toggle', { detail: enabled }));
    }

    public speak(text: string) {
        if (!this.enabled || !this.synth) return;

        // Cancel any pending speech
        this.synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;

        // Try to find a nice English voice
        const voices = this.synth.getVoices();
        const preferredVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US'));
        if (preferredVoice) utterance.voice = preferredVoice;

        this.synth.speak(utterance);
    }

    public cancel() {
        if (this.synth) {
            this.synth.cancel();
        }
    }
}

export const audioService = new AudioService();
