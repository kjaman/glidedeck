# Wix-এর জন্য GlideDeck

Wix ভার্সনটা পুরো আলাদা। এই `wix/` ফোল্ডারেই এর সব কিছু, নিজের ভার্সন নম্বরসহ। npm বা Laravel প্যাকেজের সাথে মেশানো নেই।

## সবচেয়ে সহজ উপায়

1. [স্লাইড বিল্ডার](https://kjaman.github.io/glidedeck/wix/) খুলুন (এই ফোল্ডারের `builder.html`-ও একই পেজ)।
2. স্লাইডের ছবি, লেখা আর লিংক বসান। ডানে সাথে সাথে দেখা যাবে।
3. নিচের কোড **Copy** করে Wix-এ বসান।

নিজের ছবির জন্য Wix-এর Media Manager-এ ছবি বেছে তার URL কপি করে আনুন।

## Wix-এ বসানোর দুই পথ

### ১. Embed HTML (Wix কোনো Premium শর্ত লেখেনি)

1. Wix Editor: **Add Elements → Embed Code → Popular Embeds → Embed HTML**। Wix Studio: **Add Elements → Embed & Social → Embed Code**।
2. **Enter Code** চেপে কোডটা বসান, তারপর **Apply**।
3. বক্সটা টেনে মাপ ঠিক করুন। কম্পিউটারে উচ্চতা ৬২০, মোবাইলে ৪৬০ পিক্সেলের মতো ভালো। কার্ড নিজে থেকেই বক্সের মাপে ছোট হয়।

### ২. Custom Element (Premium প্ল্যান, নিজের ডোমেইন, Wix-এর বিজ্ঞাপন ছাড়া)

1. Wix Editor: **Add Elements → Embed Code → Custom Element**। Wix Studio: **Add Elements → Embed & Social → Custom Element**।
2. **Choose Source → Server URL**-এ বসান:
   ```
   https://cdn.jsdelivr.net/gh/kjaman/glidedeck@wix-1.0.0/wix/glidedeck-wix.js
   ```
3. Tag name: `glide-deck`
4. **Set Attributes → New Attribute**: নাম `config`, মান বিল্ডার থেকে কপি করা লেখা।

এটা সরাসরি পেজের ভেতরে বসে, তাই উচ্চতা নিজে থেকেই ঠিক হয়।

## পরে বদলাতে চাইলে

বিল্ডারের **Change an earlier slider** ঘরে আগের কোডটা বসিয়ে **Open it** চাপুন, বদলে নতুন কোড কপি করুন।

সব সেটিং আর Velo কোড [ইংরেজি গাইডে](README.md) আছে।

## এখনো যা বাকি

ব্রাউজারে আর Wix-এর মতো iframe-এর ভেতরে পরীক্ষা হয়েছে, কিন্তু আসল Wix সাইটে এখনো হয়নি।
