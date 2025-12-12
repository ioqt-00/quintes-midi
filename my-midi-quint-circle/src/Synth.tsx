import React, { useState, useEffect, useRef } from "react";
import "./Synth.css";

interface SynthProps {
  activeMidiNotes: Set<number>;
}

interface OscillatorEntry {
  osc: OscillatorNode;
  gain: GainNode;
  release: number;
}

export default function Synth({ activeMidiNotes }: SynthProps) {
  const [waveType, setWaveType] = useState<OscillatorType>("sine");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<Record<number, OscillatorEntry>>({});

  useEffect(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  function playNote(midiNumber: number) {
    const ctx = audioCtxRef.current!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // fréquence calculée depuis le numéro MIDI
    osc.frequency.value = 440 * Math.pow(2, (midiNumber - 69)/12);
    osc.type = waveType;

    // connect
    osc.connect(gain).connect(ctx.destination);

    // enveloppe simple ADSR
    const now = ctx.currentTime;
    const attack = 0.005;   // 5 ms attaque
    const release = 0.01;   // 50 ms release

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.1, now + attack); // montée
    // sustain à 0.1 jusqu'au note off

    osc.start();

    // stocker l’osc et gain pour le note off
    oscillatorsRef.current[midiNumber] = { osc, gain, release };
  }

  function stopNote(midiNumber: number) {
    const entry = oscillatorsRef.current[midiNumber];
    if (!entry) return;

    const { osc, gain, release } = entry;
    const now = audioCtxRef.current!.currentTime;

    // release envelope
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + release);

    // stopper après release
    setTimeout(() => {
        osc.stop();
        osc.disconnect();
        delete oscillatorsRef.current[midiNumber];
    }, release * 1000 + 10);
  }

  // arrêter les oscillateurs qui ne sont plus joués
  Object.keys(oscillatorsRef.current).forEach((midiNumber) => {
    if (!activeMidiNotes.has(Number(midiNumber))) {
      stopNote(Number(midiNumber))
    }
  });

  // créer oscillateurs pour nouvelles notes
  activeMidiNotes.forEach((midiNumber) => {
    if (!oscillatorsRef.current[midiNumber]) {
      playNote(midiNumber)
    }
  });

  // mettre à jour le type d'onde si changé
  Object.values(oscillatorsRef.current).forEach((osc) => {
    osc.osc.type = waveType;
  });

  return (
    <div className="synth-container">
      <h2>Synthétiseur</h2>
      <label>
        Type d'onde :
        <select value={waveType} onChange={(e) => setWaveType(e.target.value as OscillatorType)}>
          <option value="sine">Sine</option>
          <option value="square">Square</option>
          <option value="triangle">Triangle</option>
          <option value="sawtooth">Sawtooth</option>
        </select>
      </label>
    </div>
  );
}
