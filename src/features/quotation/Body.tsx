import { useState } from "react";
import { zones } from "../../validations/quote";
export function Body({
  value,
  choose,
}: {
  value: string;
  choose: (s: string) => void;
}) {
  const [back, set] = useState(value === "Espalda");
  const parts: [number, string][] = [
    [11, "M52 30H68L70 42L60 48L50 42Z"],
    [0, "M50 41Q28 42 28 58L40 62L44 48Z"],
    [1, "M28 58L40 62L32 97L20 94Z"],
    [2, "M20 94L32 97L17 136L9 133Z"],
    [3, "M9 133L17 136L16 146L12 144L7 158L2 155Z"],
    [back ? 5 : 4, "M50 42L60 48V78L40 75L40 62L44 48Z"],
    [7, "M40 75L49 76V105L43 107Z"],
    [back ? 5 : 6, "M49 76L60 78V125L39 119L43 107L49 105Z"],
    [12, "M39 119L60 125V145L36 142Z"],
    [8, "M36 142L60 145L56 198L40 198Q34 165 36 142Z"],
    [9, "M40 198H56Q59 215 51 250H42Q36 216 40 198Z"],
    [10, "M42 250H51L52 267H34L42 258Z"],
  ];
  return (
    <div>
      <button type="button" className="underline" onClick={() => set(!back)}>
        Ver vista {back ? "frontal" : "posterior"} ↻
      </button>
      <svg
        aria-label={back ? "Vista posterior" : "Vista frontal"}
        className="h-64 mx-auto"
        viewBox="0 0 120 270"
      >
        <ellipse
          cx="60"
          cy="18"
          rx="14"
          ry="17"
          fill={back ? "#382e2a" : "#bba88a"}
        />
        {[false, true].map((m) => (
          <g
            key={String(m)}
            transform={m ? "translate(120 0) scale(-1 1)" : ""}
          >
            {parts.map(([i, d], k) => (
              <path
                key={k}
                d={d}
                stroke="#fff9ef"
                fill={value === zones[i] ? "#590d17" : "#bba88a"}
                className="hover:fill-gold cursor-pointer"
                onClick={() => choose(zones[i])}
              >
                <title>{zones[i]}</title>
              </path>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
