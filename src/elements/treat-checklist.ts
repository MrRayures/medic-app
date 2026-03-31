import './countdown-timer';
import { initDB, getSettings } from '../data/db';
import type { InjuryStep } from '../data/schema';

class TreatChecklist extends HTMLElement {
    private steps: InjuryStep[] = [];
    private currentStep = 0;
    private stepDuration = 5;
    private preferredVoice: SpeechSynthesisVoice | null = null;

    async connectedCallback(): Promise<void> {
        const stepsAttr = this.getAttribute('steps');
        const durationAttr = this.getAttribute('step-duration');

        if (stepsAttr) this.steps = JSON.parse(stepsAttr);
        if (durationAttr) this.stepDuration = Number(durationAttr);

        await this.loadVoice();
        this.renderStep();
    }

    disconnectedCallback(): void {
        speechSynthesis.cancel();
    }

    private async loadVoice(): Promise<void> {
        if (!('speechSynthesis' in window)) return;
        await initDB();
        const settings = await getSettings();
        if (!settings.voice) return;

        const voices = speechSynthesis.getVoices();
        this.preferredVoice = voices.find((v) => v.name === settings.voice) ?? null;
    }

    private speak(text: string): void {
        if (!('speechSynthesis' in window)) return;
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'fr-FR';
        utterance.rate = 0.9;
        if (this.preferredVoice) utterance.voice = this.preferredVoice;
        speechSynthesis.speak(utterance);
    }

    private renderStep(): void {
        if (this.currentStep >= this.steps.length) {
            this.speak('Traitement terminé');
            this.dispatchEvent(new CustomEvent('treat-complete', { bubbles: true }));
            return;
        }

        const step = this.steps[this.currentStep];
        const isLast = this.currentStep === this.steps.length - 1;

        this.innerHTML = `
      <div class="c-treat">
        <div class="c-treat-steps">
          ${this.steps
              .map((s, i) => {
                  let cls = 'c-treat-step-dot';
                  if (i < this.currentStep) cls += ' c-treat-step-dot--done';
                  if (i === this.currentStep) cls += ' c-treat-step-dot--active';
                  return `<div class="${cls}">
              <img src="/src/assets/icons/${s.id}.svg" alt="" width="24" height="24" />
            </div>`;
              })
              .join('')}
        </div>

        <div class="c-treat-current">
          <h3 class="c-treat-title">Étape ${this.currentStep + 1}/${this.steps.length}</h3>
          <p class="c-treat-instruction">${step.title}</p>
          <countdown-timer duration="${this.stepDuration}" autostart></countdown-timer>
          <button type="button" class="c-btn c-btn--primary c-treat-next" id="next-step" disabled>
            ${isLast ? 'Terminer' : 'Étape suivante'}
          </button>
        </div>
      </div>
    `;

        this.speak(step.title);

        const nextBtn = this.querySelector('#next-step') as HTMLButtonElement;
        this.querySelector('countdown-timer')?.addEventListener('timer-end', () => {
            nextBtn.disabled = false;
        });
        nextBtn.addEventListener('click', () => {
            this.currentStep++;
            this.renderStep();
        });
    }
}

customElements.define('treat-checklist', TreatChecklist);
