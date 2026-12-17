// Google reviews of Studio.B Architects, copied word for word from the Google Business Profile
// export (Google Takeout, 16 Dec 2026: 20 reviews). Names and text are as the reviewers wrote them;
// only extra spaces were removed. To add new ones, append them here in the same shape.

export type Review = { name: string; rating: number; date: string; text: string };

export const reviews: Review[] = [
  { name: "Prasanta Sinha", rating: 5, date: "2026-12-01", text: "We had a good experience working with this architect firm. Their team is professional, supportive, and helpful. They understand client requirements and provide good design solutions. Overall, we are satisfied with their work and service. Highly recommended!" },
  { name: "Bhargab Choudhury", rating: 5, date: "2026-12-08", text: "When building our home, we did not have the know- how about building and interior work. The team took their time to help us at every point. Professional, helpful and always there to guide on the process. Much appreciation for the team." },
  { name: "Sangeeta Dutta", rating: 5, date: "2026-11-17", text: "They don't just give you designs. They provide you experience." },
  { name: "Anamously", rating: 5, date: "2026-11-15", text: "Best decision i ever made thank u studio.B" },
  { name: "Karan Das", rating: 5, date: "2026-11-15", text: "Best overall service and excellent work" },
  { name: "Dipu Kalita", rating: 5, date: "2026-11-21", text: "Excellent work with site supervisor" },
  { name: "Babulal Sharma", rating: 5, date: "2026-11-15", text: "Best fully satisfied with service" },
  { name: "Leo 10", rating: 5, date: "2026-11-15", text: "Good services" },
  { name: "aso kamrupm3", rating: 5, date: "2026-12-15", text: "Nice service" },
  { name: "Sumit Singh", rating: 5, date: "2026-11-28", text: "Best Work" },
  { name: "Wahid Aslam", rating: 5, date: "2026-11-15", text: "" },
  { name: "Bitu Das", rating: 5, date: "2026-11-15", text: "" },
  { name: "Kamal Das", rating: 5, date: "2026-11-15", text: "" },
  { name: "Mr.Vishal Das.", rating: 5, date: "2026-11-15", text: "" },
  { name: "Kirtan Jyoti", rating: 5, date: "2026-11-15", text: "" },
  { name: "Jashika Sharma", rating: 5, date: "2026-11-15", text: "" },
  { name: "Amaously", rating: 5, date: "2026-11-15", text: "" },
  { name: "Ankur Gogoi", rating: 5, date: "2026-11-15", text: "" },
  { name: "Babulal Sharma", rating: 5, date: "2026-11-15", text: "" },
  { name: "Manju Nayak", rating: 5, date: "2026-12-15", text: "" },
];

/** Handwritten letters from clients (the Drive "Testimonials" folder). Personal phone numbers,
    email addresses and home addresses on the letterheads are blurred out. */
export type Letter = { src: string; width: number; height: number; name: string; title: string; excerpt: string; alt: string };

export const letters: Letter[] = [
    {
    src: "/images/testimonials/chakravarty.jpg",
    width: 734,
    height: 1280,
    name: "Dr. Bhabani Pd Chakravarty",
    title: "Client letter",
    excerpt: "I feel we were lucky to have her to work with our project.",
    alt: "Handwritten letter from Dr. Bhabani Pd Chakravarty about Bidisha Bhattacharya's work on the design of his home",
  },
  {
    src: "/images/testimonials/bhargav-nath.jpg",
    width: 726,
    height: 1280,
    name: "Mr. Bhargav Nath",
    title: "Letter of appreciation",
    excerpt: "My home feels thoughtfully designed and truly reflects my vision.",
    alt: "Handwritten letter of appreciation from Bhargav Nath about working with Bidisha Bhattacharya and Studio B Architects on his home",
  },
  {
    src: "/images/testimonials/moonmi-boruah.jpg",
    width: 727,
    height: 1280,
    name: "Ms. Moonmi Boruah",
    title: "Gratitude letter",
    excerpt: "Practical and budget-friendly solutions made the entire process smooth and enjoyable.",
    alt: "Handwritten gratitude letter from Moonmi Boruah thanking Studio B Architects and Bidisha Bhattacharya for her project",
  },

];

const withText = reviews.filter((r) => r.text);
export const reviewSummary = {
  count: reviews.length,
  average: Math.round((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) * 10) / 10,
  written: withText,
  ratingOnly: reviews.filter((r) => !r.text),
};
