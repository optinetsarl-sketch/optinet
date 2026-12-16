import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { getPortfolios } from '../../services/authService';
import '../styles_admin/public_portfolio.css';

const PLACEHOLDER_TEXT = /^(?:test|thoma|r{3,}|d{3,})$/i;

const isPublishablePortfolio = (item) => {
  if (!item.est_actif || !item.image_principale || !item.titre?.trim()) return false;
  return ![item.titre, item.description, item.technologies]
    .some((value) => PLACEHOLDER_TEXT.test((value || '').trim()));
};

const parseTechnologies = (technologies) =>
  (technologies || '')
    .split(',')
    .map((tech) => tech.trim())
    .filter(Boolean);

const formatProjectDate = (dateStr, language) => {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const locale = language === 'en' ? 'en-US' : language === 'zh' ? 'zh-CN' : 'fr-FR';
  return parsed.toLocaleDateString(locale, { year: 'numeric', month: 'short' });
};

const PortfolioSection = () => {
  const [portfolios, setPortfolios] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const { language, t, tDynamic } = useLanguage();

  useEffect(() => {
    getPortfolios()
      .then((res) => {
        const activePortfolios = (Array.isArray(res.data) ? res.data : [])
          .filter(isPublishablePortfolio)
          .sort((a, b) => a.ordre_affichage - b.ordre_affichage);
        setPortfolios(activePortfolios);
      })
      .catch((err) => {
        console.error("Erreur lors de la récupération du portfolio:", err);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const categories = useMemo(() => {
    const map = new Map();
    portfolios.forEach((item) => {
      const catName = item.categorie?.nom?.trim();
      if (!catName) return;
      map.set(catName, (map.get(catName) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [portfolios]);

  const filteredPortfolios = useMemo(() => {
    if (selectedCategory === 'ALL') return portfolios;
    return portfolios.filter((item) => item.categorie?.nom?.trim() === selectedCategory);
  }, [portfolios, selectedCategory]);

  return (
    <section className="pub-portfolio-section" id="portfolio">
      <div className="pub-portfolio-header">
        <div className="section-tag">{t("portfolio_tag")}</div>
        <h2 className="section-title">
          {t("portfolio_title_1")} <span className="accent">{t("portfolio_title_2")}</span>
        </h2>
        <p className="section-sub">
          {t("portfolio_sub")}
        </p>
      </div>

      {/* Profil CV et Certifications */}
      <div className="pub-portfolio-profile">
        <div className="pub-portfolio-profile-main">
          <div className="pub-portfolio-avatar" aria-hidden="true">NT</div>
          <div className="pub-portfolio-profile-info">
            <h3>NABINE Tassounti</h3>
            <p className="pub-portfolio-profile-role">{t("portfolio_profile_role")}</p>
            <p className="pub-portfolio-profile-summary">{t("portfolio_profile_summary")}</p>
          </div>
        </div>

        <div className="pub-portfolio-stats">
          <div className="pub-portfolio-stat">
            <strong>{portfolios.length || 11}+</strong>
            <span>{t("portfolio_stats_projects")}</span>
          </div>
          <div className="pub-portfolio-stat">
            <strong>7</strong>
            <span>{t("portfolio_stats_certs")}</span>
          </div>
          <div className="pub-portfolio-stat">
            <strong>{t("portfolio_stats_exp_value")}</strong>
            <span>{t("portfolio_stats_exp")}</span>
          </div>
        </div>

        <div className="pub-portfolio-profile-links">
          <Link to="/certifications" className="pub-profile-pill pub-profile-pill-accent">
            {t("portfolio_view_certs")}
          </Link>
          <Link to="/direction" className="pub-profile-pill">
            {t("portfolio_view_direction")}
          </Link>
          <Link to="/journal" className="pub-profile-pill">
            {t("portfolio_view_journal")}
          </Link>
          <Link to="/contact" className="pub-profile-pill">
            {t("portfolio_empty_cta")}
          </Link>
        </div>
      </div>

      {!loading && portfolios.length > 0 && (
        <div className="pub-portfolio-filters" role="tablist" aria-label={t("portfolio_tag")}>
          <button
            type="button"
            className={`pub-filter-btn ${selectedCategory === 'ALL' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('ALL')}
            aria-pressed={selectedCategory === 'ALL'}
          >
            {t("portfolio_filter_all")} ({portfolios.length})
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.name}
              className={`pub-filter-btn ${selectedCategory === cat.name ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.name)}
              aria-pressed={selectedCategory === cat.name}
            >
              {tDynamic(cat.name)} ({cat.count})
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="pub-portfolio-status" role="status">{t("portfolio_loading")}</p>
      ) : filteredPortfolios.length === 0 ? (
        <div className="pub-portfolio-empty" role="status">
          <h3>{t(loadError ? "portfolio_error_title" : "portfolio_empty_title")}</h3>
          <p>{t(loadError ? "portfolio_error_sub" : "portfolio_empty_sub")}</p>
          <Link className="pub-portfolio-empty-link" to="/contact">
            {t("portfolio_empty_cta")}
          </Link>
        </div>
      ) : (
        <div className="pub-portfolio-grid">
          {filteredPortfolios.map((item, index) => {
            const techList = parseTechnologies(item.technologies);
            const visibleTechs = techList.slice(0, 4);
            const extraCount = techList.length - visibleTechs.length;

            return (
              <article
                className="pub-portfolio-card"
                key={item.id}
                style={{ animationDelay: `${(index % 6) * 0.05}s` }}
              >
                <div className="pub-portfolio-img-wrapper">
                  <img
                    src={item.image_principale}
                    alt={tDynamic(item.titre)}
                    className="pub-portfolio-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="pub-portfolio-overlay">
                    <button
                      type="button"
                      className="pub-portfolio-link pub-portfolio-btn"
                      onClick={() => setSelectedProject(item)}
                    >
                      {t("portfolio_details")}
                    </button>
                    {item.lien_projet ? (
                      <a
                        href={item.lien_projet}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pub-portfolio-link pub-portfolio-link-outline"
                      >
                        {t("portfolio_view_project")}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                          <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                      </a>
                    ) : null}
                  </div>
                </div>

                <div className="pub-portfolio-content">
                  <div className="pub-portfolio-meta">
                    {item.categorie && (
                      <span className="pub-portfolio-client">{tDynamic(item.categorie.nom)}</span>
                    )}
                    {item.date_realisation && (
                      <span className="pub-portfolio-date">
                        {formatProjectDate(item.date_realisation, language)}
                      </span>
                    )}
                  </div>

                  <h3 className="pub-portfolio-title">
                    <button
                      type="button"
                      className="pub-portfolio-title-btn"
                      onClick={() => setSelectedProject(item)}
                    >
                      {tDynamic(item.titre)}
                    </button>
                  </h3>

                  <p className="pub-portfolio-desc">{tDynamic(item.description)}</p>

                  <div className="pub-portfolio-tags">
                    {visibleTechs.map((tech) => (
                      <span className="pub-portfolio-tag" key={tech}>{tech}</span>
                    ))}
                    {extraCount > 0 && (
                      <span className="pub-portfolio-tag pub-portfolio-tag-more">+{extraCount}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedProject && (
        <div
          className="pub-portfolio-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="pub-portfolio-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="portfolio-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pub-portfolio-modal-close"
              onClick={() => setSelectedProject(null)}
              aria-label={t("portfolio_close")}
            >
              ✕
            </button>

            <div className="pub-portfolio-modal-media">
              <img
                src={selectedProject.image_principale}
                alt={tDynamic(selectedProject.titre)}
              />
            </div>

            <div className="pub-portfolio-modal-body">
              <div className="pub-portfolio-meta">
                {selectedProject.categorie && (
                  <span className="pub-portfolio-client">
                    {tDynamic(selectedProject.categorie.nom)}
                  </span>
                )}
                {selectedProject.date_realisation && (
                  <span className="pub-portfolio-date">
                    {t("portfolio_realized_on")} {formatProjectDate(selectedProject.date_realisation, language)}
                  </span>
                )}
              </div>

              <h3 id="portfolio-modal-title" className="pub-portfolio-modal-title">
                {tDynamic(selectedProject.titre)}
              </h3>

              <p className="pub-portfolio-modal-desc">
                {tDynamic(selectedProject.description)}
              </p>

              <div className="pub-portfolio-modal-stack">
                <span className="pub-portfolio-modal-stack-label">{t("portfolio_tech_stack")}</span>
                <div className="pub-portfolio-tags">
                  {parseTechnologies(selectedProject.technologies).map((tech) => (
                    <span className="pub-portfolio-tag" key={tech}>{tech}</span>
                  ))}
                </div>
              </div>

              <div className="pub-portfolio-modal-actions">
                {selectedProject.lien_projet ? (
                  <a
                    href={selectedProject.lien_projet}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pub-portfolio-link"
                  >
                    {t("portfolio_view_project")} ↗
                  </a>
                ) : (
                  <Link to="/contact" className="pub-portfolio-link">
                    {t("portfolio_empty_cta")}
                  </Link>
                )}
                <button
                  type="button"
                  className="pub-portfolio-modal-btn-secondary"
                  onClick={() => setSelectedProject(null)}
                >
                  {t("portfolio_close")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default PortfolioSection;
