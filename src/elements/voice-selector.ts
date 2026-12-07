import { initDB, getSettings, saveSettings } from '../data/db';

class VoiceSelector extends HTMLElement {
    private voices: SpeechSynthesisVoice[] = [];
    private savedVoice = '';

    async connectedCallback(): Promise<void> {
        if (!('speechSynthesis' in window)) {
            this.innerHTML =
                '<p class="text-sm text-muted">Synthèse vocale non disponible sur cet appareil.</p>';
            return;
        }

        await initDB();
        const settings = await getSettings();
        this.savedVoice = settings.voice ?? '';

        this.voices = speechSynthesis.getVoices();
        if (this.voices.length > 0) {
            this.render();
        }

        // Voices load async on some browsers
        speechSynthesis.addEventListener('voiceschanged', () => {
            this.voices = speechSynthesis.getVoices();
            this.render();
        });
    }

    private render(): void {
        const frVoices = this.voices.filter((v) => v.lang.startsWith('fr'));
        const otherVoices = this.voices.filter((v) => !v.lang.startsWith('fr'));

        this.innerHTML = `
            <div class="c-field mb-12">
                <label class="c-label" for="voice-select">Voix de synthèse</label>
                <select class="c-input" id="voice-select">
                    <option value="">Par défaut</option>
                    ${
                        frVoices.length > 0
                            ? `<optgroup label="Français">
                        ${frVoices.map((v) => `<option value="${v.name}" ${v.name === this.savedVoice ? 'selected' : ''}>${v.name}</option>`).join('')}
                    </optgroup>`
                            : ''
                    }
                    <optgroup label="Autres">
                        ${otherVoices.map((v) => `<option value="${v.name}" ${v.name === this.savedVoice ? 'selected' : ''}>${v.name} (${v.lang})</option>`).join('')}
                    </optgroup>
                </select>
                <p class="c-hint">Voix utilisée pour lire les instructions de soin.</p>
            </div>
            <button type="button" class="c-btn c-btn--secondary c-btn--sm" id="voice-test">Tester la voix</button>
        `;

        this.querySelector('#voice-select')?.addEventListener('change', async (e) => {
            const name = (e.target as HTMLSelectElement).value;
            this.savedVoice = name;
            const settings = await getSettings();
            settings.voice = name || undefined;
            await saveSettings(settings);
        });

        this.querySelector('#voice-test')?.addEventListener('click', () => {
            speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance('Appliquer un bandage sur la blessure');
            utterance.lang = 'fr-FR';
            utterance.rate = 0.9;
            if (this.savedVoice) {
                const voice = this.voices.find((v) => v.name === this.savedVoice);
                if (voice) utterance.voice = voice;
            }
            speechSynthesis.speak(utterance);
        });
    }
}

customElements.define('voice-selector', VoiceSelector);
