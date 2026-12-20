/* ------------------------------------------------------------------
   Product data — the only file to edit when products are added.
   ------------------------------------------------------------------
   Categories (rendered as the chips above the grid):
     perfume    = Perfume
     sheglam    = Sheglam
     revolution = Revolution

   Each product: { cat, name, price, img }
     cat   : perfume | sheglam | revolution
     name  : the product name exactly as the store writes it
     price : price in EGP, e.g. "450 EGP"  ("" hides the price line)
     img   : image path inside the repo, e.g. "img/perfume-1.jpg"

   Example:
     { cat: "perfume", name: "Product name", price: "450 EGP", img: "img/perfume-1.jpg" }
   ------------------------------------------------------------------ */

window.BP_PRODUCTS = [];

window.BP_CATS = [
  { id: "all",        label: "All" },
  { id: "perfume",    label: "Perfume" },
  { id: "sheglam",    label: "Sheglam" },
  { id: "revolution", label: "Revolution" }
];
