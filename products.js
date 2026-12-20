/* ------------------------------------------------------------------
   بيانات المنتجات — الملف الوحيد اللي بيتعدّل لما نضيف منتجات.
   ------------------------------------------------------------------
   أقسام المتجر (تظهر كأزرار فوق):
     perfume    = عطور · PERFUME
     sheglam    = شيجلام · SHEGLAM
     revolution = ريفولوشن · Revolution

   كل منتج: { cat, name, price, img }
     cat   : perfume | sheglam | revolution
     name  : اسم المنتج كما هو مكتوب في المتجر
     price : السعر بالجنيه، مثال "450 ج"  (سيبها "" لو مش عايز تعرض سعر)
     img   : مسار الصورة داخل الريبو، مثال "img/perfume-1.jpg"

   مثال:
     { cat: "perfume", name: "عطر ...", price: "450 ج", img: "img/perfume-1.jpg" }
   ------------------------------------------------------------------ */

window.BP_PRODUCTS = [];

window.BP_CATS = [
  { id: "all",        label: "الكل" },
  { id: "perfume",    label: "عطور · PERFUME" },
  { id: "sheglam",    label: "شيجلام · SHEGLAM" },
  { id: "revolution", label: "ريفولوشن · Revolution" }
];
