'use client';
export function AnimalAvatar({ type, size=64, bodyColor='#FFD5A0', earColor='#FFB347', noseColor='#FF9999' }: { type: string; size?: number; bodyColor?: string; earColor?: string; noseColor?: string }) {
  const s = size;
  const r = s * 0.38;
  const cx = s / 2;
  const cy = s * 0.55;
  const eyeR = s * 0.04;
  const eyeY = cy - r * 0.15;
  const eyeOff = r * 0.3;
  const noseY = cy + r * 0.15;
  const earH = r * 0.6;
  let ears = null;
  if (type === 'bunny') ears = <><ellipse cx={cx - r*0.3} cy={cy - r - earH*0.4} rx={r*0.18} ry={earH} fill={earColor}/><ellipse cx={cx + r*0.3} cy={cy - r - earH*0.4} rx={r*0.18} ry={earH} fill={earColor}/></>;
  else if (type === 'elephant') ears = <><ellipse cx={cx - r*0.85} cy={cy} rx={r*0.5} ry={r*0.6} fill={earColor}/><ellipse cx={cx + r*0.85} cy={cy} rx={r*0.5} ry={r*0.6} fill={earColor}/></>;
  else ears = <><circle cx={cx - r*0.65} cy={cy - r*0.65} r={r*0.3} fill={earColor}/><circle cx={cx + r*0.65} cy={cy - r*0.65} r={r*0.3} fill={earColor}/></>;
  const trunk = type === 'elephant' ? <path d={`M${cx},${noseY} Q${cx},${noseY+r*0.5} ${cx+r*0.3},${noseY+r*0.4}`} fill="none" stroke={noseColor} strokeWidth={s*0.05} strokeLinecap="round"/> : null;
  const patchEyes = type === 'panda' ? <><circle cx={cx - eyeOff} cy={eyeY} r={eyeR*2.5} fill="#333"/><circle cx={cx + eyeOff} cy={eyeY} r={eyeR*2.5} fill="#333"/></> : null;
  const belly = type === 'penguin' ? <ellipse cx={cx} cy={cy+r*0.15} rx={r*0.6} ry={r*0.7} fill="#E8E8E8"/> : null;
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}>
      {ears}
      <circle cx={cx} cy={cy} r={r} fill={bodyColor}/>
      {belly}
      {patchEyes}
      <circle cx={cx - eyeOff} cy={eyeY} r={eyeR} fill={type==='penguin'?'#FFF':'#24364A'}/>
      <circle cx={cx + eyeOff} cy={eyeY} r={eyeR} fill={type==='penguin'?'#FFF':'#24364A'}/>
      {type!=='penguin' && <><circle cx={cx - eyeOff} cy={eyeY} r={eyeR*0.4} fill="#FFF"/><circle cx={cx + eyeOff} cy={eyeY} r={eyeR*0.4} fill="#FFF"/></>}
      {type !== 'elephant' && <ellipse cx={cx} cy={noseY} rx={eyeR*1.2} ry={eyeR*0.8} fill={noseColor}/>}
      {trunk}
      <path d={`M${cx - eyeR},${noseY + eyeR*1.5} Q${cx},${noseY + eyeR*3} ${cx + eyeR},${noseY + eyeR*1.5}`} fill="none" stroke="#24364A" strokeWidth={s*0.02}/>
      {type === 'cat' && <><line x1={cx-r*0.9} y1={noseY-eyeR} x2={cx-eyeOff-eyeR} y2={noseY+eyeR*0.5} stroke="#24364A" strokeWidth={s*0.012}/><line x1={cx+r*0.9} y1={noseY-eyeR} x2={cx+eyeOff+eyeR} y2={noseY+eyeR*0.5} stroke="#24364A" strokeWidth={s*0.012}/></>}
    </svg>
  );
}
