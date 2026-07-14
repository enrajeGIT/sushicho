/* ============================================================
   REPOSITORY — couche d'accès aux données
   ------------------------------------------------------------
   L'interface (app.js) ne parle JAMAIS à IndexedDB directement :
   elle passe par les fonctions de ce fichier. Le jour du passage
   au multi-utilisateurs, seul CE fichier est réécrit pour parler
   à un serveur (Supabase, API...) — le reste de l'app ne bouge pas.

   Modèle de données (miroir d'un futur schéma serveur) :
   - visit : { id (uuid), userId, restaurant, date (YYYY-MM-DD),
               neta [ids], rating (0-5), comment,
               createdAt, updatedAt }
   - photo : { id (uuid), visitId, userId, order, createdAt }
             + blob binaire stocké séparément (comme un futur S3)
   ============================================================ */

const Repository = (() => {

  const DB_NAME = "sushicho";
  const DB_VERSION = 1;
  const USER_ID = "moi"; // deviendra l'id du compte connecté

  let db = null;

  /* ---------- utilitaires ---------- */

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  function now() { return new Date().toISOString(); }

  /* ---------- initialisation ---------- */

  function init() {
    return new Promise((resolve, reject) => {
      const rq = indexedDB.open(DB_NAME, DB_VERSION);
      rq.onupgradeneeded = e => {
        const d = e.target.result;
        if (!d.objectStoreNames.contains("visits"))
          d.createObjectStore("visits", { keyPath: "id" });
        if (!d.objectStoreNames.contains("photos")) {
          const s = d.createObjectStore("photos", { keyPath: "id" });
          s.createIndex("visitId", "visitId", { unique: false });
        }
        if (!d.objectStoreNames.contains("blobs"))
          d.createObjectStore("blobs"); // clé = id de la photo
      };
      rq.onsuccess = e => { db = e.target.result; resolve(); };
      rq.onerror = () => reject(rq.error);
    });
  }

  function tx(stores, mode, fn) {
    return new Promise((resolve, reject) => {
      const t = db.transaction(stores, mode);
      const out = fn(t);
      t.oncomplete = () => resolve(out && out.__result !== undefined ? out.__result : out);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }

  function reqAsPromise(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /* ---------- visites ---------- */

  async function createVisit(data) {
    const visit = {
      id: uuid(),
      userId: USER_ID,
      restaurant: (data.restaurant || "").trim(),
      date: data.date,
      neta: [...(data.neta || [])],
      rating: data.rating || 0,
      comment: (data.comment || "").trim(),
      createdAt: now(),
      updatedAt: now()
    };
    await tx(["visits"], "readwrite", t => t.objectStore("visits").put(visit));
    return visit;
  }

  async function updateVisit(id, data) {
    const visit = await getVisit(id);
    if (!visit) throw new Error("Visite introuvable : " + id);
    Object.assign(visit, {
      restaurant: (data.restaurant || "").trim(),
      date: data.date,
      neta: [...(data.neta || [])],
      rating: data.rating || 0,
      comment: (data.comment || "").trim(),
      updatedAt: now()
    });
    await tx(["visits"], "readwrite", t => t.objectStore("visits").put(visit));
    return visit;
  }

  function getVisit(id) {
    const t = db.transaction("visits");
    return reqAsPromise(t.objectStore("visits").get(id));
  }

  async function listVisits() {
    const t = db.transaction("visits");
    const all = await reqAsPromise(t.objectStore("visits").getAll());
    // plus récentes d'abord (par date de repas puis de saisie)
    return all.sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
  }

  async function deleteVisit(id) {
    const metas = await listPhotos(id);
    await tx(["visits", "photos", "blobs"], "readwrite", t => {
      t.objectStore("visits").delete(id);
      metas.forEach(m => {
        t.objectStore("photos").delete(m.id);
        t.objectStore("blobs").delete(m.id);
      });
    });
  }

  /* ---------- photos ---------- */

  async function addPhoto(visitId, blob) {
    const meta = { id: uuid(), visitId, userId: USER_ID, order: Date.now(), createdAt: now() };
    await tx(["photos", "blobs"], "readwrite", t => {
      t.objectStore("photos").put(meta);
      t.objectStore("blobs").put(blob, meta.id);
    });
    return meta;
  }

  async function listPhotos(visitId) {
    const t = db.transaction("photos");
    const idx = t.objectStore("photos").index("visitId");
    const metas = await reqAsPromise(idx.getAll(visitId));
    return metas.sort((a, b) => a.order - b.order);
  }

  function getPhotoBlob(photoId) {
    const t = db.transaction("blobs");
    return reqAsPromise(t.objectStore("blobs").get(photoId));
  }

  async function deletePhoto(photoId) {
    await tx(["photos", "blobs"], "readwrite", t => {
      t.objectStore("photos").delete(photoId);
      t.objectStore("blobs").delete(photoId);
    });
  }

  /* ---------- export / import (sauvegarde & future migration) ---------- */

  function blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(blob);
    });
  }

  async function dataURLToBlob(dataURL) {
    const res = await fetch(dataURL);
    return res.blob();
  }

  async function exportAll() {
    const visits = await listVisits();
    const t = db.transaction("photos");
    const metas = await reqAsPromise(t.objectStore("photos").getAll());
    const photos = [];
    for (const m of metas) {
      const blob = await getPhotoBlob(m.id);
      photos.push({ ...m, data: blob ? await blobToDataURL(blob) : null });
    }
    return {
      app: "sushicho",
      schemaVersion: 1,
      exportedAt: now(),
      userId: USER_ID,
      visits,
      photos
    };
  }

  // Fusionne une sauvegarde : les ids déjà présents sont ignorés.
  async function importAll(data) {
    if (!data || data.app !== "sushicho" || !Array.isArray(data.visits))
      throw new Error("Fichier de sauvegarde invalide.");
    const existing = new Set((await listVisits()).map(v => v.id));
    let added = 0;
    await tx(["visits"], "readwrite", t => {
      data.visits.forEach(v => {
        if (!existing.has(v.id)) { t.objectStore("visits").put(v); added++; }
      });
    });
    if (Array.isArray(data.photos)) {
      for (const p of data.photos) {
        if (!p.id || !p.data) continue;
        const already = await new Promise(res => {
          const q = db.transaction("photos").objectStore("photos").get(p.id);
          q.onsuccess = () => res(!!q.result);
          q.onerror = () => res(false);
        });
        if (already) continue;
        const blob = await dataURLToBlob(p.data);
        const meta = { id: p.id, visitId: p.visitId, userId: p.userId || USER_ID, order: p.order || 0, createdAt: p.createdAt || now() };
        await tx(["photos", "blobs"], "readwrite", t => {
          t.objectStore("photos").put(meta);
          t.objectStore("blobs").put(blob, p.id);
        });
      }
    }
    return { addedVisits: added };
  }

  /* ---------- API publique ---------- */

  return {
    init,
    createVisit, updateVisit, getVisit, listVisits, deleteVisit,
    addPhoto, listPhotos, getPhotoBlob, deletePhoto,
    exportAll, importAll
  };

})();
