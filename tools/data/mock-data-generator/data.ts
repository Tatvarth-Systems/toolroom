export type Locale = "in" | "us" | "uk";

/** Splits a comma-separated list, which keeps long word lists compact in the source. */
const list = (text: string): readonly string[] => text.split(", ");

/** A city with the region, postcode prefix and (for India) GST state code that belong to it. */
export type Place = {
  city: string;
  region: string;
  postcode: string;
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

/** Reads "city|region|postcode|gst" records separated by semicolons. */
const places = (text: string): readonly Place[] =>
  text.split("; ").map((entry) => {
    const [city, region, postcode, gst] = entry.split("|");
    return gst ? { city, region, postcode, gst } : { city, region, postcode };
  });

/** Cities with matching regions and postcode prefixes; Indian ones carry their GST state code. */
export const PLACES: Record<Locale, readonly Place[]> = {
  in: places(
    "Pune|Maharashtra|411|27; Mumbai|Maharashtra|400|27; Nagpur|Maharashtra|440|27; Bengaluru|Karnataka|560|29; Mysuru|Karnataka|570|29; Chennai|Tamil Nadu|600|33; Coimbatore|Tamil Nadu|641|33; Hyderabad|Telangana|500|36; New Delhi|Delhi|110|07; Kolkata|West Bengal|700|19; Ahmedabad|Gujarat|380|24; Surat|Gujarat|395|24; Jaipur|Rajasthan|302|08; Lucknow|Uttar Pradesh|226|09; Kochi|Kerala|682|32; Thiruvananthapuram|Kerala|695|32; Bhopal|Madhya Pradesh|462|23; Indore|Madhya Pradesh|452|23; Chandigarh|Chandigarh|160|04; Panaji|Goa|403|30; Bhubaneswar|Odisha|751|21; Patna|Bihar|800|10; Guwahati|Assam|781|18; Visakhapatnam|Andhra Pradesh|530|37",
  ),
  us: places(
    "New York|NY|100; Los Angeles|CA|900; San Diego|CA|921; Chicago|IL|606; Houston|TX|770; Austin|TX|787; Dallas|TX|752; Phoenix|AZ|850; Philadelphia|PA|191; Seattle|WA|981; Denver|CO|802; Boston|MA|021; Atlanta|GA|303; Miami|FL|331; Portland|OR|972; Minneapolis|MN|554",
  ),
  uk: places(
    "London|England|SW; London|England|E; Manchester|England|M; Birmingham|England|B; Leeds|England|LS; Bristol|England|BS; Liverpool|England|L; Sheffield|England|S; Nottingham|England|NG; Oxford|England|OX; Cambridge|England|CB; Glasgow|Scotland|G; Edinburgh|Scotland|EH; Cardiff|Wales|CF; Belfast|Northern Ireland|BT",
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
