/* ------------------------------------------------------------------
   BLACK PINK BEAUTY — the only data file the site reads.

   Add a product here and it appears in the collection gallery, gets its
   own detail page (product.html?p=<slug>), becomes eligible for the
   "Find your signature scent" quiz and can be ordered on WhatsApp.

   Product fields
     slug        : url id, lowercase with dashes, unique   e.g. "velvet-rose"
     cat         : "perfume" | "sheglam" | "revolution"
     name        : the name exactly as the shop writes it
     price       : price as the shop writes it              e.g. "1,250 EGP"  ("" hides it)
     img         : photo path inside the repo               e.g. "img/velvet-rose.jpg"
     details     : one or two sentences of real product detail ("" hides the block)
     notes       : array of note names, only if the shop confirms them   e.g. ["Rose", "Amber"]
     family      : scent family, only if confirmed          e.g. "Floral Amber"  ("" hides it)
     personality : which quiz answers this scent matches    e.g. ["romantic", "elegant"]
                   valid ids: romantic | elegant | mysterious | confident

   Nothing is invented for you: every empty field simply does not render,
   and the quiz only ever recommends products that are listed here.
   ------------------------------------------------------------------ */

window.BP_PRODUCTS = [];

window.BP_CATS = [
  { id: "all",        label: "All" },
  { id: "perfume",    label: "Perfume" },
  { id: "sheglam",    label: "Sheglam" },
  { id: "revolution", label: "Revolution" }
];

/* The four personalities the scent quiz offers. */
window.BP_PERSONALITIES = [
  { id: "romantic",   label: "Romantic",   line: "Soft, warm, unforgettable." },
  { id: "elegant",    label: "Elegant",    line: "Refined and quietly confident." },
  { id: "mysterious", label: "Mysterious", line: "Deep, shadowed, magnetic." },
  { id: "confident",  label: "Confident",  line: "Bold and unmistakably present." }
];

/* Contact — kept exactly as the shop has it. */
window.BP_CONTACT = {
  whatsapp: "201148045666",
  whatsappDisplay: "01148045666",
  instagram: "https://www.instagram.com/blackpinkstore2/",
  instagramHandle: "@blackpinkstore2"
};
