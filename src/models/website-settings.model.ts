/**
 * Stored as a single record in collection_id = 'website_settings'.
 * Never stored inside nested data — one flat config object per website.
 */
export interface WebsiteSettingsData {
  [key: string]: string | undefined;
  // ── Hero section ─────────────────────────────────────────────────────────
  hero_bg_image?: string;           // full URL to the background photo
  hero_badge_label?: string;        // e.g. "Now live in your city"
  hero_headline_line1?: string;     // e.g. "Your City."
  hero_headline_line2?: string;     // e.g. "Your Services."
  hero_headline_line3?: string;     // e.g. "On Demand." (gradient text)
  hero_subheadline?: string;        // paragraph under headline
  hero_cta_label?: string;          // search button text, e.g. "Find Services"

  // ── Stats row (hero bottom) ───────────────────────────────────────────────
  stat1_value?: string;             // e.g. "2,000+"
  stat1_label?: string;             // e.g. "Service Providers"
  stat2_value?: string;
  stat2_label?: string;
  stat3_value?: string;
  stat3_label?: string;
  stat4_value?: string;
  stat4_label?: string;

  // ── "What We Offer" section ───────────────────────────────────────────────
  services_section_label?: string;  // e.g. "What We Offer"
  services_section_title?: string;  // e.g. "Every Service You Need"
  services_section_subtitle?: string;

  // ── "Why Waasha" / value section ─────────────────────────────────────────
  value_bg_image?: string;
  value_section_label?: string;     // e.g. "Why Waasha"
  value_section_title?: string;     // e.g. "Built for Trust,\nDesigned for Speed"
  value_section_description?: string;

  // ── For Business section ─────────────────────────────────────────────────
  business_section_label?: string;
  business_section_title?: string;
  business_section_description?: string;
  business_cta_label?: string;      // e.g. "Register Your Business"

  // ── Newsletter section ───────────────────────────────────────────────────
  newsletter_badge_label?: string;  // e.g. "Early Access"
  newsletter_title?: string;
  newsletter_subtitle?: string;

  // ── General / brand ──────────────────────────────────────────────────────
  site_name?: string;               // e.g. "Waasha"
  logo_url?: string;
  primary_color?: string;           // hex, e.g. "#7C5CFF"
}
