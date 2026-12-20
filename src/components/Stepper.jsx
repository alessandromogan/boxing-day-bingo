export default function Stepper({ label, value, onChange, min = 0, max = 999, steps = [1] }) {
  const clamp = (v) => Math.max(min, Math.min(max, v));
  const big = steps.length > 1 ? steps[1] : null;
  return (
    <div className="stepper">
      <div className="stepper-label">{label}</div>
      <div className="stepper-row">
        {big && <button type="button" className="step" onClick={() => onChange(clamp(value - big))} aria-label={`minus ${big}`}>−{big}</button>}
        <button type="button" className="step" onClick={() => onChange(clamp(value - steps[0]))} aria-label={`minus ${steps[0]}`}>−</button>
        <input
          className="step-val"
          type="number"
          inputMode="numeric"
          value={value}
          aria-label={label}
          onChange={(e) => onChange(clamp(parseInt(e.target.value || '0', 10)))}
          onFocus={(e) => e.target.select()}
        />
        <button type="button" className="step" onClick={() => onChange(clamp(value + steps[0]))} aria-label={`plus ${steps[0]}`}>+</button>
        {big && <button type="button" className="step" onClick={() => onChange(clamp(value + big))} aria-label={`plus ${big}`}>+{big}</button>}
      </div>
    </div>
  );
}
