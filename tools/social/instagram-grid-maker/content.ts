import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the picture that should cover your profile.",
    "Choose how many rows it gets. Each row is three posts.",
    "Choose the shape of the posts and move the marked area to the part you want.",
    "Look at the profile beside it, also with one or two later posts on top.",
    "Download the ZIP and post the files by number, starting with 01.",
  ],
  sections: [
    {
      heading: "Why older grid makers leave gaps",
      paragraphs: [
        "For years a profile showed squares, so grid tools cut squares. Since early 2025, Instagram shows taller previews there. News sites that covered the change give the shape as 3:4. A picture that was cut into squares loses a strip at both sides of every post, and the lines no longer meet.",
        "This tool cuts for the taller shape. With posts of 3:4, each one is shown whole, so what you see in the preview is all there is. If you prefer square or 4:5 posts, neighbors overlap a little: every post carries some extra picture at its sides, which only shows when somebody opens it, while the parts on the profile still join.",
      ],
    },
    {
      heading: "Which picture works",
      paragraphs: [
        "The finished grid is wide for one row and tall for four or five. Three rows have the same shape as a single post, so an upright photo fits best. Every post is saved 1080 pixels wide, which means that the original should have about 3240 pixels across. Smaller pictures work too, but they are enlarged and look softer, and the page tells you by how much.",
      ],
      table: {
        caption: "Size of the whole picture for posts of 3:4",
        head: ["Rows", "Posts", "Ideal picture"],
        rows: [
          ["1", "3", "3240 × 1440 pixels"],
          ["2", "6", "3240 × 2880 pixels"],
          ["3", "9", "3240 × 4320 pixels"],
          ["4", "12", "3240 × 5760 pixels"],
        ],
      },
    },
    {
      heading: "Before you post nine times",
      paragraphs: [
        "Followers see each piece on its own in their feed. A corner of blue sky says nothing there, so give every piece something to look at, or write a caption that explains it. Some people prefer a single row, which needs only three posts.",
        "Plan what comes next as well. One new post moves every piece on by one place, and the picture falls apart until two more follow. Since June 2026 you can also repair it by hand: according to press reports, holding a post on your profile offers Reorder grid. Pinned posts move it too. If you usually post one at a time, a [carousel](/tools/carousel-splitter) shows a wide picture without that problem.",
        "This page isn't connected to Instagram and never asks for your account. It only makes the files, and you publish them in the app.",
      ],
    },
  ],
  useCases: [
    "Announcing an opening or a new collection with a banner over the whole profile.",
    "Showing a large illustration or a map in detail.",
    "Giving a finished project a row of its own.",
    "Starting a new account with a profile that looks complete on the first day.",
  ],
  faq: [
    {
      question: "In which order do I post the pieces?",
      answer:
        "By the number in front of the file name, starting with 01. That is the bottom right piece. Instagram puts the newest post at the top left, so the last file completes the picture.",
    },
    {
      question: "Why do the pieces look shifted on my profile?",
      answer:
        "Usually because the number of newer posts can't be divided by three, or because a post is pinned. Add posts until it lines up again, unpin the post, or hold a post on your profile and choose Reorder grid, if your app has it.",
    },
    {
      question: "Should I choose 3:4, 4:5 or square?",
      answer:
        "3:4 is the simplest, since the profile shows such posts whole. Choose another shape if your other posts have it and you want them to look alike when opened.",
    },
    {
      question: "Can I post all pieces at once?",
      answer:
        "Not as one post, because each piece has to be a post of its own. Save them as drafts first, then publish them one after another within a few minutes.",
    },
    {
      question: "Is my picture uploaded?",
      answer: "No. It is cut by your browser on your own device.",
    },
  ],
});
