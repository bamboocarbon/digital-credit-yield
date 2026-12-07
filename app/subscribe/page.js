import SubscribeBox from '@/components/SubscribeBox';

const description = 'Subscribe free to the Digital Credit Yield Daily Snapshot: STRC, SATA, BMNP, CHAD and MORE prices, dividend insight and the daily chart, emailed every market day.';

export const metadata = {
  alternates: { canonical: '/subscribe' },
  title: 'Subscribe',
  description,
  openGraph: {
    title: 'Subscribe',
    description,
    type: 'website',
    url: 'https://www.digitalcredityield.com/subscribe',
    images: [{ url: '/og?v=4&title=Subscribe&sub=Digital+Credit+Yield' }],
  },
  twitter: { card: 'summary_large_image', title: 'Subscribe', description },
};

export default function SubscribePage() {
  return (
    <div className="px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-center">Subscribe</h1>
      <SubscribeBox />
    </div>
  );
}
