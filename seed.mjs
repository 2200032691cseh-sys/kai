import fs from "node:fs";
fs.mkdirSync("content", { recursive: true });
fs.mkdirSync("eval", { recursive: true });
let seed = 371;
const rand = (n) =>
  Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n);
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const save = (name, data) =>
  fs.writeFileSync(name + ".json", JSON.stringify(data, null, 1) + "\n");
const split = (s) => s.split("|");
const categories = split("Lip|Cleanse|Serum|Moisturise|Sun care|Body");
const skins = split("Dry|Normal|Combination|Oily|Mature|Sensitive");
const names = split(
  "Petal Veil|Fig Silk|Bare Apricot|Cocoa Drift|Rose Clay|Pearl Tea|Soft Plum|Dune Melt|Cloud Rinse|Milk River|Quiet Foam|Tea Shore|Rice Rain|Pale Stone|Amber Wash|Linen Dew|Dew Reserve|Copper Dawn|Water Thread|Pear Nectar|Silver Mist|Moss Light|Glass Tide|Even Ember|Still Water|Oat Cushion|Velvet Sand|Marsh Cloud|Cotton Moon|Butter Shell|Mist Bank|Paper Silk|Day Canopy|Beach Linen|Noon Shade|Open Sky|Ray Milk|Solar Clay|Light Sail|Morning Arc|Salt Garden|Satin Wood|Golden Reed|Dusk Orchard|Soft Bark|Sea Cotton|Honey Vale|Warm Moss",
);
const textures = split(
  "a satin veil|a silky glide|a barely there layer|a soft matte touch|a plush finish|a smooth cushion|a dewy sheen|a melting texture",
);
const bases = split(
  "Ricinus Communis Seed Oil, Candelilla Wax, Shea Butter|Aqua, Coco Glucoside, Glycerin, Xanthan Gum|Aqua, Propanediol, Sodium Hyaluronate|Aqua, Glycerin, Squalane, Glyceryl Stearate, Cetearyl Alcohol|Aqua, Zinc Oxide, Caprylic/Capric Triglyceride, Polyglyceryl-3 Polyricinoleate|Aqua, Sunflower Seed Oil, Cetyl Alcohol, Glyceryl Stearate",
);
const use = split(
  "Smooth a thin layer over clean lips.|Massage onto wet skin and rinse thoroughly.|Pat two drops onto clean skin before moisturiser.|Press a small amount over face and neck after serum.|Spread evenly as your final daytime layer. No SPF rating is provided. Do not rely on this for sun protection.|Massage over dry areas of the body after a shower.",
);
const format = split("Lip Balm|Cleanser|Serum|Cream|Day Fluid|Body Milk");
const needs = split(
  "Softness|Cleansing|Hydration|Comfort|Light layers|Smoothness",
);
let glossary = [];
for (const row of split(
  "Draws water into the formula or outer skin:Glycerin,Propanediol,Sodium Hyaluronate,Betaine,Sodium PCA,Panthenol,Sorbitol,Trehalose,Urea,Xylitol|Adds slip to a cream or oil:Squalane,Sunflower Seed Oil,Jojoba Seed Oil,Meadowfoam Seed Oil,Argan Oil,Apricot Kernel Oil,Ricinus Communis Seed Oil,Caprylic/Capric Triglyceride,Dimethicone,Coco Caprylate|Adds structure and body to rich textures:Shea Butter,Cocoa Butter,Candelilla Wax,Cetyl Alcohol,Cetearyl Alcohol,Beeswax,Carnauba Wax,Rice Bran Wax,Mango Butter,Stearyl Alcohol|Helps oil and water stay mixed:Glyceryl Stearate,Polyglyceryl-3 Polyricinoleate,Lecithin,Polysorbate 20,Cetearyl Glucoside,Sorbitan Stearate,PEG-100 Stearate,Potassium Cetyl Phosphate,Sucrose Stearate,Sorbitan Olivate|Helps lift oils during rinsing:Coco Glucoside,Decyl Glucoside,Lauryl Glucoside,Sodium Cocoyl Isethionate,Cocamidopropyl Betaine,Sodium Lauroyl Sarcosinate,Disodium Cocoamphodiacetate,Sodium Methyl Cocoyl Taurate,Sodium Cocoyl Glutamate,Caprylyl Glucoside|Changes viscosity and suspension:Xanthan Gum,Carbomer,Guar Gum,Cellulose Gum,Hydroxyethylcellulose,Sclerotium Gum,Gellan Gum,Acacia Gum,Agar,Carrageenan|Supports preservation or formula stability:Phenoxyethanol,Ethylhexylglycerin,Sodium Benzoate,Potassium Sorbate,Tocopherol,Disodium EDTA,Citric Acid,Sodium Citrate,Benzyl Alcohol,Caprylyl Glycol|Contributes a powdery feel or opacity:Zinc Oxide,Titanium Dioxide,Silica,Mica,Kaolin,Rice Starch,Corn Starch,Tapioca Starch,Boron Nitride,Calcium Carbonate",
)) {
  let [role, items] = row.split(":");
  for (let name of items.split(",")) glossary.push({ name, role });
}
const products = names.map((name, id) => {
  let c = id >> 3,
    k = id % 8,
    unit = c ? "ml" : "g",
    size = [8, 100, 30, 50, 40, 150][c],
    price = [340, 620, 980, 850, 740, 710][c] + k * 30;
  let accent =
    glossary[
      (c === 0 ? 10 : c === 1 ? 40 : c === 2 ? 0 : c === 4 ? 72 : 12) + k
    ].name;
  return {
    id,
    name: name + " " + format[c],
    category: categories[c],
    skin: skins[(k + c) % 6],
    need: needs[c],
    description:
      "A " +
      format[c].toLowerCase() +
      " with " +
      accent +
      " and " +
      textures[k] +
      ". " +
      [
        "Keep it close for a quick touch-up.",
        "Made for a short rinse at the sink.",
        "A light step between washing and cream.",
        "The last layer in an evening routine.",
        "Designed to sit under makeup.",
        "For arms, legs and everything in between.",
      ][c],
    ingredients: [
      ...new Set([
        ...bases[c].split(", "),
        accent,
        ...(c ? ["Phenoxyethanol", "Ethylhexylglycerin"] : ["Tocopherol"]),
      ]),
    ].join(", "),
    use: use[c],
    caution:
      "External use only. Avoid eyes. Stop if irritation occurs. " +
      [
        "Keep away from heat.",
        "Rinse off fully.",
        "Keep the dropper clean.",
        "Use clean hands.",
        "No tested UV protection.",
        "Avoid broken skin.",
      ][c],
    variants: list(id % 12 === 0 ? 3 : 2, (j) => ({
      size: size * (j + 1) + " " + unit,
      price: price + Math.round(price * j * 0.72),
      stock: !(id % 13 === 7 && j === 0),
    })),
    related: [c * 8 + ((k + 1) % 8), ((c + 1) % 6) * 8 + k],
  };
});
const policies = Object.fromEntries(
  Object.entries({
    Shipping:
      "We ship within India only.|Standard shipping costs ₹60 below ₹999 and is free from ₹999.|Allow 1–2 business days for dispatch.|Standard delivery takes 3–7 business days after dispatch.|Express shipping is unavailable.|Track a parcel with its order number and matching sample email.",
    Returns:
      "Request a return within 14 days of delivery through Contact.|Only sealed, unused products qualify for regular returns.|Report damage within 48 hours of delivery.|Keep the original box for collection.|Return pickup is free.|Exchanges are unavailable.",
    Refunds:
      "Approved refunds go to the original payment method.|Allow 5–7 business days after approval for a refund.|Shipping fees are non-refundable.|Inspection happens before approval.",
    Cancellation:
      "Cancel before dispatch through Contact.|After dispatch, follow the returns policy.|Order edits are unavailable. Cancel and start again before dispatch.",
    Privacy:
      "Do not type personal or health details. Use only sample order emails.|In AI mode messages go to Google’s Gemini API. Free-tier content may be used to improve Google products.|Cart and saved items stay in this browser. Clear site data to remove them.|Support stores messages, replies, feedback and timing for quality checks. An administrator can erase all logs.",
    Terms:
      "All prices are in Indian rupees and include taxes.|Checkout ends at payment review. No payment is taken and no order is placed.|Checkout never collects payment or address details.|Product descriptions are for cosmetic use only.",
    Contact:
      "Use the chat bubble and request a human for a handoff.|Handoff requests are recorded. No real person will reply.|For a missing item, open chat with your sample order number and sample email.",
  }).map(([k, v]) => [k, split(v)]),
);
const questions = split(
  "Where do you ship?|How much does shipping cost?|When will you dispatch?|How long does delivery take?|Do you offer express shipping?|How do I track an order?|What is the return window?|Can I return an opened item?|What if my parcel arrives damaged?|Do I need the box?|What does return pickup cost?|Can I exchange my purchase?|Where does my refund go?|How long do refunds take?|Are shipping fees refunded?|When are returns inspected?|How do I cancel?|Can I cancel after dispatch?|Can I edit an order?|What information should I avoid sharing?|Does Google process chat messages?|Where is my cart stored?|What does support store?|Are taxes included?|Will checkout place an order?|Do I need a card?|Are these medical products?|How can I contact support?|Will anyone reply to a handoff?|What if an item is missing?",
);
const faq = Object.entries(policies).flatMap(([key, v]) =>
  v.map((a) => ({
    q: questions.shift(),
    a,
    url: "/help/" + key.toLowerCase(),
  })),
);
for (let p of products)
  for (let [q, a] of [
    ["How do I use ", p.use],
    ["What sizes are listed for ", p.variants.map((v) => v.size).join(" and ")],
    ["What is in ", p.ingredients],
  ].slice(0, p.id % 2 ? 2 : 3))
    faq.push({
      q: q + p.name + "?",
      a: p.name + " — " + a,
      url: "/product/" + p.id,
    });
const bundles = list(12, (i) => ({
  name: split(
    "Sink Side|Last Light|Morning Walk|Travel Pair|Sunday Bath|Dew Layers|Bedside Table|First Rinse|Silk Finish|Warm Weather|Weekender|After Swim",
  )[i],
  ids: [i * 4, (i * 4 + 9) % 48],
}));
const collections = split(
  "The satin edit|Silk layers|Barely there|Matte rituals|Plush textures|Cushion care|Dewy finishes|Melting textures",
).map((name, i) => ({ name, ids: list(6, (j) => j * 8 + i) }));
const routines = skins.map((skin, i) => ({
  skin,
  ids: [8 + ((i + 5) % 6), 16 + ((i + 4) % 6), 24 + ((i + 3) % 6)],
}));
const tips = split(
  "Start at the sink with clean hands. Dampen the face before reaching for a rinse-off formula.|Leave space between layers. If a cream rolls into little beads, try using less of the layer underneath.|Set aside a clean spoon for jars. Wash it after each scoop and dry it before putting it away.|Pack by frequency of use. Keep daily essentials in a smaller pouch and leave occasional extras at home.|Keep bottles away from sunny windows. A shaded shelf also makes it easier to read the labels.|Look at finishes together. A dewy last layer can change how a matte base looks.|Plan your evening routine backwards from the cream. Put the products in order on a tray.|Compare the amount you actually finish with the size on the label before buying a larger bottle.",
);
const notes = split(
  "Rinse your hairline last. It is easy to miss a little foam near the temples when leaning over the basin.|A damp flannel can catch drips at your wrists. Give it a good rinse and hang it open between washes.|Turn off the tap while massaging cleanser. A few drops in your palms are enough to start working up a lather.|Make room for a dry towel before washing. Pat gently with the flat of the cloth instead of rubbing with a corner.|To judge how much cleanser you need, start with one pump. Add water before deciding whether to add more.|Separate your rinse-off products from leave-on bottles. A shallow tray on either side of the tap gives each a home.|Give watery layers a moment to settle before reaching for oils. Try pressing with your palms instead of sweeping sideways.|If two textures clash, try one in the morning and the other at night. Keep the rest of your routine familiar.|A dropper gives you control over quantity. Dispense into your palm and keep the tip away from your face.|Build from the centre of the face outwards. Check the edges around the nose where thicker products collect.|Wash the tray underneath your bottles when you clean the sink. Let it dry fully before returning the bottles.|Wipe the neck of a pump with a clean tissue. Dried product can make the next pump come out sideways.|Label your travel pots with the product and date. Avoid topping up a pot that still contains an older batch.|Keep the inside of the cap clean. Set it on its outer surface while you dispense a product.|Use a separate cloth for drying tools. A tightly folded damp towel takes longer to dry than one hung flat.|Check every cap before packing. A reusable pouch keeps spills away from the rest of your luggage.|Pack a familiar routine in the order you use it. Put the first evening’s essentials near the top of the bag.|A small jar may suit occasional use. Compare the footprint of its lid with the opening of your travel bag.|Keep the original ingredient list handy on trips. Photograph the back of the bottle before leaving home.|Wrap a glass bottle in a soft cloth. Place it in the middle of your luggage away from hard edges.|Keep labels facing out. Put the shortest jars at the front so you can see which one is running low.|Move an open bottle to the front when buying a replacement. Finish one before opening the next.|A shallow washable tray catches rings from damp jars. Leave space between bottles so air can circulate.|Keep a separate place for occasional extras. Daily products are easier to find when the counter is quiet.|Try sorting by the time of day you reach for a formula. Mark the lid with a small dot for evening use.|Check a finish in indirect daylight. Bathroom downlights can make even a soft sheen look glossy.|Try a smaller amount on the forehead if you prefer less shine there. Different areas can wear the same cream differently.|Compare two textures on separate days using the same base. Notice the feel once each has settled.|The order of makeup and cream changes the finish. Let your cream settle before picking up a brush.|A velvety finish and a light texture are different things. Read both the description and the format before choosing.|Move a lip balm next to your bedside book. A familiar cue makes the final step easier to remember.|For a shorter evening, keep the rinse and cream and leave optional layers for a less hurried night.|If a jar feels awkward with damp hands, open it before dispensing your earlier layers. Close it after use.|Make a note of the textures you look forward to using. Use that list when it is time to replace an empty jar.|Keep the final bottle within reach of the shower. Dry your hands before handling a slippery container.|Divide the price by the labelled volume to compare sizes of the same formula. Keep grams and millilitres separate.|Mark the date you open a bottle. When it runs out you will know roughly how long that size lasts in your routine.|For a shared bathroom, give each person a pump bottle or their own jar. Leave room to see the labels.|Think about how often you travel before choosing the largest format. A compact bottle may earn its place more easily.|Look at the pump as well as the volume. Count how many pumps you actually use during a typical week.",
);
const guides = list(40, (i) => {
  let p = products[i + 8],
    b = products[8 + ((i + 1) % 40)];
  return {
    title:
      split(
        "At the basin|Layer by layer|Clean tools|Packing light|Shelf notes|Playing with finish|Evening edits|Choosing a size",
      )[Math.floor(i / 5)] +
      " · " +
      p.name,
    body:
      tips[Math.floor(i / 5)] +
      " " +
      notes[i] +
      " " +
      p.description +
      " " +
      p.use +
      " The smaller size holds " +
      p.variants[0].size +
      ". Compare with " +
      b.name +
      " for " +
      b.need.toLowerCase() +
      ".",
    ids: [p.id, b.id],
  };
});
save("content/shop", {
  products,
  categories,
  skins,
  needs,
  bundles,
  collections,
});
save("content/help", { faq, policies });
save("content/journal", { guides, routines, glossary });
const customers = list(300, (i) => "guest" + (i + 1) + "@example.com");
const orders = list(800, (i) => {
  let status = split(
    "Delivered|Delayed|Cancelled|Refunded|Dispatched|Processing|Out for delivery",
  )[i % 7];
  let items = list(1 + rand(3), (j) => {
    let id = (i + j * 7) % 48,
      v = products[id].variants[0],
      quantity = 1 + rand(2);
    return { id, size: v.size, price: v.price, quantity };
  });
  let subtotal = items.reduce((s, v) => s + v.price * v.quantity, 0),
    shipping = subtotal >= 999 ? 0 : 60,
    total = subtotal + shipping;
  return {
    number: "K" + (10001 + i),
    email: customers[i % 300],
    date: new Date(Date.UTC(2026, i % 12, 1 + rand(18)))
      .toISOString()
      .slice(0, 10),
    items,
    shipping,
    total,
    refund: status === "Refunded" ? subtotal : 0,
    status,
    steps: [
      "Placed",
      ...(["Cancelled", "Processing"].includes(status) ? [] : ["Packed"]),
      ...(["Delivered", "Refunded", "Delayed", "Out for delivery"].includes(
        status,
      )
        ? ["Dispatched"]
        : []),
      ...(status === "Refunded" ? ["Delivered", "Returned"] : []),
      status,
    ],
  };
});
save("content/orders", { customers, orders });
save(
  "content/sample",
  list(200, (i) => ({
    id: "sample" + i,
    tag: "sample",
    q:
      i % 6 === 0
        ? "Is there a store in district " + (i + 1) + "?"
        : i % 7 === 0
          ? "Please check my parcel K" + (10001 + i) + " with a human"
          : faq[i % 150].q,
    a:
      i % 6 === 0
        ? "I don’t know."
        : i % 7 === 0
          ? "No real person will reply."
          : faq[i % 150].a,
    unknown: i % 6 === 0,
    summary:
      i % 7 === 0 ? "Parcel enquiry\nTracking requested\nNeeds review" : "",
    feedback: (i % 3) - 1,
    ms: 50 + rand(900),
  })),
);
console.log(products.length, faq.length, glossary.length, orders.length);
