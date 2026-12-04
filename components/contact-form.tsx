"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { FaCheck, FaEnvelope, FaWhatsapp } from "react-icons/fa";

export type ContactLine = { id: string; label: string; number: string };

const GOALS = ["سكن", "استثمار", "مصيف / ساحلي", "تجاري / إداري"];
const BUDGETS = ["حتى 3 مليون جنيه", "من 3 إلى 6 مليون", "من 6 إلى 10 مليون", "أكثر من 10 مليون"];
const TIMES = ["أي وقت", "صباحاً", "بعد الظهر", "مساءً"];

export default function ContactForm({
  lines,
  cities,
  email,
}: {
  lines: ContactLine[];
  cities: string[];
  email: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState(GOALS[0]);
  const [city, setCity] = useState("");
  const [budget, setBudget] = useState("");
  const [time, setTime] = useState(TIMES[0]);
  const [notes, setNotes] = useState("");
  const [line, setLine] = useState(lines[0]?.id ?? "");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const buildMessage = () =>
    [
      "مرحباً فريق واجهة للتسويق العقاري، أرغب في التواصل مع مستشار:",
      `• الاسم: ${name.trim()}`,
      `• الهاتف: ${phone.trim()}`,
      `• الهدف: ${goal}`,
      city ? `• المدينة: ${city}` : "",
      budget ? `• الميزانية: ${budget}` : "",
      `• أفضل وقت للتواصل: ${time}`,
      notes.trim() ? `• ملاحظات: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

  const validate = () => {
    if (name.trim().length < 2) return "من فضلك اكتب اسمك";
    if (!/^[+\d][\d\s-]{7,}$/.test(phone.trim())) return "من فضلك اكتب رقم موبايل صحيح";
    return "";
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const msg = validate();
    setError(msg);
    if (msg) return;
    const number = lines.find((l) => l.id === line)?.number ?? lines[0]?.number;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(buildMessage())}`, "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const onEmail = () => {
    const msg = validate();
    setError(msg);
    if (msg) return;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      `طلب تواصل - ${name.trim()}`
    )}&body=${encodeURIComponent(buildMessage())}`;
    setSent(true);
  };

  return (
    <form className="wj-ct-form" onSubmit={onSubmit} noValidate aria-describedby="wj-ct-form-note">
      <div className="wj-ct-grid">
        <label className="wj-ct-fld">
          <span>الاسم *</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسمك بالكامل"
          />
        </label>
        <label className="wj-ct-fld">
          <span>رقم الموبايل / واتساب *</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            inputMode="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01xxxxxxxxx"
          />
        </label>
        <label className="wj-ct-fld">
          <span>الهدف</span>
          <select value={goal} onChange={(e) => setGoal(e.target.value)}>
            {GOALS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label className="wj-ct-fld">
          <span>المدينة</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">لم أحدد بعد</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="wj-ct-fld">
          <span>الميزانية</span>
          <select value={budget} onChange={(e) => setBudget(e.target.value)}>
            <option value="">أي ميزانية</option>
            {BUDGETS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label className="wj-ct-fld">
          <span>أفضل وقت للتواصل</span>
          <select value={time} onChange={(e) => setTime(e.target.value)}>
            {TIMES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className="wj-ct-fld wj-ct-wide">
          <span>رسالتك</span>
          <textarea
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: عايز شقة 3 غرف استلام قريب بمقدم 10%"
          />
        </label>
        {lines.length > 1 && (
          <fieldset className="wj-ct-lines wj-ct-wide">
            <legend>ابعت لـ</legend>
            {lines.map((l) => (
              <label key={l.id} className="wj-ct-radio">
                <input
                  type="radio"
                  name="line"
                  value={l.id}
                  checked={line === l.id}
                  onChange={() => setLine(l.id)}
                />
                <span>{l.label}</span>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      {error && (
        <p className="wj-ct-err" role="alert">
          {error}
        </p>
      )}

      <div className="wj-ct-actions">
        <button type="submit" className="wj-ct-btn">
          <FaWhatsapp aria-hidden="true" focusable="false" />
          إرسال عبر واتساب
        </button>
        <button type="button" className="wj-ct-btn wj-ct-btn-ghost" onClick={onEmail}>
          <FaEnvelope aria-hidden="true" focusable="false" />
          إرسال بالإيميل
        </button>
      </div>

      <p id="wj-ct-form-note" className="wj-ct-note" aria-live="polite">
        {sent ? (
          <>
            <FaCheck aria-hidden="true" focusable="false" /> تم تجهيز رسالتك — أكمل الإرسال من التطبيق اللي اتفتح،
            وهنرد عليك في أقرب وقت.
          </>
        ) : (
          "بياناتك بتستخدم للتواصل معاك بخصوص طلبك بس، ومش بنشاركها مع أي طرف."
        )}
      </p>
    </form>
  );
}
