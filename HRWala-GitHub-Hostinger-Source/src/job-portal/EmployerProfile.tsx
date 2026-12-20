import { useEffect, useRef, useState } from "react";
import { professionalCompanyOverview } from "./company-overview";
import { formatInternationalPhone } from "./personal-details";
import "./employer-profile.css";
import ProfilePhotoPreview from "./ProfilePhotoPreview";

export type EmployerProfileData = {
  companyName: string;
  contact: string;
  whatsapp?: string;
  contactCountry?: string;
  whatsappCountry?: string;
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
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value)) return "";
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

export default function EmployerProfile({
  profile,
  logoUrl,
  bannerUrl,
  onEdit,
  onAdjustBanner,
}: Props) {
  const overviewRef = useRef<HTMLElement>(null);
  const mapRef = useRef<HTMLElement>(null);
  const [overviewWords, setOverviewWords] = useState(100);
  useEffect(() => {
    const measure = () => {
      const width = overviewRef.current?.clientWidth || 400;
      const height = 260;
      // Estimate capacity at fixed 12px type, reserving header and card padding.
      const words = Math.max(
        55,
        Math.min(160, Math.floor((width - 38) / 38) * Math.floor((height - 100) / 20)),
      );
      setOverviewWords((previous) => (previous === words ? previous : words));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    if (overviewRef.current) observer.observe(overviewRef.current);
    if (mapRef.current) observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);
  const name = shown(profile.companyName);
  const hasNtn = Boolean(profile.ntn?.trim());
  const initials =
    profile.companyName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase() || "HR";
  const subtitle =
    [
      profile.sector?.trim(),
      [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", "),
    ]
      .filter(Boolean)
      .join("  ·  ") || "Company profile";
  const siteUrl = websiteHref(profile.website);
  const googleMapsUrl = mapsHref(profile.address, profile.city, profile.country);
  const mapsLabel =
    profile.address?.trim() ||
    [profile.city?.trim(), profile.country?.trim()].filter(Boolean).join(", ");

  const phone = formatInternationalPhone(
    profile.contact || "",
    profile.contactCountry || profile.country || "PK",
  );
  const whatsapp = formatInternationalPhone(
    profile.whatsapp || "",
    profile.whatsappCountry || profile.country || "PK",
  );
  const mapQuery = [profile.address, profile.city, profile.country].filter(Boolean).join(", ");
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  return (
    <section className="employer-profile-view" aria-label="Company Profile" data-node-id="830:1299">
      <div className="employer-cover">
        {bannerUrl ? (
          <img className="employer-cover-image" src={bannerUrl} alt={`${name} banner`} />
        ) : null}
        {onAdjustBanner ? (
          <button type="button" className="employer-adjust-banner-btn" onClick={onAdjustBanner}>
            {bannerUrl ? "Adjust Banner" : "Add Banner"}
          </button>
        ) : null}
      </div>

      <header className="employer-identity">
        <div className="employer-logo-circle">
          {logoUrl ? (
            <ProfilePhotoPreview src={logoUrl} name={name} className="employer-profile-logo" />
          ) : (
            <span className="employer-logo-initials" aria-label="Company logo not provided">
              {initials}
            </span>
          )}
        </div>
        <div className="employer-identity-text">
          <h1>
            <span>{name}</span>
            {hasNtn && (
              <span
                className="employer-ntn-badge"
                role="img"
                aria-label="NTN verified"
                title="NTN verified"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <polygon
                    points="12.00,1.60 14.37,3.16 17.20,2.99 18.47,5.53 21.01,6.80 20.84,9.63 22.40,12.00 20.84,14.37 21.01,17.20 18.47,18.47 17.20,21.01 14.37,20.84 12.00,22.40 9.63,20.84 6.80,21.01 5.53,18.47 2.99,17.20 3.16,14.37 1.60,12.00 3.16,9.63 2.99,6.80 5.53,5.53 6.80,2.99 9.63,3.16"
                    fill="currentColor"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m7.4 12.1 3.05 3.05 6.15-6.3"
                    stroke="#fff"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
          </h1>
          <p>{subtitle}</p>
        </div>
        {onEdit && (
          <button type="button" className="employer-edit-btn" onClick={onEdit}>
            Edit Profile
          </button>
        )}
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
          <h2>Contact</h2>
          <dl>
            <div className="employer-info-row is-compact">
              <dt>Email</dt>
              <dd>
                {profile.email ? (
                  <a href={`mailto:${profile.email.trim()}`}>{profile.email}</a>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>
            <div className="employer-info-row is-compact">
              <dt>Contact</dt>
              <dd>
                {" "}
                {phone ? <a href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a> : "Not provided"}
              </dd>
            </div>
            {whatsapp && (
              <div className="employer-info-row is-compact">
                <dt>WhatsApp</dt>
                <dd>
                  <a
                    href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {whatsapp}
                  </a>
                </dd>
              </div>
            )}
            <div className="employer-info-row is-compact">
              <dt>Address</dt>
              <dd>{shown(profile.address)}</dd>
            </div>
          </dl>
        </article>

        <article ref={overviewRef} className="employer-info-card employer-about-card">
          <h2>About Company</h2>
          <div className="employer-overview-body">
            <RichResponsibilities html={professionalCompanyOverview(profile, overviewWords)} />
          </div>
        </article>
        {googleMapsUrl && (
          <article ref={mapRef} className="employer-info-card employer-map-card">
            <h2>Location</h2>
            <iframe
              title={`${name} location: ${mapsLabel}`}
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
            <a
              className="employer-map-directions"
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps
            </a>
          </article>
        )}
      </div>
    </section>
  );
}
import { RichResponsibilities } from "./ResponsibilitiesEditor";
