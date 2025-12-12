import React, { useEffect, useRef, useState } from "react";
import "./Bass.css"

interface BassProps {
  tonic: string;
}

const NOTE_FREQUENCIES: Record<string, number> = {
  C: 65.41,
  "C#": 69.30,
  D: 73.42,
  "D#": 77.78,
  E: 82.41,
  F: 87.31,
  "F#": 92.50,
  G: 98.00,
  "G#": 103.83,
  A: 110.00,
  "A#": 116.54,
  B: 123.47
};

export default function Bass({ tonic }: BassProps) {
  const [waveType, setWaveType] = useState<OscillatorType>("sine");
  const [enabled, setEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  
  useEffect(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;

    if (enabled) {
      if (!oscRef.current) {
        const osc = ctx.createOscillator();
        osc.type = waveType;
        osc.frequency.value = NOTE_FREQUENCIES[tonic] || 65.41;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.2;

        osc.connect(gainNode).connect(ctx.destination);
        osc.start();

        oscRef.current = osc;
        gainRef.current = gainNode;
      } else {
        oscRef.current.frequency.value = NOTE_FREQUENCIES[tonic] || 65.41;
        oscRef.current.type = waveType;
        gainRef.current!.gain.value = 0.2;
      }
    } else {
      if (oscRef.current) {
        gainRef.current!.gain.value = 0;
      }
    }

    return () => {
      // On cleanup (optionnel)
      if (oscRef.current && !enabled) {
        // oscRef.current.stop(); // Ne stoppe pas l’osc à chaque rendu pour garder la basse
      }
    };
  }, [enabled, tonic, waveType]);

  return (
    <div className="bass-container">
      <h2>Basse</h2>

      <label>
        <input
          type="checkbox"
          checked={enabled}
          onChange={() => setEnabled(!enabled)}
        />
        Activer la basse
      </label>

      <label>
        Type de basse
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
