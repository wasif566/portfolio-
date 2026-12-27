# Social Expert

Kya kahan se badlein:

| Kaam | File |
|---|---|
| Service ke rates (per 1000, har currency mein) | `services.json` |
| Currency badalne ka rate (1 USD ke muqable) | `currencies.json` |
| Quantity ke discounts | `discounts.json` |
| Kaunsi country kis rule mein hai, Asia ka 30%, minimum order | `countries.json` |
| Payment ka naam, number, email, QR | `payments.json` |

`countries.json` mein country ka 2 harf ka code ek hi rule mein likhein.
Jo country kisi rule mein nahi, us par `WORLD` rule lagta hai (USD, poora rate).
Misaal: Saudi Arabia ko 30% kam dena ho to `"SA"` ko `ASIA` ki list mein likh dein.

Website `index.html` ko double click karne se nahi chalti. Isay hosting par ya local server se kholein.

Customer ko pehle apni country ki set price dikhti hai. Woh header se currency badle to usi price ka conversion hota hai.
Checkout par payment hamesha apni country ki asal currency aur asal price mein hoti hai.
`currencies.json` ke rates khud update nahi hote, inhein waqtan fa waqtan badalte rahein.
