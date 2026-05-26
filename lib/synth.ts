/**
 * Cinematic Web Audio API Synthesizer
 * Generates an ultra-premium, majestic, and emotional sacred music landscape
 * 100% offline-compatible, zero external assets or network requirements.
 */

class CinematicSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private chordsInterval: any = null;
  private chimeInterval: any = null;
  private droneOscs: OscillatorNode[] = [];
  private isPlaying: boolean = false;

  constructor() {}

  public start() {
    if (this.isPlaying) return;
    
    try {
      // Create context
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      // Master gain node
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.4, this.ctx.currentTime + 3); // Soft fade-in over 3 seconds
      this.masterGain.connect(this.ctx.destination);

      // 1. Lake Toba Atmos Wind & Deep Water Sub-bass Drone
      this.createDeepAtmosDrone();

      // 2. Play the sacred Chordal progression in a loop
      this.playSacredProgression();

      // 3. Play randomized glittering golden chimes
      this.startGlitteringChimes();

      this.isPlaying = true;
    } catch (e) {
      console.warn("Audio Context not supported or failed to initialize", e);
    }
  }

  private createDeepAtmosDrone() {
    if (!this.ctx || !this.masterGain) return;

    // Create low-pass filter to sound very atmospheric and deep
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.5, this.ctx.currentTime);
    filter.connect(this.masterGain);

    // Deep sub drone (Lake reflection)
    const baseFreqs = [65.41, 98.00, 130.81]; // C2, G2, C3
    baseFreqs.forEach((freq, index) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle'; // Smooth, organic shape
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      // Add very subtle detunes for magnificent chorus effect
      osc.detune.setValueAtTime((index - 1) * 8, this.ctx.currentTime);

      gain.gain.setValueAtTime(0.06 / baseFreqs.length, this.ctx.currentTime);
      
      osc.connect(gain);
      gain.connect(filter);
      
      osc.start();
      this.droneOscs.push(osc);
    });

    // LFO modulator to simulate waves washing and wind blowing gently
    this.lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.12, this.ctx.currentTime); // very slow wave, 8 seconds
    lfoGain.gain.setValueAtTime(100, this.ctx.currentTime); // modulate 100hz range
    
    this.lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    this.lfo.start();
  }

  // Plays G(add9) -> C(add9) -> Bm7 -> Em7, a majestic emotional wedding harmony
  private playSacredProgression() {
    const chords = [
      [196.00, 246.94, 293.66, 392.00], // G major chord (G3, B3, D4, G4)
      [130.81, 196.00, 261.63, 311.13, 392.00], // C major (C3, G3, C4, Eb4/E4, G4)
      [146.83, 220.00, 293.66, 369.99, 440.00], // D/Bm chord (D3, A3, D4, F#4, A4)
      [164.81, 246.94, 293.66, 329.63, 392.00]  // E minor chord (E3, B3, D4, E4, G4)
    ];

    let chordIndex = 0;
    
    const playNextChord = () => {
      if (!this.ctx || !this.masterGain) return;
      
      const chord = chords[chordIndex];
      const now = this.ctx.currentTime;
      
      chord.forEach((noteFreq) => {
        if (!this.ctx || !this.masterGain) return;
        const noteOsc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        
        // Sine wave is pristine, pure, and holy
        noteOsc.type = 'sine';
        noteOsc.frequency.setValueAtTime(noteFreq, now);
        
        // Perfect smooth attack and decay envelope
        noteGain.gain.setValueAtTime(0, now);
        noteGain.gain.linearRampToValueAtTime(0.04, now + 1.5); // Slow majestic attack
        noteGain.gain.setValueAtTime(0.04, now + 2.5);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.0); // Majestic ringing decay
        
        noteOsc.connect(noteGain);
        noteGain.connect(this.masterGain);
        
        noteOsc.start(now);
        noteOsc.stop(now + 6.1);
      });
      
      chordIndex = (chordIndex + 1) % chords.length;
    };

    // Play immediately and then play every 5 seconds (with beautiful overlap)
    playNextChord();
    this.chordsInterval = setInterval(playNextChord, 5000);
  }

  private startGlitteringChimes() {
    const playChime = () => {
      if (!this.ctx || !this.masterGain) return;
      
      const now = this.ctx.currentTime;
      // High bright frequencies (G5, A5, B5, D6, E6, G6)
      const pentatonic = [783.99, 880.00, 987.77, 1174.66, 1318.51, 1567.98];
      const randomFreq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(randomFreq, now);
      
      // Extremely quick attack like a crystal water drop, beautiful reverb ring
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.015, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5); // long resonance
      
      // Add a slight frequency glide for premium physical chime realism
      osc.frequency.exponentialRampToValueAtTime(randomFreq * 0.995, now + 2.5);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(now);
      osc.stop(now + 2.6);
    };

    // Play randomized chimes every 1.5 to 3.5 seconds
    const chimeLoop = () => {
      playChime();
      const delay = 1500 + Math.random() * 2000;
      this.chimeInterval = setTimeout(chimeLoop, delay);
    };
    
    chimeLoop();
  }

  public setVolume(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const targetVal = Math.max(0, Math.min(1, volume)) * 0.4;
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(targetVal, this.ctx.currentTime + 0.5);
  }

  public stop() {
    if (!this.isPlaying) return;
    
    const now = this.ctx ? this.ctx.currentTime : 0;
    
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 1.0); // Soft output mute fade
    }

    setTimeout(() => {
      if (this.chordsInterval) clearInterval(this.chordsInterval);
      if (this.chimeInterval) clearTimeout(this.chimeInterval);
      
      this.droneOscs.forEach((osc) => {
        try { osc.stop(); } catch(e) {}
      });
      this.droneOscs = [];
      
      if (this.lfo) {
        try { this.lfo.stop(); } catch(e) {}
        this.lfo = null;
      }
      
      if (this.ctx) {
        this.ctx.close();
        this.ctx = null;
      }
      this.isPlaying = false;
    }, 1100);
  }
}

// Singleton instances
let synthInstance: CinematicSynth | null = null;

export function getCinematicSynth(): CinematicSynth {
  if (typeof window === 'undefined') {
    // Return mock interface for Server-Side Rendering (SSR) safely
    return {
      start: () => {},
      stop: () => {},
      setVolume: () => {},
    } as any;
  }
  if (!synthInstance) {
    synthInstance = new CinematicSynth();
  }
  return synthInstance;
}
