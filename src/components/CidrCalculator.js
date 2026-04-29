"use client";

import { useMemo, useState } from "react";
import { calculateCidr, parseIPv4, parsePrefix } from "@/lib/ip-utils";

export default function CidrCalculator() {
  const [ipAddress, setIpAddress] = useState("192.168.1.10");
  const [prefix, setPrefix] = useState("24");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const inputError = useMemo(() => {
    const ipValidation = parseIPv4(ipAddress);
    if (ipValidation.error) return ipValidation.error;

    const prefixValidation = parsePrefix(prefix);
    if (prefixValidation.error) return prefixValidation.error;

    return "";
  }, [ipAddress, prefix]);

  const canCalculate = !inputError;

  const handleCalculate = (event) => {
    event.preventDefault();
    const computed = calculateCidr(ipAddress, prefix);
    if (computed.error) {
      setError(computed.error);
      setResult(null);
      return;
    }
    setError("");
    setResult(computed);
  };

  const handleReset = () => {
    setIpAddress("");
    setPrefix("24");
    setError("");
    setResult(null);
  };

  return (
    <section className="card">
      <h2>Kalkulator CIDR</h2>
      <p className="helper-text">
        Hitung subnet mask, jumlah host, dan range IP berdasarkan alamat IPv4 dan prefix CIDR.
      </p>

      <form className="form-grid" onSubmit={handleCalculate}>
        <label className="field">
          <span>Alamat IP</span>
          <input
            type="text"
            value={ipAddress}
            onChange={(event) => setIpAddress(event.target.value)}
            placeholder="192.168.1.10"
            aria-invalid={Boolean(inputError)}
          />
        </label>

        <label className="field">
          <span>Prefix CIDR</span>
          <input
            type="number"
            min="0"
            max="32"
            value={prefix}
            onChange={(event) => setPrefix(event.target.value)}
            aria-invalid={Boolean(inputError)}
          />
        </label>

        {inputError ? <p className="error-text">{inputError}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}

        <div className="actions">
          <button type="submit" disabled={!canCalculate}>
            Hitung CIDR
          </button>
          <button type="button" className="ghost" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {result ? (
        <div className="result-block">
          <h3>Ringkasan Subnet</h3>
          <div className="table-wrapper">
            <table>
              <tbody>
                <tr>
                  <th>Input</th>
                  <td>
                    <span className="badge">
                      {result.inputIp}/{result.prefix}
                    </span>
                  </td>
                </tr>
                <tr>
                  <th>Subnet Mask</th>
                  <td>{result.subnetMask}</td>
                </tr>
                <tr>
                  <th>Wildcard Mask</th>
                  <td>{result.wildcardMask}</td>
                </tr>
                <tr>
                  <th>Total Alamat</th>
                  <td>{result.totalAddresses.toLocaleString("id-ID")}</td>
                </tr>
                <tr>
                  <th>Jumlah Host Usable</th>
                  <td>{result.usableHosts.toLocaleString("id-ID")}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Tabel Range IP</h3>
          {result.allSubnets ? (
            <p className="helper-text">
              Menampilkan daftar subnet /{result.prefix} di dalam blok {result.allSubnets.parentCidr}.
              {result.allSubnets.totalInParent > result.allSubnets.shown && 
                ` (Hanya menampilkan ${result.allSubnets.shown} dari ${result.allSubnets.totalInParent} subnet)`}
            </p>
          ) : null}
          
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>IP Network</th>
                  <th>IP Awal (First Usable)</th>
                  <th>IP Akhir (Last Usable)</th>
                  <th>IP Broadcast</th>
                </tr>
              </thead>
              <tbody>
                {result.allSubnets ? (
                  result.allSubnets.list.map((sub, idx) => (
                    <tr key={sub.networkAddress} style={sub.isCurrent ? { backgroundColor: "#eef2ff", fontWeight: "bold" } : {}}>
                      <td>{idx + 1}</td>
                      <td>
                        {sub.networkAddress}
                        {sub.isCurrent && <span style={{ marginLeft: "8px", fontSize: "0.7rem", color: "var(--primary)" }}>[CURRENT]</span>}
                      </td>
                      <td>{sub.firstUsable}</td>
                      <td>{sub.lastUsable}</td>
                      <td>{sub.broadcastAddress}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td>1</td>
                    <td>{result.networkAddress}</td>
                    <td>{result.firstUsable}</td>
                    <td>{result.lastUsable}</td>
                    <td>{result.broadcastAddress}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
