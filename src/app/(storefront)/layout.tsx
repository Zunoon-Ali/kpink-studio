import { brandingService } from "@/services/branding.service";
import { StorefrontHeader } from "@/components/layout/StorefrontHeader";
import { StorefrontFooter } from "@/components/layout/StorefrontFooter";
import { ChatbotWidget } from "@/components/chatbot/ChatbotWidget";
import { StoreStructuredData } from "@/components/seo/StoreStructuredData";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await brandingService.getSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <StoreStructuredData
        brandName={settings.brandName}
        description={settings.brandStory}
        contactEmail={settings.contactEmail}
        logoUrl={settings.logoUrl}
      />
      <StorefrontHeader
        brandName={settings.brandName}
        announcementText={settings.announcementText}
        announcementLink={settings.announcementLink}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter
        brandName={settings.brandName}
        tagline={settings.tagline}
        locationText={settings.locationText}
        footerText={settings.footerText}
      />
      {settings.chatbotEnabled && (
        <ChatbotWidget welcomeMessage={settings.chatbotWelcome} />
      )}
    </div>
  );
}
