(function () {
  "use strict";

  const DB_NAME = "compusat-auth";
  const STORE_NAME = "profiles";
  const ITERATIONS = 210000;
  const encoder = new TextEncoder();
  const failedAttempts = new Map();

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STORE_NAME)) {
          database.createObjectStore(STORE_NAME, { keyPath: "email" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error("Could not open the local profile database."));
    });
  }

  async function storeRequest(mode, value) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, mode === "get" ? "readonly" : "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = mode === "get" ? store.get(value) : store.put(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error("Could not access the local profile."));
      transaction.oncomplete = () => database.close();
    });
  }

  function bytesToBase64(bytes) {
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }

  function base64ToBytes(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  }

  async function derive(password, salt) {
    const material = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      "PBKDF2",
      false,
      ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
      material,
      256,
    );
    return new Uint8Array(bits);
  }

  function normalizeEmail(email) {
    return String(email).trim().toLowerCase();
  }

  function randomId() {
    return bytesToBase64(crypto.getRandomValues(new Uint8Array(24)));
  }

  function setSession(profile) {
    sessionStorage.setItem("compusat_session", randomId());
    localStorage.setItem(
      "compusat_profile",
      JSON.stringify({ name: profile.name, email: profile.email, guest: Boolean(profile.guest) }),
    );
    return { name: profile.name, email: profile.email, guest: Boolean(profile.guest) };
  }

  function secureEqual(left, right) {
    if (left.length !== right.length) return false;
    let difference = 0;
    for (let index = 0; index < left.length; index += 1) {
      difference |= left[index] ^ right[index];
    }
    return difference === 0;
  }

  function failureDelay(email) {
    const attempt = failedAttempts.get(email);
    const count = Number(attempt?.count || 0);
    const blockedUntil = Number(attempt?.blockedUntil || 0);
    return { count, remaining: Math.max(0, blockedUntil - Date.now()) };
  }

  function recordFailure(email) {
    const attempt = failedAttempts.get(email);
    const count = Number(attempt?.count || 0) + 1;
    const delay = count >= 5 ? Math.min(30000, 1000 * 2 ** (count - 5)) : 0;
    failedAttempts.set(email, { count, blockedUntil: Date.now() + delay });
    return delay;
  }

  function clearFailures(email) {
    failedAttempts.delete(email);
  }

  async function signUp({ name, email, password }) {
    const safeName = String(name).trim().slice(0, 60);
    const safeEmail = normalizeEmail(email);
    if (!safeName || !safeEmail || typeof password !== "string" || password.length < 8) {
      throw new Error("Profile information is incomplete.");
    }
    const existing = await storeRequest("get", safeEmail);
    if (existing) throw new Error("A profile with this email already exists.");

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derive(password, salt);
    const profile = {
      name: safeName,
      email: safeEmail,
      salt: bytesToBase64(salt),
      hash: bytesToBase64(hash),
      iterations: ITERATIONS,
      createdAt: Date.now(),
    };
    await storeRequest("put", profile);
    return setSession(profile);
  }

  async function logIn({ email, password }) {
    const safeEmail = normalizeEmail(email);
    const throttle = failureDelay(safeEmail);
    if (throttle.remaining > 0) {
      throw new Error(`Too many attempts. Please wait ${Math.ceil(throttle.remaining / 1000)} seconds.`);
    }

    const profile = await storeRequest("get", safeEmail);
    if (!profile) {
      recordFailure(safeEmail);
      throw new Error("Incorrect email or password.");
    }

    const derived = await derive(password, base64ToBytes(profile.salt));
    if (!secureEqual(derived, base64ToBytes(profile.hash))) {
      const delay = recordFailure(safeEmail);
      const suffix = delay ? ` Please wait ${Math.ceil(delay / 1000)} seconds.` : "";
      throw new Error(`Incorrect email or password.${suffix}`);
    }

    clearFailures(safeEmail);
    return setSession(profile);
  }

  async function signInWithGoogle({ name, email, googleSub }) {
    const safeName = String(name || "").trim().slice(0, 60);
    const safeEmail = normalizeEmail(email);
    if (!safeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
      throw new Error("Could not retrieve an email address from your Google account.");
    }
    const existing = await storeRequest("get", safeEmail);
    const profile = {
      ...(existing || {}),
      name: safeName || (existing && existing.name) || safeEmail.split("@")[0],
      email: safeEmail,
      google: true,
      googleSub: String(googleSub || ""),
      createdAt: existing?.createdAt || Date.now(),
    };
    await storeRequest("put", profile);
    return setSession(profile);
  }

  function continueAsGuest() {
    return setSession({ name: "Guest", email: "", guest: true });
  }

  function logOut() {
    sessionStorage.removeItem("compusat_session");
  }

  function currentUser() {
    if (!sessionStorage.getItem("compusat_session")) return null;
    try {
      const profile = JSON.parse(localStorage.getItem("compusat_profile") || "null");
      if (!profile || typeof profile.name !== "string" || typeof profile.email !== "string") return null;
      let name = profile.name;
      if (profile.guest && (name === "Mehmon" || name === "Меҳмон")) {
        name = "Guest";
        localStorage.setItem("compusat_profile", JSON.stringify({ ...profile, name }));
      }
      return { name, email: profile.email, guest: Boolean(profile.guest) };
    } catch {
      return null;
    }
  }

  window.CompuAuth = Object.freeze({ signUp, logIn, signInWithGoogle, logOut, currentUser, continueAsGuest });
})();
