import "./employer-profile.css";

export type EmployerProfileData = {
  companyName: string;
  contact: string;
  email: string;
  city: string;
  country?: string;
  ntn: string;
  sector: string;
  address: string;
  website: string;
  overview: string;
};

type Props = {
  profile: EmployerProfileData;
  logoUrl: string;
  bannerUrl: string;
  onEdit?: () => void;
  onAdjustBanner?: () => void;
};

const shown = (value?: string) => value?.trim() || "Not provided";

function websiteHref(raw?: string) {
  const value = raw?.trim() || "";
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

function displayWebsite(raw?: string) {
  return (raw?.trim() || "").replace(/^https?:\/\//i, "");
}

function mapsHref(address?: string, city?: string, country?: string) {
  const parts = [address?.trim(), city?.trim(), country?.trim()].filter(Boolean);
  if (!parts.length) return "";
  const query = parts.join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function EmployerProfile({ profile, logoUrl, bannerUrl, onEdit, onAdjustBanner }: Props) {
  const name = shown(profile.companyName);
  const initials =
    profile.companyName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word[0])
      .join("")
      .toUpperCase() || "HR";
  const subtitle =
    [profile.sector?.trim(), [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(', ')]
      .filter(Boolean)
      .join("  ·  ") || "Company profile";
  const siteUrl = websiteHref(profile.website);
  const googleMapsUrl = mapsHref(profile.address, profile.city, profile.country);
  const mapsLabel =
    profile.address?.trim() || [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(', ');

  return (
    <section className="employer-profile-view" aria-label="Company Profile" data-node-id="830:1299">
      <div className="employer-cover">
        {bannerUrl ? (
          <img className="employer-cover-image" src={bannerUrl} alt={`${name} banner`} />
        ) : null}
        {onAdjustBanner ? (
          <button
            type="button"
            className="employer-adjust-banner-btn"
            onClick={onAdjustBanner}
          >
            {bannerUrl ? "Adjust Banner" : "Add Banner"}
          </button>
        ) : null}
      </div>

      <header className="employer-identity">
        <div className="employer-logo-circle">
          {logoUrl ? (
            <img src={logoUrl} alt={`${name} logo`} />
          ) : (
            <span className="employer-logo-initials" aria-label="Company logo not provided">
              {initials}
            </span>
          )}
        </div>
        <div className="employer-identity-text">
          <h1>{name}</h1>
          <p>{subtitle}</p>
        </div>
        {onEdit && <button type="button" className="employer-edit-btn" onClick={onEdit}>
          Edit Profile
        </button>}
      </header>

      <div className="employer-identity-divider" aria-hidden="true" />

      <div className="employer-cards-grid">
        <article className="employer-info-card">
          <h2>Business details</h2>
          <dl>
            <div className="employer-info-row">
              <dt>Sector</dt>
              <dd>{shown(profile.sector)}</dd>
            </div>
            <div className="employer-info-row">
              <dt>Website</dt>
              <dd>
                {siteUrl ? (
                  <a href={siteUrl} target="_blank" rel="noopener noreferrer">
                    {displayWebsite(profile.website)}
                  </a>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>
            <div className="employer-info-row">
              <dt>NTN</dt>
              <dd>{shown(profile.ntn)}</dd>
            </div>
          </dl>
        </article>

        <article className="employer-info-card">
          <h2>Contact &amp; Location</h2>
          <dl>
            <div className="employer-info-row is-compact">
              <dt>Email</dt>
              <dd>{shown(profile.email)}</dd>
            </div>
            <div className="employer-info-row is-compact">
              <dt>Contact</dt>
              <dd>{shown(profile.contact)}</dd>
            </div>
            <div className="employer-info-row is-compact">
              <dt>Address</dt>
              <dd>{shown(profile.address)}</dd>
            </div>
            <div className="employer-info-row is-compact">
              <dt>Google Maps</dt>
              <dd>
                {googleMapsUrl ? (
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                    {mapsLabel}
                  </a>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>
          </dl>
        </article>

        <article className="employer-info-card">
          <h2>About Company</h2>
          <div className="employer-overview-body">
            <h3>Company Overview</h3>
            <RichResponsibilities html={profile.overview || ''} />
          </div>
        </article>
      </div>
    </section>
  );
}
import { RichResponsibilities } from './ResponsibilitiesEditor';
