import { useEffect, useState } from "react";

export function useMidi() {
  const [activeNotes, setActiveNotes] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!navigator.requestMIDIAccess) return;

    navigator.requestMIDIAccess().then((access) => {
      for (const input of access.inputs.values()) {
        input.onmidimessage = (msg) => {
          const [command, pitch, velocity] = msg.data;

          if (command !== 0x90 && command !== 0x80) {
            return;
          }

          const isNoteOn = command === 144 && velocity > 0;
          const isNoteOff =
            command === 128 || (command === 144 && velocity === 0);

          setActiveNotes((prev) => {
            const updated = new Set(prev);
            if (isNoteOn) updated.add(pitch);
            if (isNoteOff) updated.delete(pitch);
            return updated;
          });
        };
      }
    });
  }, []);

  return activeNotes;
}
