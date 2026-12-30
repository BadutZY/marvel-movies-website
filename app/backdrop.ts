import type { MouseEvent, PointerEvent } from "react";

let startedOutside = false;
const outside = (e: MouseEvent<HTMLDialogElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  return e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
};

// Tutup dialog hanya jika tekan dan lepas sama sama di luar kotak
export const backdrop = {
  onPointerDown: (e: PointerEvent<HTMLDialogElement>) => { startedOutside = outside(e); },
  onClick: (e: MouseEvent<HTMLDialogElement>) => { if (startedOutside && outside(e)) e.currentTarget.close(); },
};
