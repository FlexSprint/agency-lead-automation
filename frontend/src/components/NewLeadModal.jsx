import { useState } from "react";
import { createPublicLead } from "../services/leads";

const SAMPLE_LEADS = [
  {
    name: "Priya Nair",
    email: "priya.nair@nairdental.example.com",
    phone: "+1 202 555 0148",
    company: "Nair Dental Studio",
    source: "website",
    message:
      "We get 40+ patient inquiries per week across forms and WhatsApp and need an automated follow-up dashboard with AI reply drafts.",
  },
  {
    name: "Marcus Vance",
    email: "marcus@vancelogistics.example.com",
    phone: "+1 415 555 0192",
    company: "Vance Freight Ops",
    source: "linkedin",
    message:
      "Our ops team spends 6 hours every Monday merging carrier CSVs in Excel. Looking for an automated BI dashboard and API sync.",
  },
  {
    name: "Elena Rostova",
    email: "elena@brightleaf.example.com",
    phone: "+1 312 555 0175",
    company: "BrightLeaf E-Commerce",
    source: "referral",
    message:
      "Need an internal client portal and private AI assistant over our product SOPs and return policies.",
  },
];

export default function NewLeadModal({ open, onClose, onCreated }) {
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

  if (!open) return null;

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function fillSample() {
    const sample = SAMPLE_LEADS[Math.floor(Math.random() * SAMPLE_LEADS.length)];
    const uniqueTag = Math.floor(100 + Math.random() * 899);
    const [local, domain] = sample.email.split("@");
    setForm({
      ...sample,
      email: `${local}+${uniqueTag}@${domain}`,
      phone: `+1 202 555 0${uniqueTag}`,
    });
    setError("");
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
        source: form.source.trim() || "website",
        message: form.message.trim() || null,
      });
      setForm({
        name: "",
        email: "",
        phone: "",
        company: "",
        source: "website",
        message: "",
      });
      onCreated?.(created);
      onClose();
    } catch (err) {
      setError(err.message || "Could not create lead.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="newLeadTitle">
      <div className="modal-card">
        <div className="modal-card__head">
          <div>
            <h2 id="newLeadTitle">Add New Lead</h2>
            <p className="muted">Captures via public intake validation &amp; duplicate protection</p>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="modal-card__form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="field">
              <span>Full Name *</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jordan Lee"
                required
              />
            </label>
            <label className="field">
              <span>Email *</span>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="jordan@company.com"
                required
              />
            </label>
            <label className="field">
              <span>Phone (e.g. +1 202 555 0148) *</span>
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
                placeholder="Acme Studio"
              />
            </label>
          </div>

          <label className="field">
            <span>Lead Source</span>
            <select name="source" value={form.source} onChange={handleChange}>
              <option value="website">Website</option>
              <option value="linkedin">LinkedIn</option>
              <option value="referral">Referral</option>
              <option value="outbound">Outbound</option>
            </select>
          </label>

          <label className="field">
            <span>Inquiry Message</span>
            <textarea
              name="message"
              rows={3}
              value={form.message}
              onChange={handleChange}
              placeholder="What automation, dashboard, or AI assistant does this client need?"
            />
          </label>

          {error ? <p className="alert alert--error">{error}</p> : null}

          <div className="modal-card__actions">
            <button type="button" className="btn btn-ghost" onClick={fillSample}>
              Fill Sample Lead
            </button>
            <div className="modal-card__right">
              <button type="button" className="btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving…" : "Create Lead"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
