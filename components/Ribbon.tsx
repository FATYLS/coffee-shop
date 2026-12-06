/** A dark band following a curve, with drink names running along it (animated by <Experience/>). */
export function Ribbon({ id, d, text, className, viewBox, strokeWidth, dy }: { id: string; d: string; text: string; className: string; viewBox: string; strokeWidth: number; dy: number }) {
  return (
    <svg className={`ribbon ${className}`} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path id={id} d={d} fill="none" stroke="#381a0e" strokeWidth={strokeWidth} />
      <text dy={dy}>
        <textPath href={`#${id}`} data-ribbon="">{text.repeat(8)}</textPath>
      </text>
    </svg>
  );
}
