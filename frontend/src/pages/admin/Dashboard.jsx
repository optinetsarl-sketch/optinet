import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { getStatsVisites, getUsers, getMessages, getCommandes } from "../../services/authService";
import "../styles_admin/Dashboard.css";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const BRAND = "#0f6cb3";

/* ── Helpers ──────────────────────────────────────────────────────────── */
const fmt = (n) => (n === null || n === undefined ? "—" : Number(n).toLocaleString("fr-FR"));

const labelDate = (iso) => {
  const p = iso.split("-");
  if (p.length === 3) return `${p[2]}/${p[1]}`;
  return new Date(Number(p[0]), Number(p[1]) - 1, 1)
    .toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
};

const paysLabel = (code) => {
  let flag = "";
  try { flag = String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) + " "; }
  catch { /* code pays invalide */ }
  try { return flag + (new Intl.DisplayNames(["fr"], { type: "region" }).of(code) || code); }
  catch { return flag + code; }
};

// Noms lisibles pour les sources de trafic
const SOURCES = { "app-cdn.minepi.com": "Pi Browser (app Pi)" };
const sourceLabel = (s) => SOURCES[s] || s;
const pageLabel = (p) => (p === "/" ? "Accueil" : p);

const relativeTime = (dateStr) => {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "à l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return `il y a ${Math.floor(hours / 24)} j`;
};

const STATUT_MSG = {
  non_lu: { label: "Non lu", cls: "danger" },
  en_attente: { label: "En attente", cls: "warning" },
  lu: { label: "Lu", cls: "success" },
};

const ROLES = { DG: "Directeur Général", SG: "Secrétaire Général", CD: "Chef Département", CP: "Chef Projet", DV: "Développeur", UT: "Utilisateur" };

const PERIODES = [
  { key: "7j", label: "7 jours" },
  { key: "30j", label: "30 jours" },
  { key: "12m", label: "12 mois" },
];

/* ── Icônes (traits 2px, 20px) ────────────────────────────────────────── */
const Icon = ({ d, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
const ICONS = {
  users: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
  today: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
  mail: <><path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" /><polyline points="22,6 12,13 2,6" /></>,
  cart: <><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" /></>,
  folder: <><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></>,
  news: <><path d="M4 19.5A2.5 2.5 0 016.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" /></>,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></>,
  chart: <><path d="M18 20V10" /><path d="M12 20V4" /><path d="M6 20v-6" /></>,
  ext: <><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" /></>,
};

/* ── Composants ───────────────────────────────────────────────────────── */
const Kpi = ({ icon, label, value, hint, to, href, tone = "brand" }) => {
  const body = (
    <>
      <div className={`dbx-kpi__icon dbx-tone--${tone}`}><Icon d={ICONS[icon]} /></div>
      <div className="dbx-kpi__label">{label}</div>
      <div className="dbx-kpi__value">{value}</div>
      <div className="dbx-kpi__hint">{hint}</div>
    </>
  );
  if (to) return <Link to={to} className="dbx-card dbx-kpi dbx-kpi--link">{body}</Link>;
  if (href) return <a href={href} className="dbx-card dbx-kpi dbx-kpi--link">{body}</a>;
  return <div className="dbx-card dbx-kpi">{body}</div>;
};

const Card = ({ title, action, children, className = "" }) => (
  <section className={`dbx-card ${className}`}>
    <header className="dbx-card__head">
      <h2 className="dbx-card__title">{title}</h2>
      {action}
    </header>
    <div className="dbx-card__body">{children}</div>
  </section>
);

const Empty = ({ children = "Pas encore de données sur cette période." }) => (
  <p className="dbx-empty">{children}</p>
);

const BarList = ({ items, format }) => {
  if (!items || items.length === 0) return <Empty />;
  const max = items[0].total || 1;
  return (
    <ul className="dbx-barlist">
      {items.slice(0, 7).map((it) => {
        const key = it.valeur ?? it.path;
        return (
          <li key={key} className="dbx-barlist__row">
            <span className="dbx-barlist__bar" style={{ width: `${Math.max(3, (it.total / max) * 100)}%` }} />
            <span className="dbx-barlist__label">{format ? format(key) : key}</span>
            <span className="dbx-barlist__value">{fmt(it.total)}</span>
          </li>
        );
      })}
    </ul>
  );
};

/* ════════════════════════════════════════════════════════════════════════ */
const Dashboard = () => {
  const [periode, setPeriode] = useState("30j");
  const [visites, setVisites] = useState(null);
  const [users, setUsers] = useState(null);
  const [messages, setMessages] = useState(null);
  const [commandes, setCommandes] = useState(null);

  const heure = new Date().getHours();
  const salutation = heure >= 18 || heure < 5 ? "Bonsoir" : "Bonjour";
  const adminName = (localStorage.getItem("admin_email") || "").split("@")[0];

  // Statistiques de visite (rafraîchies chaque minute)
  useEffect(() => {
    let actif = true;
    const charger = () => getStatsVisites(periode)
      .then((r) => { if (actif) setVisites(r.data); })
      .catch((e) => console.error("Erreur stats visites:", e));
    charger();
    const timer = setInterval(charger, 60_000);
    return () => { actif = false; clearInterval(timer); };
  }, [periode]);

  useEffect(() => {
    getUsers().then((r) => setUsers(r.data || [])).catch(() => setUsers([]));
    getMessages().then((r) => setMessages(r.data || [])).catch(() => setMessages([]));
    getCommandes().then((r) => setCommandes(r.data || [])).catch(() => setCommandes([]));
  }, []);

  const msgATraiter = messages?.filter((m) => m.statut !== "lu").length;
  const cmdATraiter = commandes?.filter((c) => c.statut === "nouvelle").length;
  const usersActifs = users?.filter((u) => u.is_active !== false).length;
  const equipe = users
    ? Object.entries(users.reduce((acc, u) => { const r = u.role || "UT"; acc[r] = (acc[r] || 0) + 1; return acc; }, {}))
      .sort((a, b) => b[1] - a[1])
    : null;
  const periodeLabel = PERIODES.find((p) => p.key === periode)?.label;

  return (
    <div className="dbx">

      {/* ── En-tête ── */}
      <div className="dbx-head">
        <div>
          <h1 className="dbx-head__title">{salutation}{adminName ? `, ${adminName}` : ""}</h1>
          <p className="dbx-head__sub">Activité réelle du site OPTINET et des demandes clients.</p>
        </div>
        <div className="dbx-head__right">
          <span className="dbx-live" title="Visiteurs actifs ces 5 dernières minutes">
            <span className="dbx-live__dot" />
            {visites ? `${visites.live} en ligne` : "…"}
          </span>
          <div className="dbx-tabs" role="tablist" aria-label="Période">
            {PERIODES.map((p) => (
              <button key={p.key} role="tab" aria-selected={periode === p.key}
                className={`dbx-tab${periode === p.key ? " is-active" : ""}`}
                onClick={() => setPeriode(p.key)}>{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Indicateurs ── */}
      <div className="dbx-kpis">
        <Kpi icon="users" label="Visiteurs uniques" value={fmt(visites?.totaux.visiteurs)}
          hint={visites ? `${periodeLabel} · ${fmt(visites.aujourd_hui.visiteurs)} aujourd'hui` : "Chargement…"} />
        <Kpi icon="eye" label="Pages vues" value={fmt(visites?.totaux.pages_vues)}
          hint={visites ? `${periodeLabel} · ${visites.totaux.vues_par_visite.toLocaleString("fr-FR")} par visite` : "Chargement…"} />
        <Kpi icon="mail" tone={msgATraiter ? "warning" : "success"} label="Messages à traiter" value={fmt(msgATraiter)}
          hint={messages ? `sur ${fmt(messages.length)} messages reçus` : "Chargement…"} to="/admin/message" />
        <Kpi icon="cart" tone={cmdATraiter ? "warning" : "success"} label="Commandes nouvelles" value={fmt(cmdATraiter)}
          hint={commandes ? `sur ${fmt(commandes.length)} commandes` : "Chargement…"} href="/django-admin/OPTINET/commande/" />
        <Kpi icon="users" tone="neutral" label="Comptes utilisateurs" value={fmt(users?.length)}
          hint={users ? `${fmt(usersActifs)} actifs` : "Chargement…"} to="/admin/users" />
      </div>

      {/* ── Courbe de fréquentation ── */}
      <Card title={`Fréquentation · ${periodeLabel}`} className="dbx-span">
        <div className="dbx-chart">
          {!visites ? <div className="dbx-loading"><span className="dbx-spinner" />Chargement…</div> : (
            <Line
              data={{
                labels: visites.serie.map((j) => labelDate(j.date)),
                datasets: [{
                  label: "Visiteurs uniques",
                  data: visites.serie.map((j) => j.visiteurs),
                  borderColor: BRAND, borderWidth: 2,
                  pointRadius: visites.serie.length > 14 ? 0 : 3, pointHoverRadius: 5,
                  pointBackgroundColor: BRAND, tension: 0.3, fill: true,
                  backgroundColor: (ctx) => {
                    const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
                    g.addColorStop(0, "rgba(15,108,179,.18)");
                    g.addColorStop(1, "rgba(15,108,179,0)");
                    return g;
                  },
                }],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: "#0f172a", padding: 10, cornerRadius: 6, displayColors: false,
                    callbacks: { afterLabel: (c) => `Pages vues : ${visites.serie[c.dataIndex].pages_vues}` },
                  },
                },
                scales: {
                  y: { beginAtZero: true, grid: { color: "#eef2f6" }, border: { display: false }, ticks: { color: "#64748b", precision: 0 } },
                  x: { grid: { display: false }, border: { display: false }, ticks: { color: "#64748b", maxTicksLimit: 10 } },
                },
              }}
            />
          )}
        </div>
      </Card>

      {/* ── Messages + sources ── */}
      <div className="dbx-grid dbx-grid--2-1">
        <Card title="Derniers messages"
          action={<Link to="/admin/message" className="dbx-link">Tout voir{messages ? ` (${messages.length})` : ""} →</Link>}>
          {!messages ? <Empty>Chargement…</Empty> : messages.length === 0 ? <Empty>Aucun message reçu.</Empty> : (
            <ul className="dbx-msgs">
              {messages.slice(0, 5).map((m) => {
                const st = STATUT_MSG[m.statut] || { label: m.statut, cls: "neutral" };
                return (
                  <li key={m.id} className="dbx-msg">
                    <span className="dbx-avatar">{(m.nom || "?").slice(0, 2).toUpperCase()}</span>
                    <div className="dbx-msg__main">
                      <div className="dbx-msg__top">
                        <span className="dbx-msg__name">{m.nom}</span>
                        <span className="dbx-msg__time">{relativeTime(m.date_creation)}</span>
                      </div>
                      <div className="dbx-msg__subject">{m.sujet || "(Sans objet)"}</div>
                    </div>
                    <span className={`dbx-badge dbx-badge--${st.cls}`}>{st.label}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card title="Sources de trafic">
          {visites ? <BarList items={visites.sources} format={sourceLabel} /> : <Empty>Chargement…</Empty>}
        </Card>
      </div>

      {/* ── Détail de l'audience ── */}
      <div className="dbx-grid dbx-grid--3">
        <Card title="Pages les plus visitées">
          {visites ? <BarList items={visites.top_pages} format={pageLabel} /> : <Empty>Chargement…</Empty>}
        </Card>
        <Card title="Appareils">
          {visites ? <BarList items={visites.appareils} /> : <Empty>Chargement…</Empty>}
        </Card>
        <Card title={visites?.pays?.length ? "Pays des visiteurs" : "Navigateurs"}>
          {!visites ? <Empty>Chargement…</Empty> : visites.pays?.length
            ? <BarList items={visites.pays} format={paysLabel} />
            : <BarList items={visites.navigateurs} />}
        </Card>
      </div>

      {/* ── Accès rapides + équipe ── */}
      <div className="dbx-grid dbx-grid--2-1">
        <Card title="Accès rapides">
          <div className="dbx-shortcuts">
            {[
              { to: "/admin/journal", icon: "news", label: "Publier une actualité" },
              { to: "/admin/portfolio", icon: "folder", label: "Mettre à jour le portfolio" },
              { to: "/admin/galerie", icon: "image", label: "Gérer la galerie" },
              { to: "/admin/users", icon: "users", label: "Gérer les comptes" },
              { href: "/django-admin/", icon: "settings", label: "Administration technique" },
              { href: "https://optipub.ginolux.com/", icon: "chart", label: "Espace OPTIPUB", ext: true },
            ].map((s) => {
              const inner = (<><span className="dbx-shortcut__icon"><Icon d={ICONS[s.icon]} size={18} /></span>{s.label}{s.ext && <span className="dbx-shortcut__ext"><Icon d={ICONS.ext} size={14} /></span>}</>);
              return s.to
                ? <Link key={s.label} to={s.to} className="dbx-shortcut">{inner}</Link>
                : <a key={s.label} href={s.href} className="dbx-shortcut" {...(s.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>;
            })}
          </div>
        </Card>
        <Card title="Équipe" action={<Link to="/admin/users" className="dbx-link">Gérer →</Link>}>
          {!equipe ? <Empty>Chargement…</Empty> : equipe.length === 0 ? <Empty>Aucun compte.</Empty> : (
            <ul className="dbx-team">
              {equipe.map(([role, n]) => (
                <li key={role}><span>{ROLES[role] || role}</span><strong>{n}</strong></li>
              ))}
            </ul>
          )}
        </Card>
      </div>

    </div>
  );
};

export default Dashboard;
