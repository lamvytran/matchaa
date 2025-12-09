
export class AudioService {
  private ctx: AudioContext | null = null;
  private pourOscillator: any = null;
  private gainNode: GainNode | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  // Create a white noise buffer for water sounds
  private createNoiseBuffer() {
    if (!this.ctx) return null;
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds of noise
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  playPourSound() {
    this.init();
    if (!this.ctx) return;

    // Resume context if suspended (browser policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const noiseBuffer = this.createNoiseBuffer();
    if (!noiseBuffer) return;

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    // Create a filter to make it sound like liquid (Lowpass)
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800; 

    // Gain node for volume control
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0.5;

    noiseSource.connect(filter);
    filter.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);

    noiseSource.start();
    this.pourOscillator = noiseSource;
  }

  stopPourSound() {
    if (this.gainNode && this.ctx) {
      // Fade out
      this.gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.1);
      setTimeout(() => {
        if (this.pourOscillator) {
          this.pourOscillator.stop();
          this.pourOscillator = null;
        }
      }, 100);
    }
  }
}

export const audioService = new AudioService();
