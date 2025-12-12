import React, { useState } from "react";
import { useMidi } from "./useMidi";
import Circle from "./Circle";
import Synth from "./Synth";
import Bass from "./Bass";
import "./App.css";

const NOTE_NAMES = [
  "C", "C#", "D", "D#", "E", "F",
  "F#", "G", "G#", "A", "A#", "B"
];

export default function App() {
  const [tonic, setTonic] = useState<string>("C");

  // useMidi renvoie un Set<number> (pitches MIDI actifs)
  const activeMidiNotes = useMidi();

  // convertit en noms (C, C#, ...) sur 12 demi-tons
  const activeNotes = new Set(
    [...activeMidiNotes].map((m) => NOTE_NAMES[m % 12])
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Cercle des quintes</h1>

        <div className="controls">
          <label>
            Tonique
            <select value={tonic} onChange={(e) => setTonic(e.target.value)}>
              {NOTE_NAMES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>

          <div className="status">
            <strong>Notes jouées :</strong>{" "}
            {activeNotes.size > 0 ? [...activeNotes].join(", ") : "Aucune"}
          </div>
        </div>
      </header>

      <main>
        <Circle tonic={tonic} activeNotes={activeNotes} />

        <div className="menus-container">
          <Synth activeMidiNotes={activeMidiNotes} />
          <Bass tonic={tonic} />
        </div>
      </main>
    </div>
  );
}
