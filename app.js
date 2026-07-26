/* ============================================================
   寿司帖 — logique de l'interface (V2)
   L'app ne parle au stockage que via Repository (repository.js).
   Navigation par hash : #/visites, #/restaurant/<nom>, #/visite/<id>,
   #/nouvelle, #/edit/<id>, #/collection, #/neta/<id>

   Nouveauté V2 — saisie en 2 étapes :
     Étape 1 (au comptoir)  : restaurant + date + coche des neta
       · recherche collante en haut
       · section "Vos habitués" (neta les plus cochés)
       · catégories repliées en accordéons (compteur de cochés)
       · barre flottante "N cochés · Continuer"
     Étape 2 (au calme)     : note, photos, commentaire — tout optionnel
   ============================================================ */

(function () {
  "use strict";

  const view = document.getElementById("view");
  const toast = document.getElementById("toast");
  let objectURLs = [];   // URLs à révoquer au changement de vue
  let toastTimer = null;

  /* ================= utilitaires ================= */

  const NETA_BY_ID = Object.fromEntries(NETA.map(n => [n.id, n]));
  const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v);
    }
    children.flat().forEach(c => {
      if (c === null || c === undefined) return;
      el.append(c.nodeType ? c : document.createTextNode(c));
    });
    return el;
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function stars(rating) {
    const s = h("span", { class: "stars", "aria-label": rating ? rating + " sur 5" : "non noté" });
    for (let i = 1; i <= 5; i++) {
      s.append(h("span", { class: i <= rating ? "" : "off" }, "★"));
    }
    return s;
  }

  function fmtDate(iso) {
    try {
      return new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return iso; }
  }

  function trackURL(url) { objectURLs.push(url); return url; }
  function releaseURLs() { objectURLs.forEach(u => URL.revokeObjectURL(u)); objectURLs = []; }

  async function photoImg(meta, alt) {
    const blob = await Repository.getPhotoBlob(meta.id);
    if (!blob) return null;
    return h("img", { src: trackURL(URL.createObjectURL(blob)), alt: alt || "Photo" });
  }

  // Compression : max 1280 px, JPEG qualité 0.75
  async function compressImage(file) {
    const bmp = await createImageBitmap(file).catch(() => null);
    if (!bmp) return file;
    const MAX = 1280;
    const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return new Promise(res => canvas.toBlob(b => res(b || file), "image/jpeg", 0.75));
  }

  /* ================= agrégations ================= */

  function groupByRestaurant(visits) {
    const map = new Map();
    visits.forEach(v => {
      const key = norm(v.restaurant);
      if (!map.has(key)) map.set(key, { name: v.restaurant, visits: [], neta: new Set() });
      const g = map.get(key);
      g.visits.push(v);
      v.neta.forEach(id => g.neta.add(id));
    });
    return [...map.values()].sort((a, b) =>
      (b.visits[0].date || "").localeCompare(a.visits[0].date || ""));
  }

  function netaStats(visits) {
    const stats = {};
    visits.forEach(v => {
      v.neta.forEach(id => {
        if (!stats[id]) stats[id] = { count: 0, restaurants: new Map(), lastDate: "" };
        const s = stats[id];
        s.count++;
        if (v.date > s.lastDate) s.lastDate = v.date;
        const key = norm(v.restaurant);
        if (!s.restaurants.has(key)) s.restaurants.set(key, { name: v.restaurant, dates: [] });
        s.restaurants.get(key).dates.push(v.date);
      });
    });
    return stats;
  }

  // Les neta les plus souvent cochés (pour la section "Vos habitués")
  function frequentNeta(visits, limit) {
    const freq = {};
    visits.forEach(v => v.neta.forEach(id => { freq[id] = (freq[id] || 0) + 1; }));
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit || 12)
      .map(([id]) => NETA_BY_ID[id])
      .filter(Boolean);
  }

  /* ================= navigation ================= */

  function go(hash) { location.hash = hash; }

  function setNav(active) {
    document.getElementById("nav-visites").classList.toggle("active", active === "visites");
    document.getElementById("nav-collection").classList.toggle("active", active === "collection");
  }

  async function route() {
    releaseURLs();
    window.scrollTo(0, 0);
    const parts = (location.hash || "#/visites").slice(2).split("/");
    const [page, arg] = [parts[0], decodeURIComponent(parts.slice(1).join("/") || "")];
    setNav(page === "collection" || page === "neta" ? "collection" : (page === "nouvelle" || page === "edit") ? "" : "visites");
    try {
      if (page === "collection") await renderCollection();
      else if (page === "neta") await renderNetaDetail(arg);
      else if (page === "restaurant") await renderRestaurant(arg);
      else if (page === "visite") await renderVisitDetail(arg);
      else if (page === "nouvelle") await renderForm(null);
      else if (page === "edit") await renderForm(arg);
      else await renderVisits();
    } catch (err) {
      console.error(err);
      view.replaceChildren(h("div", { class: "empty" },
        h("span", { class: "kanji" }, "困"),
        h("p", {}, "Une erreur est survenue : " + err.message)));
    }
  }

  function backBtn(hash, label) {
    return h("div", { class: "back-row" },
      h("button", { class: "back-btn", onclick: () => go(hash) },
        h("span", { html: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>' }),
        label));
  }

  /* ================= vue : liste des restaurants ================= */

  async function renderVisits() {
    const visits = await Repository.listVisits();
    const groups = groupByRestaurant(visits);

    const frag = [h("div", { class: "view-title" }, "Restaurants visités",
      h("span", { class: "count-badge" }, String(groups.length)))];

    if (!groups.length) {
      frag.push(h("div", { class: "empty" },
        h("span", { class: "kanji" }, "始"),
        h("p", {}, "Aucune visite pour l'instant. Touchez le bouton + pour enregistrer votre premier omakase !")));
    }

    groups.forEach(g => {
      const totalNeta = g.neta.size;
      const avg = g.visits.filter(v => v.rating).length
        ? g.visits.filter(v => v.rating).reduce((s, v) => s + v.rating, 0) / g.visits.filter(v => v.rating).length
        : 0;
      const kanjis = [...g.neta].slice(0, 12).map(id => NETA_BY_ID[id] ? NETA_BY_ID[id].kanji : id);
      const card = h("button", { class: "card", onclick: () => go("#/restaurant/" + encodeURIComponent(g.name)) },
        h("div", { class: "card-top" },
          h("span", { class: "card-name" }, g.name),
          h("span", { class: "card-meta" }, g.visits.length + " visite" + (g.visits.length > 1 ? "s" : ""))),
        h("div", { class: "card-top" },
          avg ? stars(Math.round(avg)) : h("span", { class: "card-meta" }, "non noté"),
          h("span", { class: "card-meta" }, totalNeta + " neta goûtés")),
        h("div", { class: "kanji-chips" },
          kanjis.map(k => h("span", { class: "kchip" }, k)),
          g.neta.size > 12 ? h("span", { class: "kchip more" }, "+" + (g.neta.size - 12)) : null));
      frag.push(card);
    });

    view.replaceChildren(...frag);
  }

  /* ================= vue : un restaurant ================= */

  async function renderRestaurant(name) {
    const visits = (await Repository.listVisits()).filter(v => norm(v.restaurant) === norm(name));
    if (!visits.length) { go("#/visites"); return; }

    const frag = [
      backBtn("#/visites", "Restaurants"),
      h("div", { class: "view-title" }, visits[0].restaurant,
        h("span", { class: "count-badge" }, visits.length + " visite" + (visits.length > 1 ? "s" : "")))
    ];

    for (const v of visits) {
      const card = h("button", { class: "card", onclick: () => go("#/visite/" + v.id) },
        h("div", { class: "card-top" },
          h("span", { class: "card-name" }, fmtDate(v.date)),
          stars(v.rating)),
        h("div", { class: "kanji-chips" },
          v.neta.slice(0, 14).map(id => h("span", { class: "kchip" }, NETA_BY_ID[id] ? NETA_BY_ID[id].kanji : id)),
          v.neta.length > 14 ? h("span", { class: "kchip more" }, "+" + (v.neta.length - 14)) : null),
        v.comment ? h("div", { class: "card-meta", style: "margin-top:8px;white-space:normal" },
          v.comment.length > 90 ? v.comment.slice(0, 90) + "…" : v.comment) : null);
      frag.push(card);
    }

    view.replaceChildren(...frag);
  }

  /* ================= vue : détail d'une visite ================= */

  async function renderVisitDetail(id) {
    const v = await Repository.getVisit(id);
    if (!v) { go("#/visites"); return; }
    const photos = await Repository.listPhotos(id);

    const frag = [
      backBtn("#/restaurant/" + encodeURIComponent(v.restaurant), v.restaurant),
      h("div", { class: "detail-head" },
        h("div", { class: "rest" }, v.restaurant),
        h("div", { class: "when" }, fmtDate(v.date)),
        h("div", { style: "margin-top:6px" }, stars(v.rating)))
    ];

    if (photos.length) {
      const strip = h("div", { class: "photo-strip" });
      for (const m of photos) {
        const img = await photoImg(m, "Photo — " + v.restaurant);
        if (img) strip.append(h("div", { class: "ph" }, img));
      }
      frag.push(strip);
    }

    // neta groupés par catégorie
    frag.push(h("div", { class: "section-label" }, v.neta.length + " neta dégustés"));
    Object.keys(CATEGORIES).forEach(cat => {
      const inCat = v.neta.filter(nid => NETA_BY_ID[nid] && NETA_BY_ID[nid].cat === cat);
      if (!inCat.length) return;
      frag.push(h("div", { class: "picker-cat" }, CATEGORIES[cat]));
      frag.push(h("div", { class: "kanji-chips" },
        inCat.map(nid => {
          const n = NETA_BY_ID[nid];
          return h("span", { class: "kchip" }, n.kanji + " " + n.fr);
        })));
    });

    if (v.comment) {
      frag.push(h("div", { class: "section-label" }, "Commentaire"));
      frag.push(h("div", { class: "comment-box" }, v.comment));
    }

    frag.push(h("div", { class: "detail-actions" },
      h("button", { class: "btn ghost", onclick: () => go("#/edit/" + v.id) }, "Modifier"),
      h("button", {
        class: "btn danger", onclick: async () => {
          if (!confirm("Supprimer cette visite et ses photos ?")) return;
          await Repository.deleteVisit(v.id);
          showToast("Visite supprimée");
          go("#/visites");
        }
      }, "Supprimer")));

    view.replaceChildren(...frag);
  }

  /* ================= vue : collection (par neta) ================= */

  async function renderCollection() {
    const visits = await Repository.listVisits();
    const stats = netaStats(visits);
    const tasted = NETA.filter(n => stats[n.id]).length;

    const frag = [
      h("div", { class: "view-title" }, "Ma collection"),
      h("div", { class: "progress-card" },
        h("div", { class: "big" }, String(tasted), h("small", {}, " / " + NETA.length + " neta goûtés")),
        h("div", { class: "progress-bar" },
          h("div", { style: "width:" + Math.round(100 * tasted / NETA.length) + "%" })))
    ];

    Object.entries(CATEGORIES).forEach(([cat, label]) => {
      const list = NETA.filter(n => n.cat === cat);
      if (!list.length) return;
      frag.push(h("div", { class: "cat-heading" }, label));
      // goûtés d'abord, par fréquence décroissante
      list.sort((a, b) => ((stats[b.id]?.count || 0) - (stats[a.id]?.count || 0)));
      list.forEach(n => {
        const s = stats[n.id];
        const row = s
          ? h("button", { class: "neta-row", onclick: () => go("#/neta/" + n.id) },
              h("span", { class: "kj" }, n.kanji),
              h("span", { class: "names" },
                h("span", { class: "fr" }, n.fr), h("br"),
                h("span", { class: "ro" }, n.romaji)),
              h("span", { class: "tally" },
                h("strong", {}, "×" + s.count), h("br"),
                s.restaurants.size + " resto" + (s.restaurants.size > 1 ? "s" : "")))
          : h("div", { class: "neta-row todo" },
              h("span", { class: "kj" }, n.kanji),
              h("span", { class: "names" },
                h("span", { class: "fr" }, n.fr), h("br"),
                h("span", { class: "ro" }, n.romaji)),
              h("span", { class: "tally" }, "à goûter"));
        frag.push(row);
      });
    });

    view.replaceChildren(...frag);
  }

  /* ================= vue : détail d'un neta ================= */

  async function renderNetaDetail(id) {
    const n = NETA_BY_ID[id];
    if (!n) { go("#/collection"); return; }
    const visits = (await Repository.listVisits()).filter(v => v.neta.includes(id));

    const frag = [
      backBtn("#/collection", "Collection"),
      h("div", { class: "detail-head" },
        h("div", { class: "rest" }, n.kanji + "　" + n.romaji),
        h("div", { class: "when" }, n.fr + " · " + n.en)),
      h("div", { class: "section-label" },
        "Dégusté " + visits.length + " fois, dans " +
        new Set(visits.map(v => norm(v.restaurant))).size + " restaurant(s)")
    ];

    visits.forEach(v => {
      frag.push(h("button", { class: "card", onclick: () => go("#/visite/" + v.id) },
        h("div", { class: "card-top" },
          h("span", { class: "card-name" }, v.restaurant),
          h("span", { class: "card-meta" }, fmtDate(v.date))),
        h("div", { class: "card-top" }, stars(v.rating))));
    });

    view.replaceChildren(...frag);
  }

  /* ============================================================
     vue : formulaire en 2 étapes (création / édition)
     ============================================================ */

  async function renderForm(editId) {
    const editing = editId ? await Repository.getVisit(editId) : null;
    const existingPhotos = editing ? await Repository.listPhotos(editing.id) : [];
    const allVisits = await Repository.listVisits();
    const restaurants = groupByRestaurant(allVisits).map(g => g.name);
    const frequents = frequentNeta(allVisits, 12);

    // état local du formulaire — persiste entre les deux étapes
    const state = {
      step: 1,
      restaurant: editing ? editing.restaurant : "",
      date: editing ? editing.date : new Date().toISOString().slice(0, 10),
      rating: editing ? editing.rating : 0,
      comment: editing ? editing.comment : "",
      neta: new Set(editing ? editing.neta : []),
      newPhotos: [],          // { blob, url }
      removedPhotoIds: new Set(),
      openCats: new Set(),    // accordéons ouverts (mémorisés pendant la saisie)
      query: ""
    };

    const cancelHash = editing ? "#/visite/" + editing.id : "#/visites";
    const title = editing ? "Modifier la visite" : "Nouvelle visite";

    /* ---------- éléments persistants (survivent au changement d'étape) ---------- */

    // photos : grille + input fichier créés une seule fois
    const photoGrid = h("div", { class: "photo-input-grid" });
    const fileInput = h("input", { type: "file", accept: "image/*", multiple: "", hidden: "" });
    const addBtn = h("button", { type: "button", class: "add-photo", "aria-label": "Ajouter des photos", onclick: () => fileInput.click() }, "+");

    async function refreshPhotoGrid() {
      photoGrid.replaceChildren();
      for (const m of existingPhotos) {
        if (state.removedPhotoIds.has(m.id)) continue;
        const img = await photoImg(m, "Photo existante");
        if (!img) continue;
        photoGrid.append(h("div", { class: "photo-thumb" }, img,
          h("button", {
            type: "button", class: "del", "aria-label": "Retirer cette photo",
            onclick: () => { state.removedPhotoIds.add(m.id); refreshPhotoGrid(); }
          }, "✕")));
      }
      state.newPhotos.forEach((p, i) => {
        photoGrid.append(h("div", { class: "photo-thumb" },
          h("img", { src: p.url, alt: "Nouvelle photo" }),
          h("button", {
            type: "button", class: "del", "aria-label": "Retirer cette photo",
            onclick: () => { state.newPhotos.splice(i, 1); refreshPhotoGrid(); }
          }, "✕")));
      });
      photoGrid.append(addBtn);
    }
    fileInput.addEventListener("change", async () => {
      for (const f of fileInput.files) {
        const blob = await compressImage(f);
        state.newPhotos.push({ blob, url: trackURL(URL.createObjectURL(blob)) });
      }
      fileInput.value = "";
      refreshPhotoGrid();
    });
    await refreshPhotoGrid();

    /* ---------- enregistrement (depuis l'étape 2) ---------- */

    async function save(saveBtn) {
      saveBtn.disabled = true;
      try {
        const payload = {
          restaurant: state.restaurant, date: state.date,
          neta: [...state.neta], rating: state.rating, comment: state.comment
        };
        const visit = editing
          ? await Repository.updateVisit(editing.id, payload)
          : await Repository.createVisit(payload);
        for (const id of state.removedPhotoIds) await Repository.deletePhoto(id);
        for (const p of state.newPhotos) await Repository.addPhoto(visit.id, p.blob);
        showToast(editing ? "Visite mise à jour" : "Visite enregistrée !");
        go("#/visite/" + visit.id);
      } catch (err) {
        console.error(err);
        showToast("Erreur : " + err.message);
        saveBtn.disabled = false;
      }
    }

    /* ================= ÉTAPE 1 — au comptoir ================= */

    function buildStep1() {
      const frag = [
        backBtn(cancelHash, editing ? "Annuler" : "Visites"),
        h("div", { class: "view-title" }, title),
        h("div", { class: "view-sub" }, "Étape 1 / 2 · Au comptoir")
      ];

      // --- restaurant + date, compacts côte à côte ---
      const restInput = h("input", {
        type: "text", list: "rest-list", value: state.restaurant,
        placeholder: "Nom du restaurant", autocomplete: "off",
        oninput: e => state.restaurant = e.target.value
      });
      const dateInput = h("input", {
        type: "date", value: state.date,
        oninput: e => state.date = e.target.value
      });
      frag.push(h("div", { class: "field-row" },
        h("div", { class: "field" }, h("label", {}, "Restaurant"), restInput,
          h("datalist", { id: "rest-list" }, restaurants.map(r => h("option", { value: r })))),
        h("div", { class: "field" }, h("label", {}, "Date"), dateInput)));

      // --- barre flottante (créée d'abord pour être mise à jour par les toggles) ---
      const pickedCount = h("span", { class: "n" }, "0");
      const pickedKjs = h("span", { class: "kjs" }, "");
      const continueBtn = h("button", { class: "btn primary-shu", type: "button" }, "Continuer");
      continueBtn.addEventListener("click", () => {
        if (!state.restaurant.trim()) {
          showToast("Indiquez le nom du restaurant");
          restInput.focus();
          restInput.scrollIntoView({ block: "center" });
          return;
        }
        state.step = 2;
        renderStep();
      });
      const floatBar = h("div", { class: "float-bar" },
        h("div", { class: "inner" },
          h("div", { class: "picked" }, pickedCount, pickedKjs),
          continueBtn));

      // badges de compteur par catégorie (mis à jour à chaque coche)
      const catBadges = {};

      function countInCat(cat) {
        let c = 0;
        state.neta.forEach(id => { if (NETA_BY_ID[id] && NETA_BY_ID[id].cat === cat) c++; });
        return c;
      }

      function repaint() {
        pickedCount.textContent = String(state.neta.size);
        const kjs = [...state.neta].slice(-6).map(id => NETA_BY_ID[id] ? NETA_BY_ID[id].kanji : "");
        pickedKjs.textContent = kjs.join(" ");
        continueBtn.textContent = state.neta.size ? "Continuer" : "Continuer sans neta";
        Object.entries(catBadges).forEach(([cat, badge]) => {
          const c = countInCat(cat);
          badge.textContent = c ? String(c) : "";
        });
      }

      // --- fabrique un bouton-toggle pour un neta ---
      function makeToggle(n) {
        const t = h("button", {
          type: "button",
          class: "toggle" + (state.neta.has(n.id) ? " on" : ""),
          "aria-pressed": String(state.neta.has(n.id)),
          onclick: () => {
            state.neta.has(n.id) ? state.neta.delete(n.id) : state.neta.add(n.id);
            const on = state.neta.has(n.id);
            // synchronise TOUTES les instances de ce neta (habitués + catégorie)
            pickerZone.querySelectorAll('[data-neta="' + n.id + '"]').forEach(b => {
              b.classList.toggle("on", on);
              b.setAttribute("aria-pressed", String(on));
            });
            repaint();
          },
          "data-neta": n.id
        }, h("span", { class: "kj" }, n.kanji), n.fr);
        return t;
      }

      // --- recherche collante ---
      const searchInput = h("input", {
        type: "search", placeholder: "Filtrer : uni, thon, mackerel…",
        value: state.query,
        oninput: e => { state.query = e.target.value; buildPickerZone(); }
      });
      frag.push(h("div", { class: "picker-search-sticky" },
        h("div", { class: "box" },
          h("span", { html: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/></svg>' }),
          searchInput)));

      // --- zone du picker (habitués + accordéons OU résultats de recherche) ---
      const pickerZone = h("div", {});
      frag.push(pickerZone);

      function buildPickerZone() {
        pickerZone.replaceChildren();
        Object.keys(catBadges).forEach(k => delete catBadges[k]);
        const q = norm(state.query.trim());

        if (q) {
          // recherche active : sections ouvertes, uniquement les résultats
          let found = 0;
          Object.entries(CATEGORIES).forEach(([cat, label]) => {
            const list = NETA.filter(n => n.cat === cat &&
              norm([n.kanji, n.romaji, n.fr, n.en].join(" ")).includes(q));
            if (!list.length) return;
            found += list.length;
            pickerZone.append(h("div", { class: "picker-cat" }, label));
            pickerZone.append(h("div", { class: "toggle-wrap" }, list.map(makeToggle)));
          });
          if (!found) {
            pickerZone.append(h("div", { class: "empty" },
              h("span", { class: "kanji" }, "空"),
              h("p", {}, "Aucun neta ne correspond. Essayez un autre nom (japonais, français ou anglais).")));
          }
        } else {
          // vos habitués (issus de l'historique)
          if (frequents.length) {
            pickerZone.append(h("div", { class: "recents-label" }, "★ Vos habitués"));
            pickerZone.append(h("div", { class: "toggle-wrap", style: "margin-bottom:6px" },
              frequents.map(makeToggle)));
          }

          // catégories repliées en accordéons
          Object.entries(CATEGORIES).forEach(([cat, label]) => {
            const list = NETA.filter(n => n.cat === cat);
            if (!list.length) return;

            const badge = h("span", { class: "acc-badge" });
            catBadges[cat] = badge;

            const details = h("details", { class: "acc" },
              h("summary", {},
                h("span", { class: "cat-name" }, label),
                badge,
                h("span", { class: "cat-total" }, String(list.length)),
                h("span", { html: '<svg class="chev" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>' })),
              h("div", { class: "acc-body" },
                h("div", { class: "toggle-wrap" }, list.map(makeToggle))));

            if (state.openCats.has(cat)) details.setAttribute("open", "");
            details.addEventListener("toggle", () => {
              details.open ? state.openCats.add(cat) : state.openCats.delete(cat);
            });
            pickerZone.append(details);
          });
        }
        repaint();
      }

      buildPickerZone();
      frag.push(floatBar);
      return frag;
    }

    /* ================= ÉTAPE 2 — au calme ================= */

    function buildStep2() {
      const frag = [
        h("div", { class: "back-row step-back" },
          h("button", {
            class: "back-btn", onclick: () => { state.step = 1; renderStep(); }
          },
            h("span", { html: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>' }),
            "Retour aux neta")),
        h("div", { class: "view-title" }, title),
        h("div", { class: "view-sub" }, "Étape 2 / 2 · Détails (tout est optionnel)"),
        h("div", { class: "detail-head" },
          h("div", { class: "rest" }, state.restaurant),
          h("div", { class: "when" }, fmtDate(state.date)))
      ];

      // --- récapitulatif des neta cochés (retirables d'un tap) ---
      const recap = h("div", { class: "recap-chips" });
      function paintRecap() {
        recap.replaceChildren();
        if (!state.neta.size) {
          recap.append(h("span", { class: "card-meta" }, "Aucun neta coché — vous pourrez compléter plus tard."));
          return;
        }
        [...state.neta].forEach(id => {
          const n = NETA_BY_ID[id];
          if (!n) return;
          recap.append(h("span", { class: "rc" },
            h("span", { class: "kj" }, n.kanji), n.fr,
            h("button", {
              type: "button", class: "x", "aria-label": "Retirer " + n.fr,
              onclick: () => { state.neta.delete(id); paintRecap(); }
            }, "✕")));
        });
      }
      paintRecap();
      frag.push(h("div", { class: "field" },
        h("label", {}, "Neta dégustés (" + state.neta.size + ")"),
        recap,
        h("button", {
          type: "button", class: "btn ghost small",
          onclick: () => { state.step = 1; renderStep(); }
        }, "Modifier la sélection")));

      // --- note ---
      const ratingWrap = h("div", { class: "rating-input", role: "radiogroup", "aria-label": "Note sur 5" });
      function paintStars() {
        [...ratingWrap.children].forEach((b, i) => b.classList.toggle("on", i < state.rating));
      }
      for (let i = 1; i <= 5; i++) {
        ratingWrap.append(h("button", {
          type: "button", "aria-label": i + " étoile" + (i > 1 ? "s" : ""),
          onclick: () => { state.rating = (state.rating === i) ? 0 : i; paintStars(); }
        }, "★"));
      }
      paintStars();
      frag.push(h("div", { class: "field" }, h("label", {}, "Note"), ratingWrap));

      // --- photos (éléments persistants) ---
      frag.push(h("div", { class: "field" }, h("label", {}, "Photos"), photoGrid, fileInput));

      // --- commentaire ---
      frag.push(h("div", { class: "field" },
        h("label", {}, "Commentaire"),
        h("textarea", {
          placeholder: "Ambiance, chef, pièces marquantes, prix…",
          oninput: e => state.comment = e.target.value
        }, state.comment)));

      // --- enregistrer ---
      const saveBtn = h("button", { class: "btn primary-shu" }, editing ? "Enregistrer" : "Ajouter la visite");
      saveBtn.addEventListener("click", () => save(saveBtn));
      frag.push(h("div", { class: "form-actions" }, saveBtn));

      return frag;
    }

    /* ---------- bascule d'étape ---------- */

    function renderStep() {
      window.scrollTo(0, 0);
      view.replaceChildren(...(state.step === 1 ? buildStep1() : buildStep2()));
    }

    renderStep();
  }

  /* ================= export / import ================= */

  document.getElementById("btn-export").addEventListener("click", async () => {
    try {
      const data = await Repository.exportAll();
      const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
      const a = h("a", {
        href: trackURL(URL.createObjectURL(blob)),
        download: "sushicho-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"
      });
      document.body.append(a); a.click(); a.remove();
      showToast("Sauvegarde exportée (" + data.visits.length + " visites)");
    } catch (err) { showToast("Erreur d'export : " + err.message); }
  });

  const importFile = document.getElementById("import-file");
  document.getElementById("btn-import").addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", async () => {
    const f = importFile.files[0];
    importFile.value = "";
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const res = await Repository.importAll(data);
      showToast(res.addedVisits + " visite(s) importée(s)");
      route();
    } catch (err) { showToast("Import impossible : " + err.message); }
  });

  /* ================= démarrage ================= */

  document.getElementById("nav-visites").addEventListener("click", () => go("#/visites"));
  document.getElementById("nav-collection").addEventListener("click", () => go("#/collection"));
  document.getElementById("nav-new").addEventListener("click", () => go("#/nouvelle"));
  window.addEventListener("hashchange", route);

  Repository.init()
    .then(route)
    .catch(err => {
      view.replaceChildren(h("div", { class: "empty" },
        h("span", { class: "kanji" }, "困"),
        h("p", {}, "Stockage indisponible : " + err.message +
          ". Ouvrez l'app via un petit serveur local ou un hébergement (voir LISEZMOI).")));
    });

  // Service worker (hors ligne) — uniquement en http(s)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
