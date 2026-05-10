import * as Tone from 'tone';
import { SynthType } from '../types';

export class AudioController {
  private synth: Tone.PolySynth;
  private volume: Tone.Volume;
  private reverb: Tone.Reverb;
  private isStarted = false;
  private synthType: SynthType = 'piano';

  constructor() {
    this.volume = new Tone.Volume(-8).toDestination();
    this.reverb = new Tone.Reverb({ decay: 1.8, wet: 0.18 }).connect(this.volume);
    this.synth = this.createSynth('piano').connect(this.reverb);
  }

  private createSynth(type: SynthType) {
    if (type === 'piano') {
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: {
          attack: 0.006,
          decay: 0.42,
          sustain: 0.18,
          release: 1.4,
        },
      });
    }

    return new Tone.PolySynth(Tone.Synth, {
      oscillator: { type },
      envelope: {
        attack: 0.008,
        decay: 0.16,
        sustain: 0.36,
        release: 0.9,
      },
    });
  }

  async start() {
    if (!this.isStarted) {
      await Tone.start();
      this.isStarted = true;
    }
  }

  playNotes(notes: string[], velocity = 0.86) {
    if (!notes.length) return;
    void this.start();
    this.synth.triggerAttack(notes, undefined, velocity);
  }

  playNotesForDuration(notes: string[], duration: number, velocity = 0.86) {
    if (!notes.length) return;
    void this.start();
    this.synth.triggerAttackRelease(notes, Math.max(0.08, duration), undefined, velocity);
  }

  stopNotes(notes: string[]) {
    if (!notes.length) return;
    this.synth.triggerRelease(notes);
  }

  stopAll() {
    this.synth.releaseAll();
  }

  setVolume(decibels: number) {
    this.volume.volume.rampTo(decibels, 0.08);
  }

  setSynthType(type: SynthType) {
    if (type === this.synthType) return;

    const oldSynth = this.synth;
    this.synth = this.createSynth(type).connect(this.reverb);
    this.synthType = type;
    oldSynth.releaseAll();
    oldSynth.dispose();
  }

  dispose() {
    this.synth.dispose();
    this.reverb.dispose();
    this.volume.dispose();
  }
}

export const audioController = new AudioController();