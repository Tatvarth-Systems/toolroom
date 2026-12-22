/** A small order export with the things real exports have: quoted commas, rupee amounts, blanks and a PIN code with a leading digit pattern. */
export const ORDERS_CSV = `order_id,date,customer,city,pin,items,amount,paid
1001,2026-11-02,"Sharma, Priya",Pune,411001,3,2450.00,true
1002,2026-11-02,Arjun Mehta,Bengaluru,560034,1,899.00,true
1003,2026-11-03,"Fernandes, Lisa",Panaji,403001,2,1575.50,false
1004,2026-11-04,Ravi Kumar,Chennai,600017,5,6120.00,true
1005,2026-11-05,Neha Gupta,Delhi,110024,,0,false`;

/** Nested JSON as an API might return it, for the JSON-to-table direction. */
export const ORDERS_JSON = `[
  {
    "id": 1001,
    "customer": { "name": "Priya Sharma", "city": "Pune" },
    "items": ["notebook", "pen"],
    "total": 2450,
    "paid": true
  },
  {
    "id": 1002,
    "customer": { "name": "Arjun Mehta", "city": "Bengaluru" },
    "items": ["backpack"],
    "total": 899,
    "paid": true,
    "coupon": "DIWALI10"
  },
  {
    "id": 1003,
    "customer": { "name": "Lisa Fernandes", "city": "Panaji" },
    "items": [],
    "total": 1575.5,
    "paid": false
  }
]`;

/** A paged API response with nesting, nulls, booleans and an array of records, for the JSON tools. */
export const API_RESPONSE_JSON = `{
  "status": "ok",
  "page": { "number": 1, "size": 3, "total": 42, "next": "/v1/orders?page=2" },
  "data": [
    {
      "id": "ord_1001",
      "placed_at": "2026-11-02T10:15:00+05:30",
      "customer": {
        "name": "Priya Sharma",
        "email": "priya@example.com",
        "address": { "city": "Pune", "state": "Maharashtra", "pin": "411001" }
      },
      "items": [
        { "sku": "NB-A5", "name": "Notebook", "qty": 2, "price": 225 },
        { "sku": "PN-BL", "name": "Gel pen", "qty": 10, "price": 200 }
      ],
      "total": 2450,
      "paid": true,
      "coupon": null
    },
    {
      "id": "ord_1002",
      "placed_at": "2026-11-02T18:40:00+05:30",
      "customer": {
        "name": "Arjun Mehta",
        "email": "arjun@example.com",
        "address": { "city": "Bengaluru", "state": "Karnataka", "pin": "560001" }
      },
      "items": [{ "sku": "BP-01", "name": "Backpack", "qty": 1, "price": 899 }],
      "total": 899,
      "paid": true,
      "coupon": "DIWALI10"
    },
    {
      "id": "ord_1003",
      "placed_at": "2026-11-03T09:05:00+05:30",
      "customer": {
        "name": "Lisa Fernandes",
        "email": "lisa@example.com",
        "address": { "city": "Panaji", "state": "Goa", "pin": "403001" }
      },
      "items": [],
      "total": 0,
      "paid": false,
      "coupon": null
    }
  ]
}`;

/** Builds a month of sales rows from a fixed seed, with a blank city, an "n/a" amount and one very large order, for the analysis tools. */
const buildSalesCsv = (): string => {
  const cities = [
    "Pune",
    "Mumbai",
    "Bengaluru",
    "Delhi",
    "Chennai",
    "Hyderabad",
  ];
  const products = [
    ["Stationery", "Notebook", 120],
    ["Stationery", "Gel pen pack", 90],
    ["Bags", "Backpack", 899],
    ["Bags", "Laptop sleeve", 650],
    ["Electronics", "Earphones", 1499],
    ["Electronics", "Power bank", 1299],
  ] as const;
  const channels = ["Website", "Store", "Marketplace"];
  let seed = 20261101;
  /** Small deterministic generator so the sample is the same on every visit. */
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const rows = ["date,order_id,city,category,product,qty,amount,channel,paid"];
  for (let index = 0; index < 60; index += 1) {
    const day = 1 + Math.floor(index / 2);
    const [category, product, price] =
      products[Math.floor(next() * products.length)];
    const qty = 1 + Math.floor(next() * 4);
    const city = index === 17 ? "" : cities[Math.floor(next() * cities.length)];
    const amount =
      index === 41 ? "n/a" : index === 29 ? "48500" : String(qty * price);
    rows.push(
      [
        `2026-11-${String(day).padStart(2, "0")}`,
        `ORD-${1001 + index}`,
        city,
        category,
        product,
        String(qty),
        amount,
        channels[Math.floor(next() * channels.length)],
        next() < 0.85 ? "yes" : "no",
      ].join(","),
    );
  }
  return rows.join("\n");
};

export const SALES_CSV = buildSalesCsv();
