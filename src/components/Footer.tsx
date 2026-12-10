
import { Facebook, Linkedin, Twitter, Mail, Phone, MapPin, ArrowRight, Shield, Award, Zap, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { useLiveSettings } from "@/hooks/useLiveSettings";
import { useMenuItems } from "@/hooks/useMenuItems";

export const Footer = () => {
  const { settings } = useLiveSettings();
  const { data: menuItems } = useMenuItems();

  const footerStyle = {
    backgroundColor: settings?.secondary_color || '#2C2C2C', // Gris anthracite par défaut
    color: settings?.text_color || '#ffffff'
  };

  const currentYear = new Date().getFullYear();
  const defaultCopyright = `© ${currentYear} ${settings?.site_name || 'PROQUELEC'}. Tous droits réservés.`;

  // Fetch dynamic footer menu items
  const dbFooterMenuItems = menuItems?.filter((item) => item.menu_type === 'footer' && item.is_active).
  sort((a, b) => (a.menu_order || 0) - (b.menu_order || 0)) || [];

  const footerLinks = {
    navigation: dbFooterMenuItems.length > 0 ?
    dbFooterMenuItems.map((item) => ({ id: item.id, label: item.title, path: item.url })) :
    [
    { label: "Accueil", path: "/" },
    { label: "À propos", path: "/about" },
    { label: "Activités", path: "/activities" },
    { label: "Nos labels", path: "/labels" },
    { label: "Documents", path: "/documents" },
    { label: "Blog & Actualités", path: "/blog" },
    { label: "Événements", path: "/events" }],

    services: [
    { label: "Formations", path: "/formations", icon: BookOpen },
    { label: "Certifications", path: "/certifications", icon: Award },
    { label: "Documentation", path: "/documents", icon: Shield },
    { label: "Labels", path: "/labels", icon: Zap },
    { label: "Contact", path: "/contact", icon: Mail }]

  };

  const SocialLink = ({ href, icon: Icon, label }) =>
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="group flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 hover:bg-white/[0.18] transition-all duration-200">
    
      <Icon className="h-4 w-4" />
    </a>;


  const FooterLink = ({ to, children, icon: Icon = null }) =>
  <Link
    to={to}
    className="group text-sm opacity-80 hover:opacity-100 transition-opacity duration-200 inline-flex items-center gap-1.5">
    
      {Icon && <Icon className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />}
      {children}
    </Link>;


  return (
    <footer
      className={`mt-0 relative overflow-hidden text-white bg-cover bg-center bg-no-repeat ${settings?.footer_background_url ? 'footer-with-bg' : 'bg-[var(--proq-blue-dark,#054393)]'}`}>
      
      {settings?.footer_background_url &&
      <style dangerouslySetInnerHTML={{
        __html: `
          .footer-with-bg {
            background-image: linear-gradient(rgba(2,11,26,0.88), rgba(2,11,26,0.92)), url(${settings.footer_background_url});
          }
        ` }} />
      }

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 md:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 mb-12">
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {settings?.logo_url ?
                <img
                  src={settings.logo_url}
                  alt={settings.site_name}
                  className="h-10 sm:h-11 w-auto" loading="lazy" /> :


                <img
                  src="/logo.png"
                  alt="PROQUELEC"
                  className="h-10 sm:h-11 w-auto object-contain" loading="lazy" />

                }
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {settings?.site_name || "PROQUELEC"}
                </h3>
              </div>
              <p className="text-sm opacity-70 max-w-xs leading-relaxed">
                {settings?.slogan?.replace('S?curit?', 'Sécurité')?.replace('Qualit?', 'Qualité') || "Information · Sensibilisation · Conseil"}
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-white/10">
              {settings?.address &&
              <div className="flex items-start gap-2 text-sm group">
                  <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5 opacity-55" />
                  <span className="opacity-80">{settings.address}</span>
                </div>
              }
              {settings?.phone_number &&
              <a href={`tel:${settings.phone_number}`} className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100 transition-opacity">
                  <Phone className="h-4 w-4 flex-shrink-0 opacity-55" />
                  <span>{settings.phone_number}</span>
                </a>
              }
              {settings?.contact_email &&
              <a href={`mailto:${settings.contact_email}`} className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100 transition-opacity">
                  <Mail className="h-4 w-4 flex-shrink-0 opacity-55" />
                  <span className="break-all">{settings.contact_email}</span>
                </a>
              }
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold mb-5 tracking-wide uppercase text-white/90">
              Navigation
            </h4>
            <ul className="space-y-3">
              {footerLinks.navigation.map((link, index) =>
              <li key={link.id || link.path || `footer-${index}`}>
                  <FooterLink to={link.path}>
                    {link.label}
                  </FooterLink>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold mb-5 tracking-wide uppercase text-white/90">
              Services
            </h4>
            <ul className="space-y-3">
              {footerLinks.services.map((service) =>
              <li key={service.path}>
                  <FooterLink to={service.path} icon={service.icon}>
                    {service.label}
                  </FooterLink>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold mb-5 tracking-wide uppercase text-white/90">
              Suivez-nous
            </h4>
            <div className="flex flex-wrap gap-2.5">
              {settings?.facebook_url &&
              <SocialLink href={settings.facebook_url} icon={Facebook} label="Facebook" />
              }
              {settings?.linkedin_url &&
              <SocialLink href={settings.linkedin_url} icon={Linkedin} label="LinkedIn" />
              }
              {settings?.twitter_url &&
              <SocialLink href={settings.twitter_url} icon={Twitter} label="Twitter / X" />
              }
              {settings?.contact_email &&
              <SocialLink href={`mailto:${settings.contact_email}`} icon={Mail} label="Email" />
              }
            </div>

            <Link
              to="/contact"
              className="mt-6 inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/[0.16] text-sm font-medium transition-all duration-200 group">
              
              <span>Nous contacter</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10 my-8"></div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-xs sm:text-sm opacity-60 text-center sm:text-left">
            {settings?.copyright_text || defaultCopyright}
          </p>
          <div className="flex justify-center sm:justify-end gap-4 text-xs sm:text-sm flex-wrap">
            <Link to="/legal" className="opacity-60 hover:opacity-100 transition-opacity">
              Mentions légales
            </Link>
            <span className="opacity-25">·</span>
            <Link to="/legal" className="opacity-60 hover:opacity-100 transition-opacity">
              Confidentialité
            </Link>
            <span className="opacity-25">·</span>
            <Link to="/sitemap" className="opacity-60 hover:opacity-100 transition-opacity">
              Plan du site
            </Link>
          </div>
        </div>
      </div>
    </footer>);

};