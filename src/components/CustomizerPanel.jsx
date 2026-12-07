import { useCallback, useEffect, useRef, useState } from 'react';
import { X, ArrowRight } from 'lucide-react';

/** Reservation handoff: nothing is charged here. The request is composed in
    the visitor's mail client with every choice already written out. */
export default function CustomizerPanel({
  color,
  finishes,
  onColorChange,
  onClose,
  contactEmail = 'Kalphamike@mail.com',
}) {
  const [engraving, setEngraving] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const restoreFocusRef = useRef(null);

  useEffect(() => {
    restoreFocusRef.current = document.activeElement;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll('button, input, a[href], [tabindex]')].filter(
        (el) => !el.disabled && el.offsetParent !== null && el.tabIndex !== -1
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      restoreFocusRef.current?.focus?.();
    };
  }, [onClose]);

  const selected = finishes.find((finish) => finish.hex === color) || finishes[0];
  const checkedIndex = Math.max(0, finishes.findIndex((finish) => finish.hex === color));

  const onFinishKeyDown = (event, index) => {
    let dir = 0;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') dir = 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') dir = -1;
    else return;
    event.preventDefault();
    const next = (index + dir + finishes.length) % finishes.length;
    onColorChange(finishes[next].hex);
    document.getElementById(`finish-${next}`)?.focus();
  };
  const subject = 'Reserve the MUGUNION Travel Mug';
  const body = [
    'Hello MUGUNION,',
    '',
    'Please reserve a 400 ml travel mug with these details:',
    `Finish: ${selected?.name || 'Not selected'}`,
    'Size: 400 ml / 14 oz',
    `Engraving: ${engraving.trim() || 'None'}`,
    '',
    'Please confirm the final price, shipping and delivery estimate before charging anything.',
    `Reply to: ${email || '(not supplied)'}`,
  ].join('\n');

  const submit = useCallback((event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Enter a valid email address, such as name@example.com.');
      document.getElementById('request-email')?.focus();
      return;
    }
    setError('');
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [email, contactEmail, subject, body]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#161615]/95 px-4 py-8 max-sm:items-start">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="customizer-title"
        className="w-full max-w-lg max-h-[calc(100svh-4rem)] overflow-y-auto overscroll-contain bg-[#fbf4ec] p-6 text-[#161615] sm:p-10"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 id="customizer-title" className="font-display text-4xl leading-none tracking-[-0.02em]">
              Make it yours
            </h2>
            <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.5] text-[#42423f]">
              Choose a finish and draft a request. This prototype only opens a message in your mail app; it does not send anything or create an order, reservation, hold, kiln date, shipping or payment. To send anything, you must press Send in your mail app.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close reservation form"
            className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#161615] text-white transition-colors hover:bg-[#f4781e] hover:text-[#161615]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="mt-8" noValidate>
          <fieldset>
            <legend className="text-[16px] font-semibold">Finish</legend>
            <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label="Mug finish">
              {finishes.map((finish, index) => (
                <button
                  key={finish.name}
                  id={`finish-${index}`}
                  type="button"
                  role="radio"
                  aria-checked={color === finish.hex}
                  aria-label={finish.name}
                  tabIndex={index === checkedIndex ? 0 : -1}
                  onClick={() => onColorChange(finish.hex)}
                  onKeyDown={(event) => onFinishKeyDown(event, index)}
                  className={`h-11 w-11 rounded-full border-2 transition-transform hover:scale-110 ${
                    color === finish.hex ? 'border-[#f4781e] scale-110' : 'border-[#161615]'
                  }`}
                  style={{ backgroundColor: finish.hex }}
                />
              ))}
            </div>
            <p className="mt-3 text-[13px] text-[#42423f]">{selected?.name || 'Choose a finish'} · 400 ml / 14 oz</p>
          </fieldset>

          <label htmlFor="engraving" className="mt-7 block text-[16px] font-semibold">
            Engraving <span className="font-normal text-[#42423f]">(optional)</span>
          </label>
          <input
            id="engraving"
            type="text"
            maxLength={18}
            value={engraving}
            onChange={(event) => setEngraving(event.target.value)}
            placeholder="Up to 18 characters"
            className="mt-2 w-full border border-[#b9b5ae] bg-white px-3 py-3 text-[16px]"
          />

          <label htmlFor="request-email" className="mt-6 block text-[16px] font-semibold">
            Your email
          </label>
          <input
            id="request-email"
            type="email"
            required
            value={email}
            onChange={(event) => { setEmail(event.target.value); if (error) setError(''); }}
            autoComplete="email"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'request-email-error' : undefined}
            className="mt-2 w-full border border-[#b9b5ae] bg-white px-3 py-3 text-[16px]"
          />
          {error && <p id="request-email-error" className="mt-2 text-[13px] text-[#a3261c]" role="alert">{error}</p>}

          <button
            type="submit"
            className="mt-8 flex h-14 w-full items-center justify-center gap-2 bg-[#f4781e] text-[16px] font-bold text-[#161615] transition-colors hover:bg-[#d96612]"
          >
            Open request in mail app
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-4 text-[13px] leading-[1.5] text-[#42423f]">
            Nothing is charged in this prototype. No price, shipping, delivery, reservation, kiln date, or payment is confirmed.
          </p>
        </form>
      </div>
    </div>
  );
}
