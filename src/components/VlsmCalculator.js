"use client";

import { useMemo, useState } from "react";
import { calculateVlsm, parseCidrNotation } from "@/lib/ip-utils";

export default function VlsmCalculator() {
  const [baseNetwork, setBaseNetwork] = useState("192.168.10.0/24");
  const [subnetCount, setSubnetCount] = useState("4");
  const [hostRows, setHostRows] = useState([
    { id: 1, value: "100" },
    { id: 2, value: "50" },
    { id: 3, value: "20" },
    { id: 4, value: "10" }
  ]);
  const [nextId, setNextId] = useState(5);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const inputError = useMemo(() => {
    const baseValidation = parseCidrNotation(baseNetwork);
    if (baseValidation.error) return `Base network: ${baseValidation.error}`;

    if (hostRows.length === 0) return "Tambahkan setidaknya satu kebutuhan host.";

    for (const row of hostRows) {
      if (!row.value || !/^\d+$/.test(row.value) || Number(row.value) <= 0) {
        return "Semua nilai host harus berupa angka positif.";
      }
    }

    return "";
  }, [baseNetwork, hostRows]);

  const handleGenerateSubnets = () => {
    const count = parseInt(subnetCount);
    if (isNaN(count) || count <= 0) {
      setError("Jumlah subnet harus berupa angka positif.");
      return;
    }
    if (count > 128) {
      setError("Maksimal 128 subnet untuk menjaga performa.");
      return;
    }

    const newRows = [];
    for (let i = 0; i < count; i++) {
      newRows.push({ id: i + 1, value: "" });
    }
    setHostRows(newRows);
    setNextId(count + 1);
    setError("");
    setResult(null);
  };

  const addHostRow = () => {
    setHostRows([...hostRows, { id: nextId, value: "" }]);
    setNextId(nextId + 1);
  };

  const removeHostRow = (id) => {
    setHostRows(hostRows.filter((row) => row.id !== id));
  };

  const updateHostValue = (id, value) => {
    setHostRows(hostRows.map((row) => (row.id === id ? { ...row, value } : row)));
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    const hostsString = hostRows.map((row) => row.value).join(",");
    const computed = calculateVlsm(baseNetwork, hostsString);
    if (computed.error) {
      setError(computed.error);
      setResult(null);
      return;
    }
    setError("");
    setResult(computed);
  };

  const handleReset = () => {
    setBaseNetwork("192.168.10.0/24");
    setSubnetCount("4");
    setHostRows([
      { id: 1, value: "100" },
      { id: 2, value: "50" },
      { id: 3, value: "20" },
      { id: 4, value: "10" }
    ]);
    setNextId(5);
    setError("");
    setResult(null);
  };

  return (
    <section className="card">
      <h2>Kalkulator VLSM</h2>
      <p className="helper-text">
        Alokasi subnet berdasarkan kebutuhan host per jaringan.
      </p>

      <div className="form-grid">
        <label className="field">
          <span>Base Network</span>
          <input
            type="text"
            value={baseNetwork}
            onChange={(event) => setBaseNetwork(event.target.value)}
            placeholder="10.10.0.0/16"
            aria-invalid={Boolean(inputError && inputError.includes("Base"))}
          />
        </label>

        <div className="field" style={{ border: "2px solid var(--black)", padding: "16px", background: "#fafafa" }}>
          <span>Konfigurasi Subnet</span>
          <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
            <input
              type="number"
              min="1"
              max="128"
              value={subnetCount}
              onChange={(e) => setSubnetCount(e.target.value)}
              placeholder="Jumlah Subnet"
              style={{ flex: 1 }}
            />
            <button type="button" onClick={handleGenerateSubnets}>
              Generate
            </button>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleCalculate}>
          <div className="field">
            <span>Kebutuhan Host</span>
            <div className="host-inputs-list">
              {hostRows.map((row, index) => (
                <div key={row.id} className="host-input-row">
                  <div style={{ minWidth: "100px", fontWeight: "800", fontSize: "0.8rem" }}>HOST {index + 1}</div>
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => updateHostValue(row.id, e.target.value)}
                    placeholder="Kapasitas"
                  />
                  <button
                    type="button"
                    className="danger"
                    onClick={() => removeHostRow(row.id)}
                    title="Hapus"
                    style={{ padding: "8px 16px" }}
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="ghost"
              onClick={addHostRow}
              style={{ marginTop: "12px", width: "100%", borderStyle: "dashed" }}
            >
              + Baris Baru
            </button>
          </div>

          {inputError ? <p className="error-text">{inputError}</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          <div className="actions">
            <button type="submit" disabled={Boolean(inputError)}>
              Hitung VLSM
            </button>
            <button type="button" className="ghost" onClick={handleReset}>
              Reset Semua
            </button>
          </div>
        </form>
      </div>

      {result ? (
        <div className="result-block">
          <h3>Hasil Alokasi Subnet</h3>
          <p className="helper-text">
            Base Network: <strong>{result.baseNetwork}</strong> ({result.baseRange})
          </p>
          <p className="helper-text">
            Alamat terpakai: {result.usedAddresses.toLocaleString("id-ID")} | Sisa alamat:{" "}
            {result.remainingAddresses.toLocaleString("id-ID")}
          </p>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Subnet</th>
                  <th>Host Diminta</th>
                  <th>CIDR</th>
                  <th>Subnet Mask</th>
                  <th>Network</th>
                  <th>First IP</th>
                  <th>Last IP</th>
                  <th>Broadcast</th>
                  <th>Host Usable</th>
                </tr>
              </thead>
              <tbody>
                {result.subnets.map((subnet, index) => (
                  <tr key={`${subnet.cidr}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{subnet.requestedHosts}</td>
                    <td>{subnet.cidr}</td>
                    <td>{subnet.subnetMask}</td>
                    <td>{subnet.networkAddress}</td>
                    <td>{subnet.firstUsable}</td>
                    <td>{subnet.lastUsable}</td>
                    <td>{subnet.broadcastAddress}</td>
                    <td>{subnet.usableHosts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
