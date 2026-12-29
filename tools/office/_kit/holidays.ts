/**
 * Holidays of central government offices in Delhi in 2027, from the Annexures of Office Memorandum
 * F. No. 12/2/2023-JCA of 16 July 2026 by the Department of Personnel and Training. Id-ul-Fitr,
 * Id-ul-Zuha, Muharram and Id-e-Milad can move by a day with the moon. Checked on 28 December 2026.
 */
export const HOLIDAY_YEAR = 2027;

export type Holiday = { month: number; date: number; name: string };

/** Turns lines such as "01-26 Republic Day" into holidays. */
export const readHolidays = (lines: string): Holiday[] =>
  lines
    .trim()
    .split("\n")
    .map((line) => ({
      month: Number(line.slice(0, 2)),
      date: Number(line.slice(3, 5)),
      name: line.slice(6),
    }));

/** Holidays that have the same date every year and are kept in all of India. */
export const NATIONAL: readonly Holiday[] = readHolidays(`
01-26 Republic Day
08-15 Independence Day
10-02 Gandhi Jayanti`);

export const GAZETTED: readonly Holiday[] = readHolidays(`
01-26 Republic Day
03-10 Id-ul-Fitr
03-23 Holi
03-26 Good Friday
04-15 Ram Navami
04-19 Mahavir Jayanti
05-17 Id-ul-Zuha (Bakrid)
05-20 Buddha Purnima
06-16 Muharram
08-15 Independence Day
08-15 Id-e-Milad
08-25 Janmashtami
10-02 Gandhi Jayanti
10-09 Dussehra
10-29 Diwali
11-14 Guru Nanak Jayanti
12-25 Christmas`);

export const RESTRICTED: readonly Holiday[] = readHolidays(`
01-01 New Year's Day
01-14 Makar Sankranti
01-15 Pongal
01-15 Guru Gobind Singh Jayanti
02-11 Basant Panchami
02-19 Shivaji Jayanti
02-20 Guru Ravidas Jayanti
03-02 Dayananda Saraswati Jayanti
03-05 Jamat-ul-Vida
03-06 Maha Shivratri
03-22 Holika Dahan
03-28 Easter Sunday
04-07 Gudi Padwa, Ugadi, Cheti Chand
04-14 Vaisakhi, Vishu
04-15 Bengali New Year, Bahag Bihu
05-09 Rabindranath Tagore Jayanti
07-05 Rath Yatra
08-15 Parsi New Year
08-17 Raksha Bandhan
09-04 Ganesh Chaturthi
09-12 Onam
10-06 Maha Saptami
10-07 Maha Ashtami
10-08 Maha Navami
10-15 Valmiki Jayanti
10-18 Karwa Chauth
10-28 Naraka Chaturdashi
10-30 Govardhan Puja
10-31 Bhai Dooj
11-04 Chhath Puja
11-24 Guru Tegh Bahadur Martyrdom Day
12-12 Hazrat Ali's Birthday
12-24 Christmas Eve`);
