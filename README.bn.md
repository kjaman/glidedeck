# GlideDeck

[![npm](https://img.shields.io/npm/v/glidedeck)](https://www.npmjs.com/package/glidedeck) [![licence: MIT](https://img.shields.io/npm/l/glidedeck)](LICENSE)

একটা স্লাইড শো, যেখানে কার্ডগুলো নরমভাবে একটা আরেকটার ভেতর দিয়ে পার হয়। সামনের কার্ড মাঝের জোড়া বরাবর মিলিয়ে যায়, আর সেখান দিয়েই পরেরটা সামনে আসে।

- একদম র JavaScript, কোনো dependency নেই, gzip করলে ৭ kB
- ছয় রকম ইফেক্ট, আর চাইলে একটা ফাংশন লিখে নিজেরটা বানানো যায়
- React, Vue, Next.js ও Laravel-এর জন্য আলাদা র‍্যাপার, ইঞ্জিন একটাই
- [Wix-এর জন্য আলাদা ভার্সন](wix/README.bn.md), কোড জানা লাগে না
- CSS ফাইল, SCSS সোর্স আর CSS ভেরিয়েবল
- ড্র্যাগ, টাচ, কিবোর্ড, অটোপ্লে, স্ক্রিন রিডার, reduced motion ও RTL সাপোর্ট

[লাইভ ডেমো](https://kjaman.github.io/glidedeck/) দেখুন, অথবা `docs/index.html` ব্রাউজারে খুলুন।

## কোন ফোল্ডারে কী আছে

| ফোল্ডার | কী আছে |
| --- | --- |
| `src/` | মূল ইঞ্জিন, ইফেক্ট, আর React/Next/Vue র‍্যাপারের সোর্স |
| `scss/` | স্টাইলের সোর্স |
| `dist/` | ব্যবহারের জন্য তৈরি ফাইল। হাতে এডিট করবেন না, `npm run build` দিলে তৈরি হয় |
| `laravel/` | Laravel-এর service provider, config আর Blade কম্পোনেন্ট |
| `wix/` | Wix-এর আলাদা ভার্সন ও কোড ছাড়া স্লাইড বানানোর পেজ। [গাইড](wix/README.bn.md) |
| `docs/` | ডেমো সাইট ও সব গাইড |
| `examples/` | প্রতিটা ফ্রেমওয়ার্কের জন্য একটা করে ছোট প্রজেক্ট |

## ইনস্টল

```bash
npm install glidedeck
```

প্যাকেজটা [npm-এ](https://www.npmjs.com/package/glidedeck) আছে।

## সাধারণ HTML পেজে

```html
<link rel="stylesheet" href="glidedeck.min.css">

<section class="gd" data-glidedeck='{"effect": "pass", "autoplay": 2600}'>
  <div class="gd__track">
    <article class="gd__slide"><img src="one.jpg" alt="…"></article>
    <article class="gd__slide"><img src="two.jpg" alt="…"></article>
    <article class="gd__slide"><img src="three.jpg" alt="…"></article>
  </div>
</section>

<script src="glidedeck.min.js"></script>
```

ফাইল দুটো `dist/` ফোল্ডারে আছে।

## Wix সাইটে

[স্লাইড বিল্ডার](https://kjaman.github.io/glidedeck/wix/) খুলে ছবি আর লেখা বসান, তারপর তৈরি হওয়া কোডটা Wix-এ পেস্ট করুন। কোথায় বসাতে হবে, [Wix গাইডে](wix/README.bn.md) আছে।

## ইফেক্ট

| নাম | কেমন দেখায় |
| --- | --- |
| `pass` | কার্ড একটা আরেকটার ভেতর দিয়ে পার হয় (ডিফল্ট) |
| `shuffle` | উপরের কার্ড গাদার পেছনে চলে যায় |
| `fan` | হাতে ধরা তাসের মতো |
| `orbit` | সব কার্ড একটা ঘুরন্ত বৃত্তে |
| `strip` | সোজা সারি, পাশে একটু উঁকি |
| `wheel` | উপর-নিচে ড্রামের মতো ঘোরে |

## সব গাইড (ইংরেজিতে)

[HTML ও JavaScript](docs/javascript.md) · [CSS ও SCSS](docs/styling.md) · [React](docs/react.md) · [Next.js](docs/nextjs.md) · [Vue](docs/vue.md) · [Laravel](docs/laravel.md) · [সব অপশন](docs/options.md) · [নিজের ইফেক্ট](docs/effects.md)

## পাবলিশ করার আগে

1. `npm run build` আর `npm test` চালান, তারপর `npm publish`।
2. Laravel-এর জন্য একই GitHub রিপো [packagist.org](https://packagist.org)-এ জমা দিন। `composer.json` রিপোর মূল ফোল্ডারেই আছে, তাই আলাদা রিপো লাগবে না।
3. ডেমো সাইট চালু করতে GitHub Pages-এ `docs/` ফোল্ডার বেছে দিন।
