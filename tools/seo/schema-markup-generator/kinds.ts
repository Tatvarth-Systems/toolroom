import type { Check } from "@/components/tool/check-list";
import { encodeEntities } from "@/tools/developer/html-entity-encoder/logic";

import {
  asDuration,
  linesOf,
  oneOrMany,
  readHours,
  readPrice,
  withZone,
} from "./logic";

export type Values = Readonly<Record<string, string>>;

export type SchemaField = {
  key: string;
  label: string;
  input:
    | "text"
    | "long"
    | "url"
    | "urls"
    | "lines"
    | "date"
    | "moment"
    | "price"
    | "whole"
    | "hours"
    | "trail"
    | "select";
  /** What Google's page for this type says about it. */
  need?: "required" | "recommended";
  options?: readonly { value: string; label: string }[];
  hint?: string;
};

export type SchemaKind = {
  value: string;
  label: string;
  /** What the markup is for, in one sentence. */
  about: string;
  fields: readonly SchemaField[];
  example: Values;
  build: (values: Values) => object;
  /** Rules that involve more than one field. */
  check?: (values: Values) => Check[];
};

/** Makes options whose labels are their values. */
const plainOptions = (...values: string[]) =>
  values.map((value) => ({ value, label: value }));

const CURRENCIES = plainOptions(
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "AUD",
  "CAD",
  "SGD",
);

const ADDRESS: readonly SchemaField[] = [
  { key: "street", label: "Street address", input: "text", need: "required" },
  { key: "city", label: "City", input: "text", need: "required" },
  { key: "region", label: "State", input: "text", need: "recommended" },
  { key: "pin", label: "PIN code", input: "text", need: "recommended" },
  {
    key: "country",
    label: "Country",
    input: "text",
    need: "required",
    hint: "Two letters, such as IN.",
  },
];

/** Builds a postal address. */
const address = (values: Values) => ({
  "@type": "PostalAddress",
  streetAddress: values.street,
  addressLocality: values.city,
  addressRegion: values.region,
  postalCode: values.pin,
  addressCountry: values.country,
});

const ZONE: SchemaField = {
  key: "zone",
  label: "Time zone",
  input: "select",
  options: [
    { value: "+05:30", label: "India (+05:30)" },
    { value: "+00:00", label: "UTC (+00:00)" },
    { value: "+01:00", label: "+01:00" },
    { value: "+04:00", label: "Gulf (+04:00)" },
    { value: "+08:00", label: "Singapore (+08:00)" },
    { value: "+10:00", label: "Sydney, winter (+10:00)" },
    { value: "-05:00", label: "New York, winter (-05:00)" },
    { value: "-08:00", label: "Los Angeles, winter (-08:00)" },
  ],
};

/** Gives a note when the second of two dates comes before the first. */
const inOrder = (first = "", second = "", text: string): Check[] =>
  first && second && second < first ? [{ level: "missing", text }] : [];

/** Reads a latitude or longitude within its limits. */
const readCoordinate = (text = "", most: number): number | undefined => {
  const value = Number(text.trim());
  return /^-?\d+(?:\.\d+)?$/.test(text.trim()) && Math.abs(value) <= most
    ? value
    : undefined;
};

/** Turns text with blank lines into HTML paragraphs, which Google asks for in job descriptions. */
const paragraphs = (text = ""): string =>
  text
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map(
      (part) =>
        `<p>${encodeEntities(part, "markup", "named").replace(/\r?\n/g, "<br>")}</p>`,
    )
    .join("");

/**
 * The kinds of markup on offer. What is required and recommended follows Google's page for each type
 * at developers.google.com/search/docs/appearance/structured-data, read on 2026-12-28.
 */
export const KINDS: readonly SchemaKind[] = [
  {
    value: "local-business",
    label: "Local business",
    about:
      "For the contact page or home page of a shop, clinic, office or restaurant.",
    fields: [
      { key: "name", label: "Business name", input: "text", need: "required" },
      {
        key: "type",
        label: "Kind of business",
        input: "select",
        options: [
          { value: "LocalBusiness", label: "Any local business" },
          { value: "Store", label: "Shop" },
          { value: "Restaurant", label: "Restaurant" },
          { value: "CafeOrCoffeeShop", label: "Cafe" },
          { value: "Bakery", label: "Bakery" },
          { value: "Dentist", label: "Dentist" },
          { value: "MedicalClinic", label: "Clinic" },
          { value: "Pharmacy", label: "Pharmacy" },
          { value: "BeautySalon", label: "Beauty salon" },
          { value: "HealthClub", label: "Gym" },
          { value: "Hotel", label: "Hotel" },
          { value: "RealEstateAgent", label: "Estate agent" },
          { value: "AutoRepair", label: "Car repair" },
          { value: "Electrician", label: "Electrician" },
          { value: "Plumber", label: "Plumber" },
          { value: "LegalService", label: "Lawyer" },
          { value: "AccountingService", label: "Accountant" },
        ],
      },
      ...ADDRESS,
      {
        key: "phone",
        label: "Phone",
        input: "text",
        need: "recommended",
        hint: "With the country code.",
      },
      { key: "url", label: "Website", input: "url", need: "recommended" },
      {
        key: "hours",
        label: "Opening hours",
        input: "hours",
        need: "recommended",
        hint: "One line each, such as Mon-Fri 09:30-18:00. Leave out closed days.",
      },
      {
        key: "price",
        label: "Price range",
        input: "text",
        need: "recommended",
        hint: "Such as ₹₹ or ₹200-500.",
      },
      {
        key: "latitude",
        label: "Latitude",
        input: "text",
        need: "recommended",
        hint: "At least 5 decimal places.",
      },
      {
        key: "longitude",
        label: "Longitude",
        input: "text",
        need: "recommended",
      },
      { key: "images", label: "Addresses of photos", input: "urls" },
    ],
    example: {
      name: "Example Tea House",
      type: "CafeOrCoffeeShop",
      street: "12 Market Road",
      city: "Pune",
      region: "Maharashtra",
      pin: "411001",
      country: "IN",
      phone: "+91 98765 43210",
      url: "https://example.com",
      hours: "Mon-Fri 08:00-21:00\nSat, Sun 09:00-22:00",
      price: "₹₹",
      latitude: "18.52043",
      longitude: "73.85674",
      images: "https://example.com/shop.jpg",
    },
    build: (values) => ({
      "@type": values.type || "LocalBusiness",
      name: values.name,
      image: oneOrMany(values.images),
      url: values.url,
      telephone: values.phone,
      priceRange: values.price,
      address: address(values),
      geo: {
        "@type": "GeoCoordinates",
        latitude: readCoordinate(values.latitude, 90),
        longitude: readCoordinate(values.longitude, 180),
      },
      openingHoursSpecification: linesOf(values.hours)
        .map(readHours)
        .filter((hours) => hours !== undefined)
        .map((hours) => ({ "@type": "OpeningHoursSpecification", ...hours })),
    }),
    check: (values) =>
      [
        ["Latitude", values.latitude, 90] as const,
        ["Longitude", values.longitude, 180] as const,
      ]
        .filter(
          ([, value, most]) =>
            value?.trim() && readCoordinate(value, most) === undefined,
        )
        .map(([name, , most]) => ({
          level: "missing",
          text: `${name} has to be a number between -${most} and ${most}.`,
        })),
  },
  {
    value: "organization",
    label: "Organisation",
    about:
      "For the home page of a company, school or charity. It can tell Google which logo to use.",
    fields: [
      { key: "name", label: "Name", input: "text", need: "recommended" },
      { key: "url", label: "Website", input: "url", need: "recommended" },
      {
        key: "logo",
        label: "Address of the logo",
        input: "url",
        need: "recommended",
        hint: "At least 112 × 112 pixels, and readable on white.",
      },
      { key: "legalName", label: "Registered name", input: "text" },
      { key: "about", label: "Description", input: "long" },
      { key: "email", label: "Email", input: "text" },
      { key: "phone", label: "Phone", input: "text" },
      { key: "founded", label: "Founded on", input: "date" },
      ...ADDRESS.map((field) => ({ ...field, need: undefined })),
      {
        key: "profiles",
        label: "Profiles elsewhere",
        input: "urls",
        need: "recommended",
        hint: "LinkedIn, Instagram and others, one per line.",
      },
    ],
    example: {
      name: "Example Foods",
      url: "https://example.com",
      logo: "https://example.com/logo.png",
      legalName: "Example Foods Private Limited",
      about: "Small-batch pickles and spice mixes from Nashik.",
      email: "hello@example.com",
      phone: "+91 98765 43210",
      founded: "2015-08-01",
      street: "4 College Road",
      city: "Nashik",
      region: "Maharashtra",
      pin: "422005",
      country: "IN",
      profiles:
        "https://www.linkedin.com/company/example\nhttps://www.instagram.com/example",
    },
    build: (values) => ({
      "@type": "Organization",
      name: values.name,
      legalName: values.legalName,
      url: values.url,
      logo: values.logo,
      description: values.about,
      email: values.email,
      telephone: values.phone,
      foundingDate: values.founded,
      address: address(values),
      sameAs: linesOf(values.profiles),
    }),
  },
  {
    value: "product",
    label: "Product",
    about:
      "For a page where people can buy one product. It can show price and stock in the results.",
    fields: [
      { key: "name", label: "Product name", input: "text", need: "required" },
      {
        key: "images",
        label: "Addresses of photos",
        input: "urls",
        need: "required",
      },
      { key: "price", label: "Price", input: "price", need: "required" },
      {
        key: "currency",
        label: "Currency",
        input: "select",
        options: CURRENCIES,
      },
      {
        key: "about",
        label: "Description",
        input: "long",
        need: "recommended",
      },
      { key: "brand", label: "Brand", input: "text", need: "recommended" },
      {
        key: "sku",
        label: "Your item number (SKU)",
        input: "text",
        need: "recommended",
      },
      {
        key: "gtin",
        label: "Barcode number (GTIN)",
        input: "whole",
        need: "recommended",
      },
      {
        key: "stock",
        label: "Stock",
        input: "select",
        options: [
          { value: "InStock", label: "In stock" },
          { value: "OutOfStock", label: "Out of stock" },
          { value: "PreOrder", label: "Pre-order" },
          { value: "BackOrder", label: "Back order" },
        ],
      },
      {
        key: "condition",
        label: "Condition",
        input: "select",
        options: [
          { value: "NewCondition", label: "New" },
          { value: "RefurbishedCondition", label: "Refurbished" },
          { value: "UsedCondition", label: "Used" },
        ],
      },
      {
        key: "url",
        label: "Address of the page",
        input: "url",
        need: "recommended",
      },
      { key: "until", label: "Price valid until", input: "date" },
      {
        key: "rating",
        label: "Average rating",
        input: "text",
        hint: "Only from real reviews shown on the page.",
      },
      { key: "reviews", label: "Number of reviews", input: "whole" },
    ],
    example: {
      name: "Mango pickle, 500 g",
      images: "https://example.com/mango-pickle.jpg",
      price: "249",
      currency: "INR",
      about: "Raw mango pickle in cold-pressed mustard oil.",
      brand: "Example Foods",
      sku: "PK-MNG-500",
      gtin: "",
      stock: "InStock",
      condition: "NewCondition",
      url: "https://example.com/mango-pickle",
    },
    build: (values) => ({
      "@type": "Product",
      name: values.name,
      image: oneOrMany(values.images),
      description: values.about,
      brand: { "@type": "Brand", name: values.brand },
      sku: values.sku,
      gtin: values.gtin,
      aggregateRating:
        values.rating && values.reviews
          ? {
              "@type": "AggregateRating",
              ratingValue: readPrice(values.rating),
              reviewCount: readPrice(values.reviews),
            }
          : undefined,
      offers:
        readPrice(values.price) === undefined
          ? undefined
          : {
              "@type": "Offer",
              price: readPrice(values.price),
              priceCurrency: values.currency || "INR",
              availability: `https://schema.org/${values.stock || "InStock"}`,
              itemCondition: `https://schema.org/${values.condition || "NewCondition"}`,
              url: values.url,
              priceValidUntil: values.until,
            },
    }),
    check: (values) => {
      const rating = readPrice(values.rating);
      return [
        ...(Boolean(values.rating?.trim()) !== Boolean(values.reviews?.trim())
          ? [
              {
                level: "missing" as const,
                text: "A rating needs both the average and the number of reviews.",
              },
            ]
          : []),
        ...(values.rating?.trim() && (rating === undefined || rating > 5)
          ? [
              {
                level: "missing" as const,
                text: "The average rating has to be a number up to 5.",
              },
            ]
          : []),
      ];
    },
  },
  {
    value: "article",
    label: "Article or blog post",
    about:
      "For news, guides and blog posts. It helps Google with the title, date, author and picture.",
    fields: [
      {
        key: "headline",
        label: "Headline",
        input: "text",
        need: "recommended",
      },
      {
        key: "type",
        label: "Kind of article",
        input: "select",
        options: [
          { value: "BlogPosting", label: "Blog post" },
          { value: "Article", label: "Article" },
          { value: "NewsArticle", label: "News" },
        ],
      },
      {
        key: "images",
        label: "Addresses of pictures",
        input: "urls",
        need: "recommended",
      },
      {
        key: "published",
        label: "Published",
        input: "moment",
        need: "recommended",
      },
      {
        key: "modified",
        label: "Last changed",
        input: "moment",
        need: "recommended",
      },
      ZONE,
      {
        key: "authors",
        label: "Authors",
        input: "lines",
        need: "recommended",
        hint: "One name per line, without titles.",
      },
      {
        key: "authorUrl",
        label: "Page about the author",
        input: "url",
        need: "recommended",
        hint: "Used when there is one author.",
      },
      { key: "publisher", label: "Publisher", input: "text" },
      { key: "url", label: "Address of the page", input: "url" },
    ],
    example: {
      headline: "Masala chai the way my grandmother makes it",
      type: "BlogPosting",
      images: "https://example.com/masala-chai.jpg",
      published: "2027-01-05T09:00",
      modified: "",
      zone: "+05:30",
      authors: "Asha Example",
      authorUrl: "https://example.com/about/asha",
      publisher: "Example Kitchen",
      url: "https://example.com/masala-chai",
    },
    build: (values) => {
      const authors = linesOf(values.authors).map((name, _, all) => ({
        "@type": "Person",
        name,
        url: all.length === 1 ? values.authorUrl : undefined,
      }));
      return {
        "@type": values.type || "BlogPosting",
        headline: values.headline,
        image: oneOrMany(values.images),
        datePublished: withZone(values.published, values.zone),
        dateModified: withZone(values.modified, values.zone),
        author: authors.length > 1 ? authors : authors[0],
        publisher: { "@type": "Organization", name: values.publisher },
        mainEntityOfPage: values.url,
      };
    },
    check: (values) =>
      inOrder(
        values.published,
        values.modified,
        "The last change is before the day it was published.",
      ),
  },
  {
    value: "event",
    label: "Event",
    about: "For a page about one event that people can visit in person.",
    fields: [
      {
        key: "name",
        label: "Name of the event",
        input: "text",
        need: "required",
      },
      { key: "start", label: "Starts", input: "moment", need: "required" },
      { key: "end", label: "Ends", input: "moment", need: "recommended" },
      ZONE,
      { key: "venue", label: "Venue", input: "text", need: "recommended" },
      ...ADDRESS,
      {
        key: "status",
        label: "Status",
        input: "select",
        options: [
          { value: "EventScheduled", label: "Takes place as planned" },
          { value: "EventRescheduled", label: "Moved to another date" },
          { value: "EventPostponed", label: "Postponed, no new date" },
          { value: "EventCancelled", label: "Cancelled" },
        ],
      },
      { key: "previous", label: "Earlier start, if moved", input: "moment" },
      {
        key: "about",
        label: "Description",
        input: "long",
        need: "recommended",
      },
      {
        key: "images",
        label: "Addresses of pictures",
        input: "urls",
        need: "recommended",
      },
      {
        key: "price",
        label: "Lowest ticket price",
        input: "price",
        need: "recommended",
        hint: "0 if it is free.",
      },
      {
        key: "currency",
        label: "Currency",
        input: "select",
        options: CURRENCIES,
      },
      {
        key: "tickets",
        label: "Address of the ticket page",
        input: "url",
        need: "recommended",
      },
      {
        key: "organiser",
        label: "Organiser",
        input: "text",
        need: "recommended",
      },
      { key: "performer", label: "Performer", input: "text" },
    ],
    example: {
      name: "Monsoon Raga Evening",
      start: "2027-07-10T18:30",
      end: "2027-07-10T21:00",
      zone: "+05:30",
      venue: "Example Hall",
      street: "8 Lake Road",
      city: "Bengaluru",
      region: "Karnataka",
      pin: "560001",
      country: "IN",
      status: "EventScheduled",
      about: "Two hours of monsoon ragas on sitar and tabla.",
      images: "https://example.com/raga.jpg",
      price: "500",
      currency: "INR",
      tickets: "https://example.com/raga/tickets",
      organiser: "Example Music Circle",
    },
    build: (values) => ({
      "@type": "Event",
      name: values.name,
      description: values.about,
      image: oneOrMany(values.images),
      startDate: withZone(values.start, values.zone),
      endDate: withZone(values.end, values.zone),
      eventStatus: `https://schema.org/${values.status || "EventScheduled"}`,
      previousStartDate:
        values.status === "EventRescheduled"
          ? withZone(values.previous, values.zone)
          : "",
      location: {
        "@type": "Place",
        name: values.venue,
        address: address(values),
      },
      offers:
        readPrice(values.price) === undefined
          ? undefined
          : {
              "@type": "Offer",
              price: readPrice(values.price),
              priceCurrency: values.currency || "INR",
              url: values.tickets,
              availability: "https://schema.org/InStock",
            },
      organizer: { "@type": "Organization", name: values.organiser },
      performer: { "@type": "PerformingGroup", name: values.performer },
    }),
    check: (values) =>
      inOrder(values.start, values.end, "The event ends before it starts."),
  },
  {
    value: "job",
    label: "Job posting",
    about:
      "For a page about one open job. It can appear in Google's job search.",
    fields: [
      {
        key: "title",
        label: "Job title",
        input: "text",
        need: "required",
        hint: "Only the title, without salary or place.",
      },
      { key: "company", label: "Company", input: "text", need: "required" },
      {
        key: "about",
        label: "Description",
        input: "long",
        need: "required",
        hint: "The whole description. Leave a blank line between paragraphs.",
      },
      { key: "posted", label: "Posted on", input: "date", need: "required" },
      { key: "until", label: "Open until", input: "date", need: "recommended" },
      {
        key: "place",
        label: "Where",
        input: "select",
        options: [
          { value: "site", label: "At a workplace" },
          { value: "remote", label: "Fully remote" },
        ],
      },
      ...ADDRESS.map((field) =>
        field.key === "street" || field.key === "city"
          ? { ...field, need: "recommended" as const }
          : field,
      ),
      {
        key: "type",
        label: "Employment",
        input: "select",
        options: [
          { value: "FULL_TIME", label: "Full time" },
          { value: "PART_TIME", label: "Part time" },
          { value: "CONTRACTOR", label: "Contract" },
          { value: "TEMPORARY", label: "Temporary" },
          { value: "INTERN", label: "Internship" },
        ],
      },
      { key: "from", label: "Pay from", input: "price", need: "recommended" },
      { key: "to", label: "Pay up to", input: "price" },
      {
        key: "currency",
        label: "Currency",
        input: "select",
        options: CURRENCIES,
      },
      {
        key: "unit",
        label: "Pay per",
        input: "select",
        options: [
          { value: "YEAR", label: "Year" },
          { value: "MONTH", label: "Month" },
          { value: "WEEK", label: "Week" },
          { value: "DAY", label: "Day" },
          { value: "HOUR", label: "Hour" },
        ],
      },
      { key: "url", label: "Company website", input: "url" },
      { key: "logo", label: "Address of the logo", input: "url" },
    ],
    example: {
      title: "Accountant",
      company: "Example Foods",
      about:
        "Keep the books of a growing pickle maker.\n\nYou know GST returns and Tally, and enjoy tidy numbers.",
      posted: "2027-01-05",
      until: "2027-02-28",
      place: "site",
      street: "4 College Road",
      city: "Nashik",
      region: "Maharashtra",
      pin: "422005",
      country: "IN",
      type: "FULL_TIME",
      from: "30000",
      to: "40000",
      currency: "INR",
      unit: "MONTH",
      url: "https://example.com",
    },
    build: (values) => {
      const isRemote = values.place === "remote";
      const from = readPrice(values.from);
      const to = readPrice(values.to);
      return {
        "@type": "JobPosting",
        title: values.title,
        description: paragraphs(values.about),
        datePosted: values.posted,
        validThrough: values.until && `${values.until}T23:59`,
        employmentType: values.type || "FULL_TIME",
        hiringOrganization: {
          "@type": "Organization",
          name: values.company,
          sameAs: values.url,
          logo: values.logo,
        },
        jobLocationType: isRemote ? "TELECOMMUTE" : "",
        applicantLocationRequirements: isRemote
          ? { "@type": "Country", name: values.country }
          : undefined,
        jobLocation: isRemote
          ? undefined
          : { "@type": "Place", address: address(values) },
        baseSalary:
          from === undefined && to === undefined
            ? undefined
            : {
                "@type": "MonetaryAmount",
                currency: values.currency || "INR",
                value: {
                  "@type": "QuantitativeValue",
                  ...(from !== undefined && to !== undefined && to !== from
                    ? { minValue: from, maxValue: to }
                    : { value: from ?? to }),
                  unitText: values.unit || "YEAR",
                },
              },
      };
    },
    check: (values) => {
      const from = readPrice(values.from);
      const to = readPrice(values.to);
      return [
        ...inOrder(
          values.posted,
          values.until,
          "The job closes before it was posted.",
        ),
        ...(from !== undefined && to !== undefined && to < from
          ? [
              {
                level: "missing" as const,
                text: "The pay range runs backwards.",
              },
            ]
          : []),
      ];
    },
  },
  {
    value: "breadcrumb",
    label: "Breadcrumbs",
    about:
      "For any page below the home page. It shows where the page sits in your site.",
    fields: [
      {
        key: "steps",
        label: "Steps, from the top",
        input: "trail",
        need: "required",
        hint: "One line each: name | address. The last line is this page and may stand without its address.",
      },
    ],
    example: {
      steps:
        "Recipes | https://example.com/recipes\nDrinks | https://example.com/recipes/drinks\nMasala chai | https://example.com/recipes/drinks/masala-chai",
    },
    build: (values) => ({
      "@type": "BreadcrumbList",
      itemListElement: linesOf(values.steps).map((line, index) => {
        const at = line.lastIndexOf("|");
        return {
          "@type": "ListItem",
          position: index + 1,
          name: (at < 0 ? line : line.slice(0, at)).trim(),
          item: at < 0 ? "" : line.slice(at + 1).trim(),
        };
      }),
    }),
    check: (values) =>
      linesOf(values.steps).length === 1
        ? [{ level: "missing", text: "Google needs at least two steps." }]
        : [],
  },
  {
    value: "recipe",
    label: "Recipe",
    about:
      "For a page with one recipe. It can show the picture, rating and time in the results.",
    fields: [
      {
        key: "name",
        label: "Name of the dish",
        input: "text",
        need: "required",
      },
      {
        key: "images",
        label: "Addresses of photos",
        input: "urls",
        need: "required",
      },
      {
        key: "about",
        label: "Description",
        input: "long",
        need: "recommended",
      },
      {
        key: "ingredients",
        label: "Ingredients",
        input: "lines",
        need: "recommended",
        hint: "One per line, with the amount.",
      },
      {
        key: "steps",
        label: "Steps",
        input: "lines",
        need: "recommended",
        hint: "One per line.",
      },
      {
        key: "prep",
        label: "Preparation in minutes",
        input: "whole",
        need: "recommended",
      },
      {
        key: "cook",
        label: "Cooking in minutes",
        input: "whole",
        need: "recommended",
      },
      { key: "serves", label: "Serves", input: "whole", need: "recommended" },
      { key: "calories", label: "Calories per serving", input: "whole" },
      {
        key: "course",
        label: "Course",
        input: "text",
        need: "recommended",
        hint: "Such as snack or main course.",
      },
      { key: "cuisine", label: "Cuisine", input: "text", need: "recommended" },
      { key: "author", label: "Author", input: "text", need: "recommended" },
      {
        key: "published",
        label: "Published on",
        input: "date",
        need: "recommended",
      },
    ],
    example: {
      name: "Masala chai",
      images: "https://example.com/masala-chai.jpg",
      about: "Fresh ginger, crushed cardamom and ten patient minutes.",
      ingredients:
        "2 cups water\n1 cup milk\n1 inch ginger, crushed\n3 cardamom pods\n3 tsp tea leaves",
      steps:
        "Boil the water with ginger and cardamom for three minutes.\nAdd the tea leaves and simmer for two minutes.\nPour in the milk, bring to the boil once and strain.",
      prep: "2",
      cook: "8",
      serves: "2",
      course: "Drink",
      cuisine: "Indian",
      author: "Asha Example",
      published: "2027-01-05",
    },
    build: (values) => ({
      "@type": "Recipe",
      name: values.name,
      image: oneOrMany(values.images),
      description: values.about,
      author: { "@type": "Person", name: values.author },
      datePublished: values.published,
      recipeCategory: values.course,
      recipeCuisine: values.cuisine,
      recipeYield: values.serves,
      prepTime: asDuration(values.prep),
      cookTime: asDuration(values.cook),
      totalTime:
        values.prep && values.cook
          ? asDuration(String(Number(values.prep) + Number(values.cook)))
          : "",
      nutrition: {
        "@type": "NutritionInformation",
        calories: values.calories ? `${values.calories} calories` : "",
      },
      recipeIngredient: linesOf(values.ingredients),
      recipeInstructions: linesOf(values.steps).map((text) => ({
        "@type": "HowToStep",
        text,
      })),
    }),
    check: (values) =>
      values.calories?.trim() && !values.serves?.trim()
        ? [{ level: "missing", text: "Calories need the number of servings." }]
        : [],
  },
  {
    value: "video",
    label: "Video",
    about: "For a page whose main content is a video.",
    fields: [
      {
        key: "name",
        label: "Title of the video",
        input: "text",
        need: "required",
      },
      {
        key: "thumbnails",
        label: "Addresses of the preview picture",
        input: "urls",
        need: "required",
      },
      { key: "uploaded", label: "Uploaded", input: "moment", need: "required" },
      ZONE,
      {
        key: "about",
        label: "Description",
        input: "long",
        need: "recommended",
      },
      {
        key: "file",
        label: "Address of the video file",
        input: "url",
        need: "recommended",
        hint: "The file itself, such as .mp4, not a page.",
      },
      {
        key: "player",
        label: "Address of the player",
        input: "url",
        need: "recommended",
        hint: "For YouTube: https://www.youtube.com/embed/ and the video's ID.",
      },
      {
        key: "minutes",
        label: "Length: minutes",
        input: "whole",
        need: "recommended",
      },
      { key: "seconds", label: "Length: seconds", input: "whole" },
    ],
    example: {
      name: "How to make masala chai",
      thumbnails: "https://example.com/chai-video.jpg",
      uploaded: "2027-01-05T09:00",
      zone: "+05:30",
      about: "Ten minutes in a small kitchen in Pune.",
      file: "https://example.com/chai.mp4",
      player: "",
      minutes: "9",
      seconds: "45",
    },
    build: (values) => {
      const total =
        Number(values.minutes || 0) * 60 + Number(values.seconds || 0);
      return {
        "@type": "VideoObject",
        name: values.name,
        description: values.about,
        thumbnailUrl: oneOrMany(values.thumbnails),
        uploadDate: withZone(values.uploaded, values.zone),
        duration:
          Number.isInteger(total) && total > 0
            ? `PT${Math.floor(total / 60)}M${total % 60}S`
            : "",
        contentUrl: values.file,
        embedUrl: values.player,
      };
    },
  },
];
