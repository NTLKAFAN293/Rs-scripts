import { Link } from "wouter";
import { MessageCircle, Twitter, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const links = {
    quick: [
      { href: "/", label: "الرئيسية", id: "home" },
      { href: "/trending", label: "الأكثر رواجاً", id: "trending" },
      { href: "/upload", label: "رفع سكريبت", id: "upload" },
    ],
    legal: [
      { href: "/terms", label: "شروط الاستخدام", id: "terms" },
      { href: "/privacy", label: "سياسة الخصوصية", id: "privacy" },
      { href: "/dmca", label: "DMCA", id: "dmca" },
    ],
    support: [
      { href: "https://discord.gg/swDcUsfxkP", label: "سيرفر شركائنا", id: "partners", external: true },
      { href: "https://discord.gg/e7wTfYD5vG", label: "تواصل معنا", id: "contact", external: true },
    ],
  };

  return (
    <footer className="border-t border-border bg-card/50" data-testid="footer">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <span className="text-lg font-bold text-primary-foreground">R</span>
              </div>
              <span className="text-xl font-bold text-gradient">آر سكريبتس</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              المنصة الأولى للعثور على سكريبتات روبلوكس المجانية لجميع الألعاب.
            </p>
            <div className="flex gap-2">
              <a href="https://discord.gg/e7wTfYD5vG" target="_blank" rel="noopener noreferrer">
                <Button variant="ghost" size="icon">
                  <MessageCircle className="h-5 w-5" />
                </Button>
              </a>
              <Button variant="ghost" size="icon">
                <Twitter className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Youtube className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">روابط سريعة</h4>
            <ul className="space-y-2">
              {links.quick.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">قانوني</h4>
            <ul className="space-y-2">
              {links.legal.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold">الدعم</h4>
            <ul className="space-y-2">
              {links.support.map((link) => (
                <li key={link.id}>
                  <a 
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>© {currentYear} آر سكريبتس. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
