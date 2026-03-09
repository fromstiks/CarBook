import { useState, useEffect, useRef, useCallback } from "react";

// ==================== STORAGE ====================
const DB_KEY = "carbook_v2";
const loadDB = () => {
  try { return JSON.parse(localStorage.getItem(DB_KEY)) || { cars: [], activeCar: null }; }
  catch { return { cars: [], activeCar: null }; }
};
const saveDB = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

const NOTIF_KEY = "carbook_notif";
const loadNotifSettings = () => {
  try { return JSON.parse(localStorage.getItem(NOTIF_KEY)) || { enabled: false, rules: [] }; }
  catch { return { enabled: false, rules: [] }; }
};
const saveNotifSettings = (s) => localStorage.setItem(NOTIF_KEY, JSON.stringify(s));

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

// ==================== AUTOPRO MOCK SEARCH ====================
const mockAutoproSearch = async (query) => {
  await new Promise(r => setTimeout(r, 600));
  const catalog = [
    { id: "ap1", name: "Масляный фильтр MANN W 712/95", article: "W71295", price: "450 ₽", brand: "MANN", category: "Фильтры" },
    { id: "ap2", name: "Воздушный фильтр BOSCH 1 457 433 063", article: "1457433063", price: "890 ₽", brand: "BOSCH", category: "Фильтры" },
    { id: "ap3", name: "Свечи зажигания NGK BKR6E (4 шт)", article: "BKR6E", price: "1200 ₽", brand: "NGK", category: "Зажигание" },
    { id: "ap4", name: "Тормозные колодки BREMBO P 50 018", article: "P50018", price: "3400 ₽", brand: "BREMBO", category: "Тормоза" },
    { id: "ap5", name: "Ремень ГРМ GATES T43165", article: "T43165", price: "2100 ₽", brand: "GATES", category: "ГРМ" },
    { id: "ap6", name: "Антифриз FELIX Prolonger G12+ 5л", article: "430206034", price: "680 ₽", brand: "FELIX", category: "Жидкости" },
    { id: "ap7", name: "Моторное масло CASTROL EDGE 5W-40 4л", article: "15004AC", price: "3200 ₽", brand: "CASTROL", category: "Масла" },
    { id: "ap8", name: "Топливный фильтр KNECHT KL 165", article: "KL165", price: "760 ₽", brand: "KNECHT", category: "Фильтры" },
    { id: "ap9", name: "Амортизатор передний SACHS 313 291", article: "313291", price: "4500 ₽", brand: "SACHS", category: "Подвеска" },
    { id: "ap10", name: "Стойка стабилизатора LEMFORDER 25447", article: "25447", price: "890 ₽", brand: "LEMFORDER", category: "Подвеска" },
    { id: "ap11", name: "Аккумулятор VARTA Blue Dynamic 60Ah", article: "560408054", price: "6200 ₽", brand: "VARTA", category: "Электрика" },
    { id: "ap12", name: "Лампа H4 PHILIPS X-tremeVision 60/55W", article: "12342XV", price: "450 ₽", brand: "PHILIPS", category: "Свет" },
  ];
  const q = query.toLowerCase();
  return catalog.filter(p => p.name.toLowerCase().includes(q) || p.article.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
};

// ==================== ICONS ====================
const Icon = ({ name, size = 18, className = "" }) => {
  const icons = {
    car: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M5 17H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1l3-4h12l3 4h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="17.5" r="2.5"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    wrench: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    archive: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg>,
    camera: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    edit: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="20 6 9 17 4 12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chevronDown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="6 9 12 15 18 9"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
    image: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
    tag: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    gauge: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/></svg>,
    calendar: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    chevronRight: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><polyline points="9 18 15 12 9 6"/></svg>,
  };
  return icons[name] || null;
};

// ==================== MAIN APP ====================
export default function App() {
  const [db, setDB] = useState(loadDB);
  const [tab, setTab] = useState("records");
  const [showCarModal, setShowCarModal] = useState(false);
  const [showCarPicker, setShowCarPicker] = useState(false);
  const [toast, setToast] = useState(null);
  const [notifSettings, setNotifSettings] = useState(loadNotifSettings);

  const activeCar = db.cars.find(c => c.id === db.activeCar) || null;

  const persist = useCallback((next) => {
    setDB(next);
    saveDB(next);
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const addCar = (car) => {
    const newCar = { ...car, id: uid(), records: [], photos: [], archived: [] };
    const next = { ...db, cars: [...db.cars, newCar], activeCar: db.activeCar || newCar.id };
    persist(next);
    showToast(`Автомобиль ${car.name} добавлен`);
  };

  const switchCar = (id) => {
    persist({ ...db, activeCar: id });
    setShowCarPicker(false);
  };

  const deleteCar = (id) => {
    const next = {
      ...db,
      cars: db.cars.filter(c => c.id !== id),
      activeCar: db.activeCar === id ? (db.cars.find(c => c.id !== id)?.id || null) : db.activeCar
    };
    persist(next);
    showToast("Автомобиль удалён", "error");
  };

  const updateActiveCar = (fn) => {
    const next = { ...db, cars: db.cars.map(c => c.id === db.activeCar ? fn(c) : c) };
    persist(next);
  };

  const addRecord = (record) => {
    updateActiveCar(car => ({ ...car, records: [{ ...record, id: uid(), date: Date.now() }, ...car.records] }));
    showToast("Запись добавлена");
  };

  const archiveRecord = (rid) => {
    updateActiveCar(car => {
      const rec = car.records.find(r => r.id === rid);
      return {
        ...car,
        records: car.records.filter(r => r.id !== rid),
        archived: [{ ...rec, archivedAt: Date.now() }, ...(car.archived || [])]
      };
    });
    showToast("Запись перемещена в архив");
  };

  const deleteRecord = (rid) => {
    updateActiveCar(car => ({ ...car, records: car.records.filter(r => r.id !== rid) }));
    showToast("Запись удалена", "error");
  };

  const addPhoto = (photo) => {
    updateActiveCar(car => ({ ...car, photos: [{ ...photo, id: uid(), date: Date.now() }, ...(car.photos || [])] }));
    showToast("Фото добавлено");
  };

  const deletePhoto = (pid) => {
    updateActiveCar(car => ({ ...car, photos: (car.photos || []).filter(p => p.id !== pid) }));
    showToast("Фото удалено", "error");
  };

  const saveNotif = (s) => {
    setNotifSettings(s);
    saveNotifSettings(s);
    showToast("Настройки уведомлений сохранены");
  };

  useEffect(() => {
    if (!notifSettings.enabled || !activeCar) return;
    notifSettings.rules.forEach(rule => {
      const lastRec = activeCar.records.find(r => r.partName?.toLowerCase().includes(rule.part?.toLowerCase()));
      if (!lastRec) return;
      if (rule.type === "km" && activeCar.currentKm) {
        const diff = activeCar.currentKm - (lastRec.km || 0);
        if (diff >= rule.value * 0.9) showToast(`⚠️ Пора менять: ${rule.part} (${diff} км)`, "warn");
      }
    });
  }, [activeCar, notifSettings]);

  const tabs = [
    { id: "records", label: "Записи", icon: "wrench" },
    { id: "search", label: "Поиск", icon: "search" },
    { id: "photos", label: "Фото", icon: "camera" },
    { id: "archive", label: "Архив", icon: "archive" },
    { id: "notif", label: "Напомин.", icon: "bell" },
  ];

  return (
    <div style={{
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
      background: "#0a0a0f",
      minHeight: "100vh",
      color: "#e0e0e0",
      display: "flex",
      flexDirection: "column",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #e53935; border-radius: 2px; }
        input, textarea, select { font-family: inherit; }
        .btn { cursor: pointer; border: none; border-radius: 4px; font-family: inherit; font-size: 13px; font-weight: 500; transition: all .15s; }
        .btn-red { background: #e53935; color: #fff; padding: 8px 16px; }
        .btn-red:hover { background: #ff5252; }
        .btn-ghost { background: transparent; color: #999; padding: 8px 12px; border: 1px solid #333; }
        .btn-ghost:hover { border-color: #e53935; color: #e53935; }
        .input { background: #111; border: 1px solid #222; color: #e0e0e0; padding: 10px 14px; border-radius: 4px; width: 100%; font-size: 13px; outline: none; transition: border .15s; }
        .input:focus { border-color: #e53935; }
        .card { background: #111; border: 1px solid #1e1e1e; border-radius: 8px; padding: 16px; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.85); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; backdrop-filter: blur(4px); }
        .modal { background: #111; border: 1px solid #2a2a2a; border-radius: 12px; padding: 24px; width: 100%; max-width: 500px; max-height: 90vh; overflow-y: auto; }
        .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 3px; font-size: 11px; font-weight: 500; }
        .badge-red { background: rgba(229,57,53,.15); color: #e53935; border: 1px solid rgba(229,57,53,.3); }
        .badge-green { background: rgba(76,175,80,.15); color: #66bb6a; border: 1px solid rgba(76,175,80,.3); }
        .badge-gray { background: rgba(255,255,255,.07); color: #888; border: 1px solid #2a2a2a; }
        .shine { position: relative; overflow: hidden; }
        .shine::after { content:''; position: absolute; top: -50%; left: -60%; width: 30%; height: 200%; background: linear-gradient(to right, transparent, rgba(255,255,255,.04), transparent); transform: skewX(-20deg); transition: left .5s; }
        .shine:hover::after { left: 130%; }
        @keyframes slideUp { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        .anim-slide { animation: slideUp .25s ease; }
        .anim-fade { animation: fadeIn .2s ease; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .pulse { animation: pulse 1.5s infinite; }
      `}</style>

      {/* HEADER */}
      <header style={{ background: "#0d0d12", borderBottom: "1px solid #1a1a1a", padding: "0 20px", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 28, color: "#e53935", letterSpacing: 2 }}>CARBOOK</span>
            <span style={{ fontSize: 11, color: "#555", letterSpacing: 1 }}>PRO</span>
          </div>

          {/* CAR SWITCHER */}
          <div style={{ position: "relative" }}>
            <button className="btn btn-ghost shine" onClick={() => setShowCarPicker(v => !v)}
              style={{ display: "flex", alignItems: "center", gap: 8, maxWidth: 220 }}>
              <Icon name="car" size={15} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 140 }}>
                {activeCar ? activeCar.name : "Добавить авто"}
              </span>
              <Icon name="chevronDown" size={13} />
            </button>

            {showCarPicker && (
              <div className="anim-slide" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", background: "#111", border: "1px solid #2a2a2a", borderRadius: 8, minWidth: 240, zIndex: 200, overflow: "hidden" }}>
                {db.cars.map(car => (
                  <div key={car.id} style={{ display: "flex", alignItems: "center", padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid #1a1a1a", background: car.id === db.activeCar ? "rgba(229,57,53,.08)" : "transparent", transition: "background .15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(229,57,53,.08)"}
                    onMouseLeave={e => e.currentTarget.style.background = car.id === db.activeCar ? "rgba(229,57,53,.08)" : "transparent"}>
                    <div style={{ flex: 1 }} onClick={() => switchCar(car.id)}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{car.name}</div>
                      <div style={{ fontSize: 11, color: "#666" }}>{car.year} · {car.plate}</div>
                    </div>
                    {car.id === db.activeCar && <span style={{ color: "#e53935", fontSize: 11 }}>●</span>}
                    <button className="btn" style={{ background: "transparent", color: "#555", padding: "2px 6px", marginLeft: 8 }}
                      onClick={(e) => { e.stopPropagation(); if (confirm("Удалить авто?")) deleteCar(car.id); }}>
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                ))}
                <button className="btn" style={{ width: "100%", padding: "12px 14px", background: "transparent", color: "#e53935", textAlign: "left", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}
                  onClick={() => { setShowCarPicker(false); setShowCarModal(true); }}>
                  <Icon name="plus" size={14} /> Добавить автомобиль
                </button>
              </div>
            )}
          </div>
        </div>

        {/* TABS */}
        {activeCar && (
          <div style={{ display: "flex", gap: 4, paddingBottom: 0 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} className="btn"
                style={{ padding: "8px 14px", background: "transparent", color: tab === t.id ? "#e53935" : "#666", borderBottom: tab === t.id ? "2px solid #e53935" : "2px solid transparent", borderRadius: 0, display: "flex", alignItems: "center", gap: 6, fontSize: 12, letterSpacing: .5 }}>
                <Icon name={t.icon} size={13} />
                {t.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* CONTENT */}
      <main style={{ flex: 1, padding: "20px", maxWidth: 900, width: "100%", margin: "0 auto" }}>
        {!activeCar ? (
          <EmptyState onAdd={() => setShowCarModal(true)} />
        ) : (
          <>
            {tab === "records" && <RecordsTab car={activeCar} onAdd={addRecord} onArchive={archiveRecord} onDelete={deleteRecord} showToast={showToast} />}
            {tab === "search" && <SearchTab onAddPart={(part) => { addRecord({ partName: part.name, article: part.article, brand: part.brand, category: part.category, price: part.price, source: "autopro" }); }} showToast={showToast} />}
            {tab === "photos" && <PhotosTab car={activeCar} onAdd={addPhoto} onDelete={deletePhoto} />}
            {tab === "archive" && <ArchiveTab car={activeCar} />}
            {tab === "notif" && <NotifTab car={activeCar} settings={notifSettings} onSave={saveNotif} />}
          </>
        )}
      </main>

      {/* MODALS */}
      {showCarModal && <CarModal onAdd={addCar} onClose={() => setShowCarModal(false)} />}
      {showCarPicker && <div style={{ position: "fixed", inset: 0, zIndex: 100 }} onClick={() => setShowCarPicker(false)} />}

      {/* TOAST */}
      {toast && (
        <div className="anim-slide" style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#c62828" : toast.type === "warn" ? "#f57c00" : "#1b5e20", color: "#fff", padding: "12px 20px", borderRadius: 8, fontSize: 13, zIndex: 999, maxWidth: 320, boxShadow: "0 4px 20px rgba(0,0,0,.5)" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ==================== EMPTY STATE ====================
function EmptyState({ onAdd }) {
  return (
    <div style={{ textAlign: "center", paddingTop: 80 }} className="anim-fade">
      <div style={{ fontSize: 80, marginBottom: 24, filter: "grayscale(1) opacity(.3)" }}>🚗</div>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 36, letterSpacing: 3, color: "#333", marginBottom: 8 }}>НЕТ АВТОМОБИЛЕЙ</div>
      <div style={{ color: "#555", fontSize: 14, marginBottom: 32 }}>Добавьте первый автомобиль, чтобы начать вести историю обслуживания</div>
      <button className="btn btn-red" onClick={onAdd} style={{ fontSize: 14, padding: "12px 28px", letterSpacing: 1 }}>
        + ДОБАВИТЬ АВТОМОБИЛЬ
      </button>
    </div>
  );
}

// ==================== CAR MODAL ====================
function CarModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ name: "", make: "", model: "", year: "", plate: "", vin: "", currentKm: "" });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = () => {
    if (!form.name || !form.make) { alert("Введите название и марку"); return; }
    onAdd({ ...form, currentKm: parseInt(form.currentKm) || 0 });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal anim-slide" onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <span style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 2, color: "#e53935" }}>НОВЫЙ АВТОМОБИЛЬ</span>
          <button className="btn btn-ghost" style={{ padding: "4px 8px" }} onClick={onClose}><Icon name="x" size={16} /></button>
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {[["name", "Название (напр. Моя Лада)"], ["make", "Марка (BMW, Toyota...)"], ["model", "Модель"], ["year", "Год выпуска"], ["plate", "Гос. номер"], ["vin", "VIN"], ["currentKm", "Текущий пробег (км)"]].map(([k, lbl]) => (
            <div key={k}>
              <div style={{ fontSize: 11, color: "#666", marginBottom: 5, letterSpacing: .5 }}>{lbl.toUpperCase()}</div>
              <input className="input" value={form[k]} onChange={e => f(k, e.target.value)} placeholder={lbl} />
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Отмена</button>
            <button className="btn btn-red" style={{ flex: 2, letterSpacing: 1 }} onClick={submit}>ДОБАВИТЬ</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== RECORDS TAB ====================
function RecordsTab({ car, onAdd, onArchive, onDelete, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState("all"); // all, km, date
  const [filterVal, setFilterVal] = useState("");
  const [sortDir, setSortDir] = useState("desc");

  const records = car.records || [];

  const filtered = records.filter(r => {
    if (!filterVal) return true;
    if (filterType === "km") {
      const km = parseInt(filterVal);
      return !isNaN(km) && Math.abs((r.km || 0) - km) <= 5000;
    }
    if (filterType === "date") {
      const d = new Date(r.date);
      return d.toLocaleDateString("ru").includes(filterVal) || r.dateLabel?.includes(filterVal);
    }
    const q = filterVal.toLowerCase();
    return r.partName?.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q) || r.brand?.toLowerCase().includes(q);
  }).sort((a, b) => sortDir === "desc" ? b.date - a.date : a.date - b.date);

  return (
    <div className="anim-fade">
      {/* Car info bar */}
      <div className="card" style={{ marginBottom: 16, display: "flex", gap: 24, flexWrap: "wrap" }}>
        <div><div style={{ fontSize: 11, color: "#555", marginBottom: 3 }}>АВТОМОБИЛЬ</div><div style={{ fontWeight: 700, fontSize: 15 }}>{car.name}</div></div>
        <div><div style={{ fontSize: 11, color: "#555", marginBottom: 3 }}>МАРКА / МОДЕЛЬ</div><div style={{ fontSize: 14 }}>{car.make} {car.model}</div></div>
        <div><div style={{ fontSize: 11, color: "#555", marginBottom: 3 }}>ГОД</div><div style={{ fontSize: 14 }}>{car.year || "—"}</div></div>
        <div><div style={{ fontSize: 11, color: "#555", marginBottom: 3 }}>ПРОБЕГ</div><div style={{ fontSize: 14, color: "#e53935", fontWeight: 600 }}>{(car.currentKm || 0).toLocaleString()} км</div></div>
        <div><div style={{ fontSize: 11, color: "#555", marginBottom: 3 }}>ЗАПИСЕЙ</div><div style={{ fontSize: 14 }}>{records.length}</div></div>
      </div>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <button className="btn btn-red shine" onClick={() => setShowForm(v => !v)} style={{ display: "flex", alignItems: "center", gap: 6, letterSpacing: .5 }}>
          <Icon name="plus" size={14} /> ДОБАВИТЬ ЗАПИСЬ
        </button>
        <div style={{ display: "flex", gap: 6, flex: 1 }}>
          <select className="input" style={{ width: 120 }} value={filterType} onChange={e => setFilterType(e.target.value)}>
            <option value="all">Поиск</option>
            <option value="km">По км</option>
            <option value="date">По дате</option>
          </select>
          <input className="input" placeholder={filterType === "km" ? "Пробег..." : filterType === "date" ? "ДД.ММ.ГГГГ..." : "Деталь, марка..."} value={filterVal} onChange={e => setFilterVal(e.target.value)} />
        </div>
        <button className="btn btn-ghost" onClick={() => setSortDir(v => v === "desc" ? "asc" : "desc")} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
          <Icon name="filter" size={13} /> {sortDir === "desc" ? "Новые ↓" : "Старые ↑"}
        </button>
      </div>

      {showForm && <RecordForm onSubmit={(r) => { onAdd(r); setShowForm(false); }} onCancel={() => setShowForm(false)} />}

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 48, color: "#444" }}>
          <Icon name="wrench" size={32} className="" />
          <div style={{ marginTop: 12, fontSize: 13 }}>Записей нет</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.map(r => <RecordCard key={r.id} record={r} onArchive={onArchive} onDelete={onDelete} />)}
        </div>
      )}
    </div>
  );
}

function RecordForm({ onSubmit, onCancel, initial = {} }) {
  const [form, setForm] = useState({ partName: "", brand: "", article: "", category: "", km: "", price: "", notes: "", dateLabel: new Date().toLocaleDateString("ru"), ...initial });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="card anim-slide" style={{ marginBottom: 16, border: "1px solid #e53935" }}>
      <div style={{ fontFamily: "'Bebas Neue'", fontSize: 18, letterSpacing: 2, color: "#e53935", marginBottom: 16 }}>НОВАЯ ЗАПИСЬ</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[["partName", "Название детали *"], ["brand", "Производитель"], ["article", "Артикул"], ["category", "Категория"], ["km", "Пробег при замене (км)"], ["price", "Стоимость"], ["dateLabel", "Дата"], ["notes", "Заметки"]].map(([k, lbl]) => (
          <div key={k} style={{ gridColumn: (k === "notes" || k === "partName") ? "1 / -1" : "auto" }}>
            <div style={{ fontSize: 10, color: "#555", marginBottom: 4, letterSpacing: .5 }}>{lbl.toUpperCase()}</div>
            {k === "notes"
              ? <textarea className="input" rows={2} value={form[k]} onChange={e => f(k, e.target.value)} style={{ resize: "vertical" }} />
              : <input className="input" value={form[k]} onChange={e => f(k, e.target.value)} />}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button className="btn btn-ghost" onClick={onCancel}>Отмена</button>
        <button className="btn btn-red" onClick={() => { if (!form.partName) return; onSubmit(form); }} style={{ letterSpacing: 1 }}>СОХРАНИТЬ</button>
      </div>
    </div>
  );
}

function RecordCard({ record: r, onArchive, onDelete }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card shine" style={{ cursor: "pointer", transition: "border .15s", borderColor: open ? "#2a2a2a" : "#1e1e1e" }} onClick={() => setOpen(v => !v)}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{r.partName}</span>
            {r.category && <span className="badge badge-gray">{r.category}</span>}
            {r.source === "autopro" && <span className="badge badge-red" style={{ fontSize: 10 }}>autopro</span>}
          </div>
          <div style={{ fontSize: 12, color: "#666", marginTop: 4, display: "flex", gap: 12, flexWrap: "wrap" }}>
            {r.brand && <span>{r.brand}</span>}
            {r.article && <span style={{ color: "#555" }}>#{r.article}</span>}
            {r.km && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Icon name="gauge" size={11} />{parseInt(r.km).toLocaleString()} км</span>}
            {r.dateLabel && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Icon name="calendar" size={11} />{r.dateLabel}</span>}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {r.price && <span style={{ color: "#e53935", fontSize: 13, fontWeight: 600 }}>{r.price}</span>}
          <Icon name={open ? "x" : "chevronDown"} size={14} className="" />
        </div>
      </div>
      {open && (
        <div className="anim-slide" style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #1a1a1a" }} onClick={e => e.stopPropagation()}>
          {r.notes && <div style={{ fontSize: 13, color: "#888", marginBottom: 12, lineHeight: 1.6 }}>{r.notes}</div>}
          <div style={{ fontSize: 11, color: "#444", marginBottom: 12 }}>Добавлено: {new Date(r.date).toLocaleString("ru")}</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-ghost" style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 5 }} onClick={() => onArchive(r.id)}>
              <Icon name="archive" size={12} /> Архив
            </button>
            <button className="btn" style={{ background: "rgba(229,57,53,.15)", color: "#e53935", padding: "8px 12px", fontSize: 12, borderRadius: 4, display: "flex", alignItems: "center", gap: 5 }} onClick={() => { if (confirm("Удалить запись?")) onDelete(r.id); }}>
              <Icon name="trash" size={12} /> Удалить
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== SEARCH TAB ====================
function SearchTab({ onAddPart, showToast }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState({});

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    const res = await mockAutoproSearch(query);
    setResults(res);
    setLoading(false);
  };

  const add = (part) => {
    onAddPart(part);
    setAdded(p => ({ ...p, [part.id]: true }));
    showToast(`${part.name} добавлена в записи`);
  };

  return (
    <div className="anim-fade">
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 3, marginBottom: 6, color: "#e53935" }}>ПОИСК ДЕТАЛЕЙ</div>
        <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>Поиск по каталогу Autopro — введите название, артикул или категорию</div>
        <div style={{ display: "flex", gap: 10 }}>
          <input className="input" placeholder="Масляный фильтр, MANN W712, тормозные колодки..." value={query}
            onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && search()} style={{ flex: 1 }} />
          <button className="btn btn-red shine" onClick={search} style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 20px" }}>
            {loading ? <span className="pulse">...</span> : <><Icon name="search" size={14} /> НАЙТИ</>}
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: 40, color: "#444" }}>
          <div className="pulse" style={{ fontSize: 13 }}>Поиск в каталоге Autopro...</div>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <div style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>Найдено: {results.length} позиций</div>
          <div style={{ display: "grid", gap: 8 }}>
            {results.map(p => (
              <div key={p.id} className="card shine" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{p.name}</div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <span className="badge badge-gray">{p.category}</span>
                    <span className="badge badge-gray">{p.brand}</span>
                    <span style={{ fontSize: 12, color: "#555" }}>Арт: {p.article}</span>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
                  <span style={{ color: "#e53935", fontWeight: 700, fontSize: 15 }}>{p.price}</span>
                  <button className="btn" style={{ background: added[p.id] ? "rgba(76,175,80,.15)" : "rgba(229,57,53,.15)", color: added[p.id] ? "#66bb6a" : "#e53935", padding: "8px 14px", borderRadius: 4, fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}
                    onClick={() => !added[p.id] && add(p)}>
                    {added[p.id] ? <><Icon name="check" size={13} /> Добавлено</> : <><Icon name="plus" size={13} /> Добавить</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && results.length === 0 && query && (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#444" }}>
          <Icon name="search" size={28} />
          <div style={{ marginTop: 12, fontSize: 13 }}>Ничего не найдено по запросу «{query}»</div>
          <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>Попробуйте другой артикул или название</div>
        </div>
      )}

      {results.length === 0 && !query && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10, marginTop: 8 }}>
          {["Фильтры", "Масла", "Тормоза", "Подвеска", "Зажигание", "ГРМ", "Электрика", "Свет"].map(cat => (
            <button key={cat} className="btn btn-ghost shine" style={{ padding: "14px", textAlign: "center", fontSize: 13 }}
              onClick={() => { setQuery(cat); setTimeout(search, 100); }}>
              {cat}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== PHOTOS TAB ====================
function PhotosTab({ car, onAdd, onDelete }) {
  const inputRef = useRef();
  const photos = car.photos || [];

  const handleFiles = (files) => {
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => onAdd({ src: e.target.result, name: file.name, size: file.size });
    });
  };

  const [drag, setDrag] = useState(false);

  return (
    <div className="anim-fade">
      <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 3, marginBottom: 6, color: "#e53935" }}>ФОТОГАЛЕРЕЯ</div>
      <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>Фото автомобиля, повреждений, замен</div>

      <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        style={{ border: `2px dashed ${drag ? "#e53935" : "#2a2a2a"}`, borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", marginBottom: 20, transition: "border .2s", background: drag ? "rgba(229,57,53,.05)" : "transparent" }}>
        <Icon name="camera" size={28} className="" />
        <div style={{ fontSize: 13, marginTop: 10, color: "#666" }}>Нажмите или перетащите фото</div>
        <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>JPG, PNG, WebP — из галереи или файлов</div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={e => handleFiles(e.target.files)} />

      {photos.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#333" }}>
          <Icon name="image" size={32} />
          <div style={{ marginTop: 12, fontSize: 13 }}>Фотографий нет</div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
          {photos.map(p => (
            <div key={p.id} style={{ position: "relative", borderRadius: 8, overflow: "hidden", aspectRatio: "4/3", background: "#111", border: "1px solid #1e1e1e" }}>
              <img src={p.src} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,.7) 0%, transparent 50%)", opacity: 0, transition: "opacity .2s" }}
                onMouseEnter={e => e.currentTarget.style.opacity = 1} onMouseLeave={e => e.currentTarget.style.opacity = 0}>
                <div style={{ position: "absolute", bottom: 8, left: 10, right: 10, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <span style={{ fontSize: 11, color: "#ddd" }}>{new Date(p.date).toLocaleDateString("ru")}</span>
                  <button className="btn" style={{ background: "rgba(229,57,53,.8)", color: "#fff", padding: "4px 8px", fontSize: 11 }} onClick={() => onDelete(p.id)}>
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== ARCHIVE TAB ====================
function ArchiveTab({ car }) {
  const archived = car.archived || [];
  const [filter, setFilter] = useState("");

  const filtered = archived.filter(r => !filter || r.partName?.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="anim-fade">
      <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 3, marginBottom: 6, color: "#e53935" }}>АРХИВ</div>
      <div style={{ fontSize: 12, color: "#555", marginBottom: 16 }}>История всех заменённых деталей</div>

      <input className="input" placeholder="Поиск по архиву..." value={filter} onChange={e => setFilter(e.target.value)} style={{ marginBottom: 16 }} />

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 48, color: "#333" }}>
          <Icon name="archive" size={32} />
          <div style={{ marginTop: 12, fontSize: 13 }}>Архив пуст</div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {filtered.map(r => (
            <div key={r.id} className="card" style={{ opacity: .75 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{r.partName}</div>
                  <div style={{ fontSize: 12, color: "#555", display: "flex", gap: 10 }}>
                    {r.brand && <span>{r.brand}</span>}
                    {r.km && <span><Icon name="gauge" size={11} /> {parseInt(r.km).toLocaleString()} км</span>}
                    {r.dateLabel && <span>{r.dateLabel}</span>}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  {r.price && <div style={{ color: "#e53935", fontSize: 13, fontWeight: 600 }}>{r.price}</div>}
                  <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>
                    Архив: {new Date(r.archivedAt).toLocaleDateString("ru")}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ==================== NOTIF TAB ====================
function NotifTab({ car, settings, onSave }) {
  const [enabled, setEnabled] = useState(settings.enabled);
  const [rules, setRules] = useState(settings.rules || []);
  const [form, setForm] = useState({ part: "", type: "km", value: "" });

  const addRule = () => {
    if (!form.part || !form.value) return;
    setRules(p => [...p, { id: uid(), ...form }]);
    setForm({ part: "", type: "km", value: "" });
  };

  const removeRule = (id) => setRules(p => p.filter(r => r.id !== id));

  const save = () => {
    if (enabled && "Notification" in window) {
      Notification.requestPermission().then(perm => {
        onSave({ enabled, rules });
        if (perm === "granted") new Notification("CarBook Pro", { body: "Уведомления включены!" });
      });
    } else {
      onSave({ enabled, rules });
    }
  };

  return (
    <div className="anim-fade">
      <div style={{ fontFamily: "'Bebas Neue'", fontSize: 22, letterSpacing: 3, marginBottom: 6, color: "#e53935" }}>УВЕДОМЛЕНИЯ</div>
      <div style={{ fontSize: 12, color: "#555", marginBottom: 20 }}>Настройте напоминания о замене деталей по пробегу</div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Уведомления</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>Требуется разрешение браузера</div>
          </div>
          <button className="btn" onClick={() => setEnabled(v => !v)}
            style={{ padding: "8px 16px", background: enabled ? "#e53935" : "#1e1e1e", color: enabled ? "#fff" : "#666", borderRadius: 20, fontSize: 13, transition: "all .2s" }}>
            {enabled ? "ВКЛ" : "ВЫКЛ"}
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontFamily: "'Bebas Neue'", fontSize: 15, letterSpacing: 2, marginBottom: 14, color: "#aaa" }}>ДОБАВИТЬ ПРАВИЛО</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 120px", gap: 10, marginBottom: 10 }}>
          <input className="input" placeholder="Деталь (масляный фильтр...)" value={form.part} onChange={e => setForm(p => ({ ...p, part: e.target.value }))} />
          <select className="input" style={{ width: 100 }} value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
            <option value="km">км</option>
          </select>
          <input className="input" type="number" placeholder="Интервал" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} />
        </div>
        <button className="btn btn-red shine" onClick={addRule} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Icon name="plus" size={14} /> Добавить правило
        </button>
      </div>

      {rules.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: "'Bebas Neue'", fontSize: 15, letterSpacing: 2, marginBottom: 14, color: "#aaa" }}>ПРАВИЛА ({rules.length})</div>
          <div style={{ display: "grid", gap: 8 }}>
            {rules.map(r => (
              <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#0d0d12", borderRadius: 6, border: "1px solid #1a1a1a" }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{r.part}</span>
                  <span style={{ fontSize: 12, color: "#666", marginLeft: 12 }}>каждые {parseInt(r.value).toLocaleString()} {r.type}</span>
                </div>
                <button className="btn" style={{ background: "transparent", color: "#e53935", padding: "4px 8px" }} onClick={() => removeRule(r.id)}>
                  <Icon name="x" size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn btn-red shine" onClick={save} style={{ width: "100%", padding: "14px", fontSize: 14, letterSpacing: 2 }}>
        СОХРАНИТЬ НАСТРОЙКИ
      </button>
    </div>
  );
}
