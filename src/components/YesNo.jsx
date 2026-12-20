export default function YesNo({ value, onChange }) {
  return (
    <div className="yesno">
      <button type="button" className={value === true ? 'on yes' : ''} aria-pressed={value === true} onClick={() => onChange(true)}>✅ Yes</button>
      <button type="button" className={value === false ? 'on no' : ''} aria-pressed={value === false} onClick={() => onChange(false)}>❌ No</button>
    </div>
  );
}
