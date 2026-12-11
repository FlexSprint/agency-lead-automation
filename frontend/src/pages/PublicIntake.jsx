import { useState } from "react";
import { Link } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import { createPublicLead } from "../services/leads";

export default function PublicIntake() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    source: "website",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedLead, setSubmittedLead] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const created = await createPublicLead({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim() || null,
        source: form.source || "website",
        message: form.message.trim() || null,
      });
      setSubmittedLead(created);
      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        source: "website",
        message: "",
      });
    } catch (err) {
      setError(err.message || "Could not submit your inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="intake-card">
        <div className="intake-card__top">
          <div className="auth-card__brand">
            <BrandLogo size={40} />
            <div>
              <h1>LeadPulse AI — Public Intake</h1>
              <p className="muted">Client inquiry form wired directly to the CRM pipeline</p>
            </div>
          </div>
          <Link to="/" className="btn btn-ghost btn-small">
            Staff Portal &rarr;
          </Link>
        </div>

        {submittedLead ? (
          <div className="alert alert--success">
            Inquiry received for <strong>{submittedLead.name}</strong> (Lead #{submittedLead.id}). Open the Staff Portal to view it and run Gemini AI analysis!
          </div>
        ) : null}

        <form className="modal-card__form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Full Name *</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Alex Rivera"
                required
              />
            </label>
            <label className="field">
              <span>Work Email *</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="alex@company.com"
                required
              />
            </label>
            <label className="field">
              <span>Phone (+1 202 555 0148) *</span>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 202 555 0148"
                required
              />
            </label>
            <label className="field">
              <span>Company</span>
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="Rivera Operations"
              />
            </label>
          </div>

          <label className="field">
            <span>How can we help?</span>
            <textarea
              name="message"
              rows={3}
              value={form.message}
              onChange={handleChange}
              placeholder="Tell us about your reporting, workflow automation, or AI assistant project..."
              required
            />
          </label>

          {error ? <p className="alert alert--error">{error}</p> : null}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit Project Inquiry"}
          </button>
        </form>
      </div>
    </div>
  );
}
