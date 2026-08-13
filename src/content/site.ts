const whatsappNumber = "21628404453";
const whatsappMessage = "Hello Bueno, I would like to arrange a photography session.";

export const site = {
  contact: {
    whatsappNumber: `+${whatsappNumber}`,
    whatsappUrl: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
    whatsappMessage,
  },
} as const;
