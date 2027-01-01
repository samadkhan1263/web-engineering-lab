"use client";
// Lab 11, Task 5: textContent shows what you type as plain text (innerHTML was an XSS sink).
import { useRef } from "react";

export default function LivePreview() {
  const box = useRef<HTMLSpanElement>(null);
  return (
    <p>
      <label>
        Preview as you type <input name="preview" onChange={(e) => { if (box.current) box.current.textContent = e.target.value; }} />
      </label>
      <br />
      <span id="preview-box" ref={box} />
    </p>
  );
}
