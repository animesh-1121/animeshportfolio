/*
  JOURNEY GALLERY — how to add a photo
  ------------------------------------
  1. Drop the image into  assets/gallery/   (jpg, png or webp; ~1600px wide is plenty)
  2. Add an entry to the list below (newest first is easiest to read, but any order works —
     the page sorts by date automatically).

  Fields
    src      path to the image                        (required)
    title    short caption                            (required)
    date     "YYYY-MM-DD" or "YYYY-MM"                (required — groups photos by year)
    place    where it happened                        (optional)
    tag      one of: hackathon, event, design, mentoring, college, work, life   (optional)
    note     a sentence or two shown in the lightbox  (optional)
    featured true → shown larger in the grid           (optional)
*/
window.GALLERY = [
  {
    src: 'assets/technex-poster.png',
    title: 'Junior Technex 3.0 poster',
    date: '2026-01-09',
    place: 'St. Vincent Pallotti, Nagpur',
    tag: 'design',
    note: 'Event poster I designed for Junior Technex 3.0 at Pallotti.',
    featured: true,
  },
  {
    src: 'assets/hackathon.jpg',
    title: 'Hackathon sprint',
    date: '2025-12',
    place: 'Hackathon',
    tag: 'hackathon',
    note: 'Late-night build with the team — back-to-back hackathon wins with the team.',
  },
  {
    src: 'assets/mentoring.jpg',
    title: 'Mentoring at ATAL Tinkering Labs',
    date: '2025-09',
    place: 'Nagpur',
    tag: 'mentoring',
    note: 'Teaching school students hands-on AI and IoT.',
  },
  {
    src: 'assets/workspace.jpg',
    title: 'Where the agents get built',
    date: '2025-06',
    place: 'Home desk',
    tag: 'life',
    note: 'My workspace and model-inference setup.',
  },
];
