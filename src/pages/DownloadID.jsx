import React, { useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import axios from "axios";
import bg from "../assets/member-card.png";
import "./DownloadID.css";
import { useNavigate } from "react-router-dom";

export default function DownloadID() {
  const navigate = useNavigate(); 
  const cardRef = useRef(null);

  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [candidate, setCandidate] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /* ---------------- VERIFY CANDIDATE ---------------- */
  const handleVerify = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/verify-candidate/",
        {
          mobile: mobile.trim(),
          password: password.trim(),
        }
      );

      if (res.data.success) {
        const data = res.data.candidate;

        // ✅ Cloudinary already gives FULL URL
        // Just trust backend
        setCandidate(data);
      } else {
        setError(res.data.message || "Invalid credentials");
        setCandidate(null);
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again.");
      setCandidate(null);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- DOWNLOAD ID CARD ---------------- */
  const downloadID = async () => {
    if (!cardRef.current) return;

    try {
      // wait for all images
      const images = cardRef.current.querySelectorAll("img");
      await Promise.all(
        Array.from(images).map(
          (img) =>
            new Promise((resolve) => {
              if (img.complete) resolve();
              else img.onload = resolve;
            })
        )
      );

      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        width: 1011,
        height: 638,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `${candidate.name}-ID.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Download failed", err);
      alert("Failed to download ID card");
    }
  };

  return (
    <div className="download-page">
      <h2 className="page-title">Download Member ID</h2>

      {/* ---------- LOGIN ---------- */}
      {!candidate && (
        <div className="login-box">
          <input
            type="tel"
            placeholder="Mobile Number"
            value={mobile}
            maxLength="10"
            onChange={(e) => setMobile(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={handleVerify} disabled={loading}>
            {loading ? "Verifying..." : "Verify"}
          </button>

          {error && <p className="error">{error}</p>}
          <p
  style={{ color: "#2563eb", cursor: "pointer", marginTop: "10px" }}
  onClick={() => navigate("/forgot-password")}
>
  Forgot Password?
</p>
        </div>
      )}

      {/* ---------- ID CARD ---------- */}
      {candidate && (
        <>
          <div className="id-card" ref={cardRef}>
            <img src={bg} alt="Member ID" className="id-bg" />

            <div className="id-overlay">
              <h1 className="party-title">பசுமை பாரத மக்கள் கட்சி</h1>
<div className="card-body">
  <div className="details">
    <p><span>Member ID</span> : PBMK-{String(candidate.id).padStart(6, "0")}</p>
    <p><span>Name</span> : {candidate.name}</p>
    <p><span>Mobile</span> : {candidate.mobile}</p>
    <p><span>District</span> : {candidate.district}</p>
  </div>

  <div className="photo-box">
    {candidate.photo ? (
      <img
        src={candidate.photo}
        alt="Member"
        className="member-photo"
        crossOrigin="anonymous"
      />
    ) : (
      <div className="photo-placeholder">Photo</div>
    )}
  </div>
</div>

              <div className="card-footer">
                <span>www.pbmktn.org</span>
                <span>@pbmk_official</span>
              </div>
            </div>
          </div>

          <button className="download-btn" onClick={downloadID}>
            Download ID Card
          </button>
        </>
      )}
    </div>
  );
}
