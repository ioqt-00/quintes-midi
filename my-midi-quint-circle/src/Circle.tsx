import React from "react";
import "./Circle.css";

const DEGREE_LABELS = [
  "1",
  "5",
  "2",
  "6",
  "3",
  "7",
  "4#",
  "2♭",
  "6♭",
  "3♭",
  "7♭",
  "4"
];

function rotateArray<T>(arr: T[], n: number): T[] {
  return [...arr.slice(n), ...arr.slice(0, n)];
}

const BASE_NOTES_CIRCLE = [
  "C","G","D","A","E","B","F#","C#","G#","D#","A#","F"
];

interface Props {
  tonic: string;
  activeNotes: Set<string>;
}

export default function Circle({ tonic, activeNotes }: Props) {
  const tonicIndex = BASE_NOTES_CIRCLE.indexOf(tonic);
  const NOTES_IN_CIRCLE = rotateArray(BASE_NOTES_CIRCLE, tonicIndex);

  return (
    <div className="circle-wrapper">
      <div className="circle">
        {DEGREE_LABELS.map((degree, i) => {
          const angle = (360 / 12) * i;


          
          // note correspondant à ce segment
          const note = NOTES_IN_CIRCLE[i];

          // actif si une des notes MIDI actives correspond au même nom
          const isActive = [...activeNotes].includes(note);

          return (
            <div
              key={i}
              className={`segment ${isActive ? "active" : ""}`}
              style={{transform: `rotate(${angle}deg)` }}
            >
              <span className="label" style={{ transform: `translateX(-50%) rotate(${-angle}deg)`}}>
                {degree}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
