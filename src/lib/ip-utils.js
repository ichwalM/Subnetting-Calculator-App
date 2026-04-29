const MAX_UINT32 = 0xffffffff;

export function parseIPv4(value) {
  const raw = value.trim();
  if (!raw) {
    return { error: "Alamat IP wajib diisi." };
  }

  const parts = raw.split(".");
  if (parts.length !== 4) {
    return { error: "Format IP tidak valid. Gunakan format x.x.x.x." };
  }

  const octets = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) {
      return { error: "IP hanya boleh berisi angka dan titik." };
    }
    const parsed = Number(part);
    if (parsed < 0 || parsed > 255) {
      return { error: "Setiap oktet IP harus berada di rentang 0-255." };
    }
    octets.push(parsed);
  }

  const intValue =
    ((octets[0] << 24) >>> 0) +
    ((octets[1] << 16) >>> 0) +
    ((octets[2] << 8) >>> 0) +
    (octets[3] >>> 0);

  return {
    intValue: intValue >>> 0,
    normalized: octets.join("."),
    octets
  };
}

export function intToIPv4(intValue) {
  const n = intValue >>> 0;
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255
  ].join(".");
}

export function parsePrefix(value) {
  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) {
    return { error: "Prefix CIDR harus berupa angka 0-32." };
  }

  const prefix = Number(raw);
  if (prefix < 0 || prefix > 32) {
    return { error: "Prefix CIDR harus berada di rentang 0-32." };
  }

  return { prefix };
}

export function prefixToMaskInt(prefix) {
  if (prefix === 0) {
    return 0;
  }
  return (MAX_UINT32 << (32 - prefix)) >>> 0;
}

export function prefixToMask(prefix) {
  return intToIPv4(prefixToMaskInt(prefix));
}

export function wildcardFromPrefix(prefix) {
  return intToIPv4((~prefixToMaskInt(prefix)) >>> 0);
}

export function calculateCidr(ipInput, prefixInput) {
  const ip = parseIPv4(ipInput);
  if (ip.error) {
    return { error: ip.error };
  }

  const prefixResult = parsePrefix(prefixInput);
  if (prefixResult.error) {
    return { error: prefixResult.error };
  }

  const { prefix } = prefixResult;
  const maskInt = prefixToMaskInt(prefix);
  const network = (ip.intValue & maskInt) >>> 0;
  const broadcast = (network | (~maskInt >>> 0)) >>> 0;

  let firstUsable = "-";
  let lastUsable = "-";
  let usableHosts = 0;
  const totalAddresses = 2 ** (32 - prefix);

  if (prefix === 31) {
    firstUsable = intToIPv4(network);
    lastUsable = intToIPv4(broadcast);
    usableHosts = 2;
  } else if (prefix === 32) {
    usableHosts = 0;
  } else {
    firstUsable = intToIPv4((network + 1) >>> 0);
    lastUsable = intToIPv4((broadcast - 1) >>> 0);
    usableHosts = totalAddresses - 2;
  }

  return {
    inputIp: ip.normalized,
    prefix,
    subnetMask: intToIPv4(maskInt),
    wildcardMask: wildcardFromPrefix(prefix),
    networkAddress: intToIPv4(network),
    broadcastAddress: intToIPv4(broadcast),
    firstUsable,
    lastUsable,
    totalAddresses,
    usableHosts,
    allSubnets: getAllSubnetsInRange(network, prefix)
  };
}

function getAllSubnetsInRange(currentNetworkInt, prefix) {
  // Tentukan boundary berdasarkan kelas IP untuk membatasi jumlah subnet yang ditampilkan
  // Class A: /8, Class B: /16, Class C: /24
  let parentPrefix = 24;
  const firstOctet = (currentNetworkInt >>> 24) & 255;

  if (firstOctet >= 1 && firstOctet <= 126) parentPrefix = 8;
  else if (firstOctet >= 128 && firstOctet <= 191) parentPrefix = 16;
  else if (firstOctet >= 192 && firstOctet <= 223) parentPrefix = 24;

  // Jika prefix input lebih kecil atau sama dengan parent, kita hanya tampilkan 1 (dirinya sendiri)
  // Atau jika prefix terlalu kecil (misal /8 tapi mau lihat semua /30), kita batasi agar tidak crash
  if (prefix <= parentPrefix) {
    return null; // Akan ditangani di UI untuk hanya tampilkan 1 row
  }

  const subnets = [];
  const parentMaskInt = prefixToMaskInt(parentPrefix);
  const parentNetwork = (currentNetworkInt & parentMaskInt) >>> 0;
  const subnetSize = 2 ** (32 - prefix);
  const parentSize = 2 ** (32 - parentPrefix);

  // Batasi maksimal 256 subnet untuk keamanan performa
  const maxSubnets = Math.min(parentSize / subnetSize, 256);

  for (let i = 0; i < maxSubnets; i++) {
    const netInt = (parentNetwork + i * subnetSize) >>> 0;
    const brdInt = (netInt + subnetSize - 1) >>> 0;

    let firstUsable = "-";
    let lastUsable = "-";

    if (prefix === 31) {
      firstUsable = intToIPv4(netInt);
      lastUsable = intToIPv4(brdInt);
    } else if (prefix === 32) {
      // stay "-"
    } else {
      firstUsable = intToIPv4((netInt + 1) >>> 0);
      lastUsable = intToIPv4((brdInt - 1) >>> 0);
    }

    subnets.push({
      networkAddress: intToIPv4(netInt),
      firstUsable,
      lastUsable,
      broadcastAddress: intToIPv4(brdInt),
      isCurrent: netInt === currentNetworkInt
    });
  }

  return {
    list: subnets,
    parentCidr: `${intToIPv4(parentNetwork)}/${parentPrefix}`,
    totalInParent: parentSize / subnetSize,
    shown: maxSubnets
  };
}

export function parseCidrNotation(value) {
  const raw = value.trim();
  if (!raw.includes("/")) {
    return { error: "Gunakan format CIDR, contoh: 192.168.1.0/24." };
  }

  const [ipPart, prefixPart] = raw.split("/");
  const ip = parseIPv4(ipPart || "");
  if (ip.error) {
    return { error: ip.error };
  }
  const prefixResult = parsePrefix(prefixPart || "");
  if (prefixResult.error) {
    return { error: prefixResult.error };
  }

  return {
    ip: ip.intValue,
    ipNormalized: ip.normalized,
    prefix: prefixResult.prefix
  };
}

function requiredPrefixForHosts(hostCount) {
  if (!Number.isInteger(hostCount) || hostCount <= 0) {
    return { error: "Kebutuhan host harus bilangan bulat positif." };
  }

  // Rumus VLSM standar: host + network + broadcast.
  const neededAddresses = hostCount + 2;
  const hostBits = Math.ceil(Math.log2(neededAddresses));
  const prefix = 32 - hostBits;

  if (prefix < 0) {
    return { error: `Kebutuhan host ${hostCount} terlalu besar untuk IPv4.` };
  }

  return { prefix };
}

export function parseHostRequirements(value) {
  const cleaned = value.trim();
  if (!cleaned) {
    return { error: "Masukkan kebutuhan host, contoh: 100, 50, 20, 10." };
  }

  const chunks = cleaned.split(/[,\s;]+/).filter(Boolean);
  if (chunks.length === 0) {
    return { error: "Daftar host tidak boleh kosong." };
  }

  const hostCounts = [];
  for (const chunk of chunks) {
    if (!/^\d+$/.test(chunk)) {
      return { error: `Nilai host "${chunk}" tidak valid.` };
    }
    const count = Number(chunk);
    if (!Number.isSafeInteger(count) || count <= 0) {
      return { error: `Nilai host "${chunk}" harus > 0.` };
    }
    hostCounts.push(count);
  }

  return { hostCounts };
}

export function calculateVlsm(baseNetworkInput, hostsInput) {
  const parsedBase = parseCidrNotation(baseNetworkInput);
  if (parsedBase.error) {
    return { error: `Base network tidak valid: ${parsedBase.error}` };
  }

  const hosts = parseHostRequirements(hostsInput);
  if (hosts.error) {
    return { error: hosts.error };
  }

  const baseMaskInt = prefixToMaskInt(parsedBase.prefix);
  const baseNetwork = (parsedBase.ip & baseMaskInt) >>> 0;
  const baseBroadcast = (baseNetwork | (~baseMaskInt >>> 0)) >>> 0;
  const baseSize = 2 ** (32 - parsedBase.prefix);

  const requested = hosts.hostCounts
    .map((hostCount, index) => ({ hostCount, index }))
    .sort((a, b) => b.hostCount - a.hostCount);

  const allocations = [];
  let cursor = baseNetwork;

  for (const req of requested) {
    const prefixInfo = requiredPrefixForHosts(req.hostCount);
    if (prefixInfo.error) {
      return { error: prefixInfo.error };
    }

    const subnetPrefix = prefixInfo.prefix;
    const subnetSize = 2 ** (32 - subnetPrefix);

    if (subnetPrefix < parsedBase.prefix) {
      return {
        error: `Kebutuhan ${req.hostCount} host memerlukan subnet /${subnetPrefix}, lebih besar dari base /${parsedBase.prefix}.`
      };
    }

    if (cursor + subnetSize - 1 > baseBroadcast) {
      return {
        error: "Alamat tidak cukup. Kurangi jumlah host atau gunakan base network lebih besar."
      };
    }

    const network = cursor >>> 0;
    const broadcast = (cursor + subnetSize - 1) >>> 0;
    const firstUsable = subnetPrefix >= 31 ? intToIPv4(network) : intToIPv4((network + 1) >>> 0);
    const lastUsable = subnetPrefix >= 31 ? intToIPv4(broadcast) : intToIPv4((broadcast - 1) >>> 0);
    const usableHosts = subnetPrefix === 31 ? 2 : subnetPrefix === 32 ? 0 : subnetSize - 2;

    allocations.push({
      requestOrder: req.index,
      requestedHosts: req.hostCount,
      cidr: `${intToIPv4(network)}/${subnetPrefix}`,
      subnetMask: prefixToMask(subnetPrefix),
      networkAddress: intToIPv4(network),
      firstUsable,
      lastUsable,
      broadcastAddress: intToIPv4(broadcast),
      usableHosts,
      totalAddresses: subnetSize
    });

    cursor = (broadcast + 1) >>> 0;
  }

  allocations.sort((a, b) => a.requestOrder - b.requestOrder);

  const usedAddresses = allocations.reduce((sum, item) => sum + item.totalAddresses, 0);
  const remainingAddresses = baseSize - usedAddresses;

  return {
    baseNetwork: `${intToIPv4(baseNetwork)}/${parsedBase.prefix}`,
    baseRange: `${intToIPv4(baseNetwork)} - ${intToIPv4(baseBroadcast)}`,
    usedAddresses,
    remainingAddresses,
    subnets: allocations
  };
}
