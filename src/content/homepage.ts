export type NavigationItem = { label: string; href: `#${string}` };
type PortfolioImage = { src: string; alt: string; label: string; width: number; height: number };

export const homepage: {
  navigation: NavigationItem[];
  hero: { intro: string; portrait: { src: string; alt: string } };
  portfolio: PortfolioImage[];
  about: { copy: string };
  experience: { title: string; copy: string }[];
  reviews: { heading: string; copy: string };
  contact: { intro: string; status: string; email: string | null; phone: string | null; bookingUrl: string | null; socialUrl: string | null };
} = {
  navigation: [ { label: "Work", href: "#work" }, { label: "About", href: "#about" }, { label: "Reviews", href: "#reviews" }, { label: "Contact", href: "#contact" } ],
  hero: { intro: "Bueno creates natural, considered photographs for tourists and families enjoying time away at their hotel.", portrait: { src: "/images/bueno/bueno-portrait.jpg", alt: "Portrait of Bueno in a black hoodie" } },
  portfolio: [
    ["3ae681bf-c543-41d8-97a5-e99b4716a8ae.jpg", "Close-up of a couple embracing", "Connection", 1062, 1600],
    ["4cfb5c80-0a43-478f-9eea-76f4689db7a5.jpg", "Woman sitting on a beach at sunset", "Sunset", 854, 1280],
    ["55cd07e4-1bb7-4b83-8008-713b0d4b65ef.jpg", "Couple playing on a beach at sunset", "Play", 854, 1280],
    ["65f8f25d-cb68-4803-82f7-e5a2bcd0f9bc.jpg", "Woman holding two young children on a lawn", "Family", 854, 1280],
    ["66ecb415-8ca3-4f34-a392-d556edce2801.jpg", "Couple embracing by the sea at sunset", "Together", 1280, 854],
    ["6b629554-c82c-4285-838f-5c64c4e6782c.jpg", "Three women standing together at sunset", "Friends", 1280, 854],
    ["776cff75-f9be-4124-b387-62ea2996e644.jpg", "Adult lifting a young child on a lawn", "Joy", 854, 1280],
    ["8830e364-07cb-4515-9c2e-ebbc3884bfee.jpg", "Couple on a beach at sunset", "Golden hour", 1600, 1584],
    ["a17cfb16-b3e4-4e3e-9297-750c02ad1564.jpg", "Family standing together on a beach at sunset", "Family", 1544, 1600],
    ["b3b7dd74-a997-430a-b037-597b5982882f.jpg", "Woman sitting on grass in a hotel garden", "Holiday", 1280, 854],
    ["c098f1fd-02ad-49df-9f6d-ada182922936.jpg", "Two children lying on grass", "Little moments", 1600, 1066],
    ["cf14993e-3ddd-4c1e-b302-814c03e8f865.jpg", "Couple facing each other by the sea at sunset", "Sunset", 1600, 1068],
    ["ef4534df-b16d-48a8-914b-7dec99f114e0.jpg", "Young child lying on grass", "Wonder", 1600, 1068],
  ].map(([file, alt, label, width, height]) => ({ src: `/images/portfolio/${file}`, alt, label, width, height })) as PortfolioImage[],
  about: { copy: "Bueno photographs the people in front of the lens with an eye for what makes a trip feel like yours: the people you came with, the light you found, and the moments in between." },
  experience: [ { title: "Choose the setting", copy: "Pick the part of your holiday that feels most like you — by the sea, around the hotel, or in between." }, { title: "Enjoy the shoot", copy: "Relax into your time together. The direction stays light, natural, and easy." }, { title: "Receive the memories", copy: "Leave with photographs that make the feeling of the trip last." } ],
  reviews: { heading: "Guest stories are on their way.", copy: "This is where words from families and travellers will live, alongside the photographs they made with Bueno." },
  contact: { intro: "Ready to make the feeling of your holiday last? Send Bueno a message to arrange your session.", status: "WhatsApp available", email: null, phone: null, bookingUrl: null, socialUrl: null },
};
