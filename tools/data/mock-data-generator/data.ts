export type Locale = "in" | "us" | "uk";

/** Splits a comma-separated list, which keeps long word lists compact in the source. */
const list = (text: string): readonly string[] => text.split(", ");

/** A city with the region, postcode prefix, codes in use after that prefix and (for India) GST state code that belong to it. */
export type Place = {
  city: string;
  region: string;
  postcode: string;
  /** Last three digits of its PIN codes, or numbers of its postcode districts; empty when any will do. */
  codes: readonly number[];
  gst?: string;
};

export const FIRST_NAMES: Record<Locale, readonly string[]> = {
  in: list(
    "Aarav, Aditya, Arjun, Rohan, Ishaan, Kabir, Rahul, Vikram, Karthik, Siddharth, Manish, Suresh, Imran, Farhan, Joseph, Harpreet, Anil, Deepak, Nikhil, Varun, Priya, Ananya, Diya, Aditi, Kavya, Sneha, Pooja, Neha, Meera, Lakshmi, Fatima, Ayesha, Sara, Riya, Shreya, Divya, Nisha, Simran, Anjali, Swati",
  ),
  us: list(
    "James, Michael, David, Daniel, Matthew, Anthony, Joshua, Andrew, Ryan, Carlos, Kevin, Brian, Jason, Luis, Tyler, Marcus, Ethan, Noah, Aiden, Logan, Emily, Sarah, Jessica, Ashley, Olivia, Emma, Sophia, Madison, Hannah, Grace, Maria, Chloe, Ava, Mia, Zoe, Lily, Natalie, Rachel, Megan, Jasmine",
  ),
  uk: list(
    "Oliver, George, Harry, Jack, Charlie, Thomas, Oscar, William, James, Alfie, Henry, Leo, Archie, Joshua, Freddie, Mohammed, Callum, Lewis, Rhys, Owen, Olivia, Amelia, Isla, Ava, Emily, Sophie, Grace, Lily, Poppy, Freya, Ella, Evie, Chloe, Millie, Holly, Megan, Eleanor, Ruby, Imogen, Niamh",
  ),
};

export const LAST_NAMES: Record<Locale, readonly string[]> = {
  in: list(
    "Sharma, Verma, Patel, Shah, Mehta, Iyer, Nair, Reddy, Rao, Gupta, Singh, Kaur, Khan, Sheikh, DSouza, Fernandes, Das, Banerjee, Chatterjee, Mukherjee, Joshi, Kulkarni, Deshpande, Pillai, Menon, Agarwal, Jain, Bhat, Naidu, Thomas",
  ),
  us: list(
    "Smith, Johnson, Williams, Brown, Jones, Garcia, Miller, Davis, Rodriguez, Martinez, Hernandez, Lopez, Wilson, Anderson, Taylor, Moore, Jackson, Martin, Lee, Thompson, White, Harris, Clark, Lewis, Robinson, Walker, Young, Allen, King, Nguyen",
  ),
  uk: list(
    "Smith, Jones, Taylor, Brown, Williams, Wilson, Johnson, Davies, Patel, Robinson, Wright, Thompson, Evans, Walker, White, Roberts, Green, Hall, Thomas, Clarke, Jackson, Wood, Harris, Edwards, Turner, Martin, Cooper, Hill, Ward, Hughes",
  ),
};

/** Writes out a list of numbers and ranges, such as "1-3,7". */
const ranges = (text: string): readonly number[] =>
  text
    .split(",")
    .filter(Boolean)
    .flatMap((part) => {
      const [from, to = from] = part.split("-").map(Number);
      return Array.from({ length: to - from + 1 }, (_, index) => from + index);
    });

/** Reads "city|region|postcode|codes|gst" records separated by semicolons. */
const places = (text: string): readonly Place[] =>
  text.split("; ").map((entry) => {
    const [city, region, postcode, codes = "", gst] = entry.split("|");
    const place = { city, region, postcode, codes: ranges(codes) };
    return gst ? { ...place, gst } : place;
  });

/** Cities with matching regions and postcodes (looked up at api.postalpincode.in and api.postcodes.io on 2027-01-01); Indian ones carry their GST state code. */
export const PLACES: Record<Locale, readonly Place[]> = {
  in: places(
    "Pune|Maharashtra|411|1-9,11-20|27; Mumbai|Maharashtra|400|1-20|27; Nagpur|Maharashtra|440|1-3,5-8,10,12-20|27; Bengaluru|Karnataka|560|1-20|29; Mysuru|Karnataka|570|1-12,14-20|29; Chennai|Tamil Nadu|600|1-20|33; Coimbatore|Tamil Nadu|641|1-20|33; Hyderabad|Telangana|500|1-20|36; New Delhi|Delhi|110|1-20|07; Kolkata|West Bengal|700|1-20|19; Ahmedabad|Gujarat|380|1-2,4-9,13-16,18-19|24; Surat|Gujarat|395|1-13,17|24; Jaipur|Rajasthan|302|1-6,12-13,15-20|08; Lucknow|Uttar Pradesh|226|1-20|09; Kochi|Kerala|682|1-13,15-20|32; Thiruvananthapuram|Kerala|695|1-20|32; Bhopal|Madhya Pradesh|462|1-4,7-8,10-11,13,16,20|23; Indore|Madhya Pradesh|452|1-3,5-7,9-16,18,20|23; Chandigarh|Chandigarh|160|1-2,4,9,11-12,15,17-20|04; Panaji|Goa|403|1-2,4-6|30; Bhubaneswar|Odisha|751|1-20|21; Patna|Bihar|800|1-20|10; Guwahati|Assam|781|1,3-20|18; Visakhapatnam|Andhra Pradesh|530|1-5,7-9,11-18,20|37",
  ),
  us: places(
    "New York|NY|100; Los Angeles|CA|900; San Diego|CA|921; Chicago|IL|606; Houston|TX|770; Austin|TX|787; Dallas|TX|752; Phoenix|AZ|850; Philadelphia|PA|191; Seattle|WA|981; Denver|CO|802; Boston|MA|021; Atlanta|GA|303; Miami|FL|331; Portland|OR|972; Minneapolis|MN|554",
  ),
  uk: places(
    "London|England|SW|2-20; London|England|E|1-18,20; Manchester|England|M|1-9,11-20; Birmingham|England|B|1-21; Leeds|England|LS|1-19; Bristol|England|BS|1-11,13-16; Liverpool|England|L|1-20; Sheffield|England|S|1-14; Nottingham|England|NG|1-11; Oxford|England|OX|1-4; Cambridge|England|CB|1-5; Glasgow|Scotland|G|1-5,11-15; Edinburgh|Scotland|EH|1-17; Cardiff|Wales|CF|5,10-11,14-15,23-24; Belfast|Northern Ireland|BT|1-17",
  ),
};

export const COUNTRY: Record<Locale, string> = {
  in: "India",
  us: "United States",
  uk: "United Kingdom",
};

export const STREETS: Record<
  Locale,
  { names: readonly string[]; kinds: readonly string[] }
> = {
  in: {
    names: list(
      "MG, Station, Gandhi, Nehru, Park, Lake, Temple, Market, Ring, Tilak, Shivaji, Netaji, Rajaji, Church, Hill",
    ),
    kinds: list("Road, Marg, Street, Nagar, Colony, Layout"),
  },
  us: {
    names: list(
      "Maple, Oak, Pine, Cedar, Elm, Washington, Lincoln, Lake, Hill, Park, Sunset, River, Main, Highland, Madison",
    ),
    kinds: list("Street, Avenue, Road, Drive, Lane, Boulevard, Court"),
  },
  uk: {
    names: list(
      "High, Church, Station, Victoria, Mill, King, Queen, Park, Manor, Albert, York, Grange, Chapel, Green, Bridge",
    ),
    kinds: list("Street, Road, Lane, Close, Avenue, Way, Gardens"),
  },
};

export const COMPANY_SUFFIX: Record<Locale, readonly string[]> = {
  in: list(
    "Traders Pvt Ltd, Enterprises, Industries Pvt Ltd, Technologies Pvt Ltd, Foods LLP, Textiles, Pharma Pvt Ltd, Logistics LLP, Agencies, Solutions Pvt Ltd",
  ),
  us: list(
    "Inc, LLC, Group, Labs Inc, Systems LLC, Partners, Supply Co, Holdings Inc, Foods LLC, Logistics Inc",
  ),
  uk: list(
    "Ltd, Holdings Ltd, Partners LLP, Group Ltd, Trading Ltd, Services Ltd, Consulting Ltd, & Sons Ltd, Supplies Ltd, Foods Ltd",
  ),
};

export const JOBS = list(
  "Accountant, Sales Executive, Software Engineer, HR Manager, Operations Lead, Marketing Analyst, Customer Support Associate, Store Manager, Data Analyst, Product Designer, Business Analyst, Project Manager, Teacher, Nurse, Electrician, Graphic Designer, Content Writer, QA Engineer, Finance Manager, Logistics Coordinator",
);

export const LOREM = list(
  "lorem, ipsum, dolor, sit, amet, consectetur, adipiscing, elit, sed, do, eiusmod, tempor, incididunt, ut, labore, et, dolore, magna, aliqua, enim, ad, minim, veniam, quis, nostrud, exercitation, ullamco, laboris, nisi, aliquip, ex, ea, commodo, consequat",
);

/** Area codes used with the 555-01xx numbers set aside for fiction in North America. */
export const US_AREA_CODES = [
  "201",
  "212",
  "305",
  "312",
  "415",
  "512",
  "617",
  "702",
  "206",
  "303",
] as const;

/** RFC 5737 address blocks reserved for documentation, so generated IPs never point at a real host. */
export const TEST_NETWORKS = ["192.0.2", "198.51.100", "203.0.113"] as const;

export const EMAIL_DOMAINS = [
  "example.com",
  "example.org",
  "example.net",
] as const;
