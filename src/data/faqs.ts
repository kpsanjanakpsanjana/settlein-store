export interface FAQItem {
  question: string;
  answer: string;
  category: 'delivery' | 'kits' | 'payment' | 'general';
}

export const FAQS: FAQItem[] = [
  {
    category: 'delivery',
    question: 'Can SettleIn deliver directly to my building reception or doorstep?',
    answer: 'Yes! When placing your order, specify your building name and flat or room number. Our delivery partners deliver right to your doorstep or reception gate, and we notify you by SMS when the package arrives.',
  },
  {
    category: 'delivery',
    question: 'Can I order before I travel and schedule delivery on my move-in day?',
    answer: 'Absolutely. Many customers order 2-3 days before boarding their flight or train so their essentials package is waiting for them when they arrive at their new room.',
  },
  {
    category: 'kits',
    question: 'What is the difference between buying a Starter Kit vs individual items?',
    answer: 'Starter Kits bundle the most commonly required items together at an automatic 14% to 20% discount compared to purchasing each item separately. Plus, all kit items arrive together in one convenient package.',
  },
  {
    category: 'kits',
    question: 'Can I remove items from a Starter Kit that I already own?',
    answer: 'Yes! On our Starter Kits page, you can customize any kit by toggling items or adjusting quantities, and we recalculate the bundle total transparently.',
  },
  {
    category: 'payment',
    question: 'What payment methods do you support?',
    answer: 'We support all major Indian payment methods via Razorpay (UPI with GPay/PhonePe/Paytm, Credit/Debit cards, Net Banking) as well as Cash on Delivery (COD) for your convenience.',
  },
  {
    category: 'general',
    question: 'Why does SettleIn not sell medicines in the First-Aid Kit?',
    answer: 'In compliance with Indian Drugs and Cosmetics Act regulations, prescription and OTC medications require verified pharmacy licensing and cold storage. Our First-Aid Kits contain certified non-medicinal emergency supplies (sterile cotton, waterproof bandages, thermometer, medical tape, and antiseptic wipes).',
  },
  {
    category: 'payment',
    question: 'Is delivery free?',
    answer: 'We offer free delivery on all orders over ₹999 across major cities in India. For orders below ₹999, a flat shipping fee of ₹79 applies.',
  },
];
