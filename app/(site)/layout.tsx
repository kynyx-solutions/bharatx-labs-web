import Script from 'next/script';
import SiteShell from '@/components/SiteShell';
import { siteCodes } from '@/lib/server/seo';

/** Course, batch, blog and seat changes made in the admin show within a minute. */
export const revalidate = 60;

export async function generateMetadata() {
  const { verification } = await siteCodes();
  return verification ? { verification: { google: verification } } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { analytics } = await siteCodes();
  return (
    <>
      <SiteShell>{children}</SiteShell>
      {/* Google Analytics, only when its ID is saved in the admin. The admin itself is not measured. */}
      {analytics && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${analytics}`} />
          <Script id="analytics">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${analytics}');`}</Script>
        </>
      )}
    </>
  );
}
