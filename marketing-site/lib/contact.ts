/**
 * Single source of truth for contact info.
 * Used by /book, /me (digital business card), /api/vcard, and footer.
 */
export const CONTACT = {
  // Person
  firstName: "Jennifer",
  lastName: "Cortez-Walters",
  preferredName: "Jen",
  title: "Founder",
  org: "branded+Flow",

  // Channels
  email: "jen@brandedandflow.com",
  officePhone: "+19495065900",
  directPhone: "+17147884500",

  // Display formats (US conventions)
  officePhoneDisplay: "949.506.5900",
  directPhoneDisplay: "714.788.4500",

  // Web
  website: "https://www.brandedandflow.com",
  websiteDisplay: "brandedandflow.com",
  calUrl: "https://www.brandedandflow.com/book",
  digitalCardUrl: "https://www.brandedandflow.com/me",

  // Address
  address: {
    street: "18952 MacArthur Blvd, Suite 113",
    city: "Irvine",
    region: "CA",
    postal: "92612-1401",
    country: "USA",
  },

  // Misc
  replyTime: "Replies within one business day.",
} as const;
