export type Drink = { name: string; price: number; img: string; cats: DrinkCat[] };
export type DrinkCat = 'signature' | 'espresso' | 'latte' | 'iced';
export type Branch = { name: string; address: [string, string]; hours: string; img: string };
export type Post = { slug: string; title: string; cat: PostCat; date: string; img: number };
export type PostCat = 'Brewing guide' | 'Coffee beans' | 'Coffee guide' | 'Coffee lifestyle';

export const DRINKS: Drink[] = [
  { name: 'Classic Latte', price: 5.8, img: 'classic-latte', cats: ['latte'] },
  { name: 'Signature Espresso', price: 3.9, img: 'signature-espresso', cats: ['espresso', 'signature'] },
  { name: 'Caramel Macchiato', price: 6.7, img: 'caramel-macchiato', cats: ['latte', 'signature'] },
  { name: 'Vanilla Cold Brew', price: 6.5, img: 'vanilla-cold-brew', cats: ['iced'] },
  { name: 'Velvet Mocha', price: 7.2, img: 'velvet-mocha', cats: ['signature'] },
  { name: 'Hazelnut Cappuccino', price: 6.3, img: 'hazelnut-cappuccino', cats: ['latte'] },
  { name: 'Midnight Velvet', price: 7.4, img: 'midnight-velvet', cats: ['signature', 'iced'] },
  { name: 'Golden Crema', price: 6.9, img: 'golden-crema', cats: ['espresso'] },
  { name: 'Amber Roast', price: 7.1, img: 'amber-roast', cats: ['espresso'] },
];

export const DRINK_FILTERS: { id: 'all' | DrinkCat; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'signature', label: 'Signature brews' },
  { id: 'espresso', label: 'Espresso classics' },
  { id: 'latte', label: 'Latte creations' },
  { id: 'iced', label: 'Iced favorites' },
];

export const BRANCHES: Branch[] = [
  { name: 'The Reserve Coffee Shop', address: ['245 Madison Avenue', 'New York, NY 10016'], hours: '7:00 AM – 9:00 PM', img: 'reserve' },
  { name: 'The Roast Studio', address: ['742 Sunset Boulevard,', 'Los Angeles, CA 90028'], hours: '6:30 AM – 10:00 PM', img: 'roast-studio' },
  { name: 'The Brew Lounge', address: ['68 North Michigan Avenue,', 'Chicago, IL 60601'], hours: '7:30 AM – 9:30 PM', img: 'brew-lounge' },
  { name: 'The Coffee Atelier', address: ['312 Pike Street,', 'Seattle, WA 98101'], hours: '8:00 AM – 8:30 PM', img: 'atelier' },
  { name: 'The Velvet Roastery', address: ['680 Boylston Street,', 'Boston, MA 02116'], hours: '7:00 AM – 9:30 PM', img: 'velvet-roastery' },
  { name: 'The Artisan Brew House', address: ['525 Market Street,', 'San Francisco, CA 94105'], hours: '6:30 AM – 9:00 PM', img: 'artisan' },
];

export const POSTS: Post[] = [
  { slug: 'master-the-perfect-pour-over', title: 'Master the perfect pour-over coffee at home today', cat: 'Brewing guide', date: 'July 18, 2026', img: 1 },
  { slug: 'choosing-the-right-coffee-beans', title: 'Choosing the right coffee beans for your unique taste', cat: 'Coffee beans', date: 'July 10, 2026', img: 3 },
  { slug: 'espresso-vs-latte', title: 'Espresso vs latte: which one is right for you today?', cat: 'Coffee guide', date: 'July 03, 2026', img: 2 },
  { slug: 'the-perfect-coffee-moment', title: 'Create the perfect coffee moment every morning', cat: 'Coffee lifestyle', date: 'June 19, 2026', img: 4 },
  { slug: 'five-tips-for-a-richer-brew', title: 'Five simple tips for a richer morning brew daily', cat: 'Brewing guide', date: 'June 26, 2026', img: 5 },
  { slug: 'light-medium-dark-roasts', title: 'Understanding light, medium, and dark roasts better', cat: 'Coffee beans', date: 'June 08, 2026', img: 6 },
  { slug: 'beginners-guide-to-specialty-coffee', title: "The beginner's guide to specialty coffee brewing", cat: 'Coffee guide', date: 'May 28, 2026', img: 7 },
  { slug: 'cafe-quality-coffee-at-home', title: 'How to brew cafe-quality coffee every day at home', cat: 'Brewing guide', date: 'May 14, 2026', img: 8 },
  { slug: 'why-your-cafe-feels-like-home', title: 'Why your favourite cafe feels like home always', cat: 'Coffee lifestyle', date: 'May 05, 2026', img: 9 },
];

export const POST_FILTERS: ('all' | PostCat)[] = ['all', 'Brewing guide', 'Coffee beans', 'Coffee guide', 'Coffee lifestyle'];

export const CHEFS: [string, string][] = [
  ['Christopher Montgomery', 'Lead barista'],
  ['Jonathan Harrington', 'Coffee quality manager'],
  ['Nicholas Wellington', 'Café operations manager'],
  ['Alexander Whitmore', 'Master coffee roaster'],
  ['Alexander Whitmore', 'Master coffee roaster'],
  ['Benjamin Ashford', 'Specialty brew master'],
];

export const FAQ: [string, string][] = [
  ['Do you offer takeaway and grab-to-go orders?', "Yes. All of our handcrafted beverages and selected bakery items are available for takeaway. Simply place your order at the counter or online, and we'll prepare it fresh so you can enjoy your favorite coffee wherever you go."],
  ['Are your coffee beans freshly roasted every day?', 'We roast in small batches throughout the week so every bag and every cup is served at its peak — never more than a few days after roasting.'],
  ['Do you provide dairy-free and vegan milk options?', 'Absolutely. Oat, almond, soy and coconut milk are available for every drink on the menu, at no extra charge.'],
  ['Can I order coffee online for pickup or delivery?', 'Yes — order ahead for pickup at any branch, or get delivery within the neighbourhood of each cafe through our partner apps.'],
  ['Do you offer complimentary Wi-Fi for customers?', 'Every branch has free high-speed Wi-Fi and plenty of power outlets, so you can settle in for work or study.'],
  ['Do you serve fresh pastries and light snacks?', 'Our pastries are baked every morning — croissants, cookies, banana bread and a few savory bites that pair perfectly with your brew.'],
];

export const SEATING = ['Indoor table', 'Window seat', 'Outdoor terrace', 'Bar counter', 'Quiet corner'];

export const TIMES = Array.from({ length: 29 }, (_, i) => {
  const m = 7 * 60 + i * 30;
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${m % 60 ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`;
});

export const RIBBON_TEXT = 'Americano - Cappuccino - Latte - Flat White - Macchiato - Mocha - Affogato - Cortado - Irish Coffee - Cold Brew - Nitro - ';
export const RIBBON_FOOT = 'Americano - Cappuccino - Latte - Flat White - Macchiato - Mocha - Affogato - Cortado - ';

export const POUR_OVER: { h: string; p: string }[] = [
  { h: 'Introduction', p: 'Pour-over coffee is more than just a brewing technique — it is a slow, thoughtful process that brings out the true character of every coffee bean. With complete control over the brewing process, you can create a cup that is rich in aroma, balanced in flavor, and personalized to your taste. Whether you are a coffee enthusiast or just beginning your home brewing journey, mastering pour-over coffee allows you to enjoy a café-quality experience from your own kitchen.' },
  { h: 'Understanding the beauty of pour-over coffee', p: 'The charm of pour-over coffee comes from its simplicity and precision. Unlike automatic coffee machines, this method gives you control over every important element, including water temperature, pouring speed, and extraction time. This careful process allows the natural flavors of the beans to shine, creating a cleaner and more refined coffee experience with every cup.' },
  { h: 'Choosing the right coffee beans for your brew', p: 'The quality of your coffee begins with the beans you choose. Freshly roasted specialty coffee beans provide better aroma, flavor, and overall depth compared to older coffee. Depending on your preference, you can explore different roast profiles — from light roasts with bright fruity notes to medium and dark roasts with richer chocolate and caramel flavors. Fresh beans and proper storage are essential for achieving the best possible taste.' },
  { h: 'Finding the perfect coffee-to-water ratio', p: 'A balanced coffee-to-water ratio is one of the most important steps in creating a great pour-over brew. Using too much coffee can make the cup overly strong, while too little can result in a weak flavor. A good starting point is around 20 grams of coffee with 300ml of filtered water, but you can adjust this balance based on your preferred strength and flavor profile.' },
  { h: 'Mastering the right grinding technique', p: 'The grind size has a major impact on how your coffee extracts. For pour-over brewing, a medium-fine grind usually provides the ideal balance between flavor extraction and brewing time. Grinding your beans right before brewing helps preserve freshness and allows the coffee to release its full aroma. Small adjustments to your grind size can completely change the taste of your final cup.' },
  { h: 'Perfecting your pouring method', p: 'The way you pour water over your coffee grounds plays a crucial role in the final result. Start with a gentle bloom by adding a small amount of hot water and allowing the coffee grounds to expand and release trapped gases. After blooming, continue pouring slowly in circular motions to ensure even saturation and a smooth extraction. A controlled pouring technique helps create a more balanced and flavorful cup.' },
  { h: 'Experimenting to find your signature flavor', p: 'Every coffee lover has a unique taste preference, and pour-over brewing gives you the freedom to explore different flavors. You can experiment with brewing time, water ratio, grind size, and pouring speed to discover the perfect combination for your palate. The process is not just about following instructions — it is about creating a personalized coffee experience that feels uniquely yours.' },
  { h: 'Creating a cafe-quality coffee ritual at home', p: 'Mastering pour-over coffee is a rewarding journey that transforms your everyday coffee routine into a meaningful experience. With fresh beans, the right technique, and a little patience, you can enjoy a beautifully crafted cup without leaving your home. Every brew becomes an opportunity to slow down, appreciate the details, and enjoy the simple pleasure of exceptional coffee.' },
  { h: 'Conclusion', p: 'A perfect pour-over coffee is created through balance, attention, and passion. From selecting quality beans to refining your brewing technique, every small detail contributes to the final flavor. With practice and curiosity, you can turn a simple coffee moment into a café-inspired ritual that you look forward to every day.' },
];
