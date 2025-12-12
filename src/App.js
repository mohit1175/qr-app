// src/App.js
import React, { useState, useMemo, useEffect } from "react";
import QRCode from "qrcode";

export default function App() {
  // form state (start empty)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("Male");
  const [college, setCollege] = useState("Mithibai College");

  // QR state
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // QR options (values only; used)
  const [qrColor] = useState("#000000");
  const [qrBg] = useState("#ffffff");
  const [qrScale] = useState(6);

  // responsive state
  const [isMobile, setIsMobile] = useState(window.innerWidth < 820);

  // update isMobile on resize (debounced)
  useEffect(() => {
    let t = null;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => setIsMobile(window.innerWidth < 820), 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Validation regexes
  const nameRegex = /^[A-Za-z.\-'\s]{2,}$/;

  // Allowed email domains (case-insensitive)
  const allowedDomains = ["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com"];
  const emailRegex = new RegExp(
    `^[^\\s@]+@(?:${allowedDomains.map((d) => d.replace(".", "\\.")).join("|")})$`,
    "i"
  );

  // normalize phone to digits only
  const phoneNormalized = phone.replace(/\D/g, "");
  const phoneRegex = /^\d{10}$/; // exactly 10 digits

  const nameError = !name.trim()
    ? "Name is required"
    : !nameRegex.test(name.trim())
    ? "Use only letters, spaces, dot or hyphen"
    : "";
  const emailError = !email.trim()
    ? "Email is required"
    : !emailRegex.test(email.trim())
    ? `Email must be one of: ${allowedDomains.join(", ")}`
    : "";
  const phoneError = !phone.trim()
    ? "Phone is required"
    : !phoneRegex.test(phoneNormalized)
    ? "Phone must be exactly 10 digits"
    : "";

  const isFormValid = !nameError && !emailError && !phoneError;

  const generatePayload = () => {
    const collegeValue = college === "Other" ? "Other College" : college;
    const data = {
      name: name.trim(),
      email: email.trim(),
      phoneNumber: phoneNormalized,
      gender: gender.trim(),
      college: collegeValue,
    };
    return JSON.stringify(data);
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    try {
      const payload = generatePayload();

      const url = await QRCode.toDataURL(payload, {
        errorCorrectionLevel: "M",
        margin: 2,
        scale: Number(qrScale) || 6,
        color: { dark: qrColor, light: qrBg },
      });

      setQrDataUrl(url);

      if (isMobile) {
        setTimeout(() => {
          const el = document.getElementById("qr-preview");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      }
    } catch (err) {
      console.error("QR generation failed", err);
      alert("Failed to generate QR — check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "kshitij-qr.png";
    a.click();
  };

  const qrPreviewSize = useMemo(() => Math.min(320, qrScale * 44), [qrScale]);

  // ---- inline styles (single place) ----
  const styles = {
    container: {
      fontFamily:
        "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
      padding: isMobile ? 14 : 28,
      maxWidth: 980,
      margin: "18px auto",
      boxSizing: "border-box",
    },
    wrapperRow: {
      display: "flex",
      gap: isMobile ? 14 : 20,
      alignItems: "flex-start",
      justifyContent: "center",
      flexDirection: isMobile ? "column" : "row",
    },
    leftColumn: {
      flex: 1,
      minWidth: 280,
      boxSizing: "border-box",
    },
    rightColumn: {
      width: isMobile ? "100%" : 360,
      boxSizing: "border-box",
      marginTop: isMobile ? 12 : 0,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    },
    card: {
      background: "#fff",
      borderRadius: 12,
      boxShadow: "0 8px 30px rgba(16,24,40,0.06)",
      padding: isMobile ? 14 : 18,
      boxSizing: "border-box",
    },
    heading: {
      margin: 0,
      fontSize: isMobile ? 20 : 28,
      lineHeight: 1.05,
    },
    lead: { marginTop: 8, color: "#444", fontSize: isMobile ? 14 : 15 },
    form: { marginTop: 12, display: "grid", gap: 12 },
    row2: {
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
      gap: 12,
      alignItems: "start",
    },
    label: { display: "block", fontSize: 13, color: "#333", marginBottom: 6 },
    input: {
      width: "100%",
      padding: isMobile ? "12px 12px" : "10px 12px",
      borderRadius: 8,
      border: "1px solid #e8e8e8",
      outline: "none",
      fontSize: isMobile ? 15 : 14,
      boxSizing: "border-box",
    },
    select: {
      width: "100%",
      padding: isMobile ? "12px 12px" : "10px 12px",
      borderRadius: 8,
      border: "1px solid #e8e8e8",
      fontSize: isMobile ? 15 : 14,
      boxSizing: "border-box",
    },
    controls: {
      display: "flex",
      gap: 12,
      alignItems: "center",
      marginTop: 8,
      justifyContent: "flex-end",
      flexDirection: isMobile ? "column" : "row",
    },
    btn: {
      padding: "11px 16px",
      borderRadius: 10,
      border: "none",
      cursor: "pointer",
      fontWeight: 700,
      fontSize: 15,
      boxShadow: "0 6px 14px rgba(15,22,50,0.06)",
      width: isMobile ? "100%" : "auto",
    },
    primary: { background: "#0f62fe", color: "#fff" },
    downloadBtn: { background: "#0b63ff", color: "#fff" },
    previewBox: {
      width: "100%",
      maxWidth: 360,
      padding: isMobile ? 12 : 16,
      borderRadius: 12,
      background: "#fbfbff",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 12,
      boxSizing: "border-box",
    },
    rules: { marginTop: 12, color: "#666", fontSize: 13, textAlign: isMobile ? "left" : "left" },
    error: { color: "#d64545", fontSize: 13, marginTop: 6 },
  };

  return (
    <div style={styles.container}>
      <div style={styles.wrapperRow}>
        {/* LEFT: form */}
        <div style={styles.leftColumn}>
          <div style={styles.card}>
            <h1 style={styles.heading}>Ticket Details</h1>
            <p style={styles.lead}>Fill the details and show the qr for getting passes.

            </p>

            <form onSubmit={handleGenerate} style={styles.form} noValidate>
              <div style={styles.row2}>
                <div>
<input
  aria-label="Name"
  type="text"
  value={name}
  onChange={(e) => {
    // allow: A–Z, a–z, spaces only
    const cleaned = e.target.value.replace(/[^A-Za-z\s]/g, "");
    setName(cleaned);
  }}
  style={styles.input}
/>

                  {nameError && <div style={styles.error}>{nameError}</div>}
                </div>

                <div>
                  <label style={styles.label}>Email</label>
                  <input
                    aria-label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={styles.input}
                    pattern={`^[^\\s@]+@(?:${allowedDomains.map(d => d.replace('.', '\\.')).join('|')})$`}
                    title={`Allowed domains: ${allowedDomains.join(', ')}`}
                  />
                  {emailError && <div style={styles.error}>{emailError}</div>}
                </div>
              </div>

              <div style={styles.row2}>
                <div>
                  <label style={styles.label}>Phone</label>
<input
  aria-label="Phone"
  type="tel"
  inputMode="numeric"
  maxLength={10}
  value={phone}
  onChange={(e) => {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.length > 10) digits = digits.slice(0, 10); // hard limit
    setPhone(digits);
  }}
  onKeyDown={(e) => {
    // block typing if length already 10
    const isDigit = /^[0-9]$/.test(e.key);

    if (phone.length >= 10 && isDigit) {
      e.preventDefault();
    }
  }}
  style={styles.input}
/>

                  {phoneError && <div style={styles.error}>{phoneError}</div>}
                </div>

                <div>
                  <label style={styles.label}>Gender</label>
                  <select
                    aria-label="Gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    style={styles.select}
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={styles.label}>College</label>
                <select
                  aria-label="College"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  style={styles.select}
                >
                  <option>Mithibai College</option>
                  <option>Other</option>
                </select>
              </div>

              <div style={styles.controls} className="qr-controls">
                <button
                  type="submit"
                  disabled={!isFormValid || loading}
                  style={{ ...styles.btn, ...styles.primary, opacity: !isFormValid || loading ? 0.7 : 1 }}
                >
                  {loading ? "Generating..." : "Generate QR"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: preview */}
        <div style={styles.rightColumn}>
          <div style={styles.previewBox} id="qr-preview" aria-label="QR preview">
            <h3 style={{ margin: 0, fontSize: 18 }}>QR Preview</h3>

            <div
              style={{
                width: qrPreviewSize,
                height: qrPreviewSize,
                display: "grid",
                placeItems: "center",
                background: qrBg,
                padding: 8,
                borderRadius: 8,
              }}
            >
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="QR code" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              ) : (
                <div style={{ color: "#999" }}>No QR yet</div>
              )}
            </div>

            <button
              onClick={handleDownload}
              disabled={!qrDataUrl}
              style={{
                ...styles.btn,
                ...styles.downloadBtn,
                width: "100%",
                opacity: !qrDataUrl ? 0.6 : 1,
                marginTop: 6,
              }}
            >
              Download PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
