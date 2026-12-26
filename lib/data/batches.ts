/** A batch as shown on the website. Batches are managed in the admin (lib/server/batches.ts). */
export type PublicBatch = {
  id: string;
  slug: string; // course page
  title: string;
  type: 'Regular' | 'Weekend';
  level: string;
  duration: string;
  startDate: string; // YYYY-MM-DD
  classTime: string;
  venue: string;
  fee: number;
  seats: number;
  seatsLeft: number;
};
