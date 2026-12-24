import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the country and type the WhatsApp number as you know it.",
    "Write a message that will wait in the chat box, or leave it empty.",
    "Press Try it to see the chat open.",
    "Copy the link, save the QR code or take the HTML for your website.",
  ],
  sections: [
    {
      heading: "From a tap to a chat",
      paragraphs: [
        "Without a link, a customer has to save your number, find you in the contact list and think of a first sentence. With a wa.me link, one tap opens the chat, even if your number isn't saved. WhatsApp calls this click to chat. It works on phones and in WhatsApp Web, and it is free for private and business accounts alike.",
        "You can add a message as well. It appears in the box where people type, and they can change it before they tap Send. Nothing is ever sent on its own. A good message tells you what it is about: `Hello! I'd like to order the brass lamp` saves both of you a round of questions.",
      ],
    },
    {
      heading: "Where most links go wrong",
      paragraphs: [
        "WhatsApp wants the full number with the country code, and nothing else: no plus sign, no zeros in front, no spaces or brackets. That is easy to get wrong by hand, so type the number in any way you like and let this page put it in order. It also compares the length with what is usual in the country, which catches a digit that was dropped.",
        "What it can't know is whether the number is on WhatsApp. Open the link once yourself, best from another phone, before it goes on a thousand flyers.",
      ],
      table: {
        caption: "The same Indian number, written in different ways",
        head: ["Typed", "In the link"],
        rows: [
          ["98765 43210", "919876543210"],
          ["098765 43210", "919876543210"],
          ["+91 98765-43210", "919876543210"],
          ["0091 9876543210", "919876543210"],
        ],
      },
    },
    {
      heading: "Good places for the link and the code",
      paragraphs: [
        "Put the link in your Instagram bio, your Google business profile, an email signature or a button on your website. Use the QR code where people hold a phone but can't tap: on a counter, a menu, a parcel or a shop window. A long message makes the code denser, so keep it short for print and test the printed size.",
        "Leave the number empty to get a different kind of link. It opens the list of chats and lets people choose who receives your message, which suits an invitation to pass on. Keep in mind that your number is readable in every link and code. If you don't want your private number in public, use a separate one for business.",
        "To make parts of the message bold or add a list, write it in the [WhatsApp Text Formatter](/tools/whatsapp-text-formatter) first and paste it here with its signs. This page isn't connected to WhatsApp.",
      ],
    },
  ],
  useCases: [
    "Home bakers taking orders from an Instagram bio.",
    "Restaurants with a code for bookings on the door.",
    "Repair services that want the device named in the first message.",
    "Clubs spreading an invitation that members pass on.",
  ],
  faq: [
    {
      question: "How do I create a WhatsApp link with my number?",
      answer:
        "Pick your country, type the number and copy the link. It has the form https://wa.me/ followed by the country code and the number.",
    },
    {
      question: "Does the link expire?",
      answer:
        "The link has no end date. It works for as long as the number is registered with WhatsApp.",
    },
    {
      question: "Can I link to a group?",
      answer:
        "Not with a phone number. Open the group in WhatsApp, choose Invite via link and copy that address. You can turn it into a code with the QR Code Generator.",
    },
    {
      question: "Can I see how many people used the link?",
      answer:
        "No, wa.me links have no counter. Give each place its own first message, such as I saw your poster, and you will see where people come from.",
    },
    {
      question: "Is my number stored here?",
      answer:
        "No. The link and the code are made in your browser, and your number isn't sent to us.",
    },
  ],
});
