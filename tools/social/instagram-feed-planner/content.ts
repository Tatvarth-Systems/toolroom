import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the pictures of your next posts, and a screenshot or two of what is online already if you like.",
    "Drag them into order. On a phone, tap a post first and then drag it.",
    "Tap a post to choose which part of it the profile shows.",
    "Add an empty place for a post you still have to make.",
    "Save the plan as one picture, or all files numbered in the order of posting.",
  ],
  sections: [
    {
      heading: "See the page the way a visitor does",
      paragraphs: [
        "Somebody who opens your profile for the first time sees nine to twelve small pictures at once and decides in a moment whether to stay. Single posts can be good and still clash there: three dark photos side by side, or the same face four times. Such things only show up when the pictures lie next to each other.",
        "The grid here uses the tall 3:4 previews that Instagram introduced in early 2025, according to press reports. Square and wide pictures lose something at the sides. Tap a post and move the slider to find a good part. You then set the same part in the app when you post, as this page has no connection to it. Newer versions of the app can also reorder posts and change the shown part later, according to press reports.",
      ],
    },
    {
      heading: "Simple patterns that hold up",
      paragraphs: [
        "A pattern helps people recognize you, but it should survive a week in which you post nothing. Rules that need three posts at a time break easily.",
      ],
      table: {
        caption: "Ways to arrange a feed",
        head: ["Pattern", "How it works", "Effort"],
        rows: [
          [
            "Shared colors",
            "Every picture contains one of two or three colors",
            "Low, new posts can go anywhere",
          ],
          [
            "Checkerboard",
            "Photo and text take turns",
            "Medium, every second post is a text",
          ],
          [
            "Column",
            "The middle column always shows the same kind of post",
            "High, only right after every third post",
          ],
          [
            "Row by row",
            "Three posts belong together",
            "High, always three at a time",
          ],
        ],
      },
    },
    {
      heading: "Nothing is kept, and that is on purpose",
      paragraphs: [
        "Planning apps ask for access to your account and store your unpublished pictures. This page does neither. The pictures are opened by your browser and are gone when you close the tab. Your browser therefore asks before you leave while a plan isn't saved.",
        "Two ways lead out of here. Save the plan gives you one picture of the whole grid, which you can send to a client or a colleague. Save numbered files gives you a ZIP with your original files. The one that has to go online first carries number 01, so you can work through the list without looking back at the plan. Empty places keep their number, which reminds you of the missing post.",
      ],
    },
  ],
  useCases: [
    "Getting a client's approval for next month with a single picture.",
    "Deciding between two orders for the photos of a trip.",
    "Finding out where a post with text loosens up a row of photos.",
    "Preparing a new account before its first post.",
  ],
  faq: [
    {
      question: "Do I have to log in to Instagram?",
      answer:
        "No. The page works without any account and can't see your profile. Add your current posts as pictures if you want to see them together.",
    },
    {
      question: "Can it publish or schedule posts?",
      answer:
        "No. It only plans the order. You post in the app, or schedule there or in Meta Business Suite.",
    },
    {
      question: "How do I move posts without a mouse?",
      answer:
        "Choose a post and use the buttons Back, Forward and To the top. On a keyboard, hold Alt and press an arrow key.",
    },
    {
      question: "Can I plan videos?",
      answer:
        "Use a picture of the cover, such as a screenshot. Only pictures can be added.",
    },
    {
      question: "Can I open a saved plan again?",
      answer:
        "Yes, with the numbered files. Take them out of the ZIP and drop them all at once, and they lie in the same order again. The saved picture of the plan can't be edited.",
    },
    {
      question: "How many posts can I add?",
      answer:
        "There is no fixed limit. A few dozen large photos are fine on most devices.",
    },
  ],
});
