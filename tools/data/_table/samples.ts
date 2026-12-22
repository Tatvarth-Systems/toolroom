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
