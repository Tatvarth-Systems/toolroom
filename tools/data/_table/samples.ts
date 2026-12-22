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
