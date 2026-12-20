# Black Pink Beauty — موقع الكتالوج

صفحة واحدة (موبايل أولًا، عربي RTL) لمتجر **Black Pink Beauty** — جراند مول، المعادي.
الطلب بيتم على واتساب `01148045666`، مفيش سلة ولا دفع أونلاين.

- `index.html` — الصفحة كلها (هيرو، أقسام، المتجر، زر واتساب ثابت).
- `products.js` — **الملف الوحيد اللي بيتعدّل** لما نضيف منتجات.

## إضافة منتجات

افتح `products.js` وحط المنتجات في `window.BP_PRODUCTS`:

```js
window.BP_PRODUCTS = [
  { cat: "perfume",    name: "اسم المنتج", price: "450 ج", img: "img/perfume-1.jpg" },
  { cat: "sheglam",    name: "اسم المنتج", price: "300 ج", img: "img/sheglam-1.jpg" },
  { cat: "revolution", name: "اسم المنتج", price: "350 ج", img: "img/revolution-1.jpg" }
];
```

`cat` بيكون: `perfume` أو `sheglam` أو `revolution`.
لما الليستة تكون فاضية، الصفحة بتعرض سطر "المنتجات قريبًا" بدل الشبكة.

## اللوجو

الموقع بيرسم مونوجرام BP بسيط بالكود. لو فيه PNG شفاف للوجو، حطه في `img/logo.png`
وهو هيظهر تلقائيًا مكان المونوجرام في الهيدر وفي الهيرو، من غير أي تغيير في التصميم.

## الهوست

GitHub Pages من فرع `main` (root).
