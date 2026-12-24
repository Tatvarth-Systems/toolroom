import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open the statistics of your post and enter likes, comments, shares and whatever else it shows.",
    "Enter views, reach or followers. One of them is enough.",
    "Choose what to divide by. The other rates stay in the list below.",
    "Set a target rate to see how many interactions it takes.",
    "Switch to Compare posts to rank several posts and find your usual rate.",
  ],
  sections: [
    {
      heading: "Three rates with the same name",
      paragraphs: [
        "Two people can talk about the engagement rate of one post and mean different numbers. Both add up the interactions, but one divides by followers and the other by the people who saw the post. The second number is usually higher, because most posts reach only some of the followers. Always say which one you use, and never compare rates with different bases.",
        "LinkedIn, for example, [describes its rate](https://www.linkedin.com/help/lms/answer/a564051) as interactions per impression and counts clicks, reactions, comments and shares. To get close to the figure in its statistics, enter the clicks too and divide by views.",
      ],
      table: {
        caption: "Which basis answers which question",
        head: ["Divide by", "Good for", "Weak point"],
        rows: [
          [
            "Reach",
            "How people liked what they saw",
            "Only the owner of the account knows it",
          ],
          [
            "Views",
            "Videos, and platforms that show impressions",
            "People who watch twice count twice",
          ],
          [
            "Followers",
            "Accounts of others, since the number is public",
            "Says little when strangers see most of a post",
          ],
        ],
      },
    },
    {
      heading: "Why the middle beats the average",
      paragraphs: [
        "One clip that spreads far can hide what your posts normally do. Say three posts reach 6%, 3% and 4.6%, and a fourth gets twenty times the views at 3.3%. Added together, that clip decides the result almost alone. The comparison therefore puts the median first, which is the post in the middle of your list. Watch it over some months, and you see whether your work changes anything. The overall rate stands below it, in case a client asks for that one.",
      ],
    },
    {
      heading: "What is a good rate?",
      paragraphs: [
        "We don't give a number here. The averages that circulate online use different bases, countries and account sizes, and large accounts tend to have lower rates than small ones. Your own last ten posts are the better yardstick.",
        "A rate also doesn't tell you what people said or whether anybody bought something. For visits and orders, tag your links with the [UTM Builder](/tools/utm-builder), and use the [Ad Metrics Calculator](/tools/ad-metrics-calculator) for paid posts.",
      ],
    },
  ],
  useCases: [
    "Reporting the results of a month to a client or a manager.",
    "Finding out which topics your followers respond to.",
    "Checking an account before you agree on a partnership.",
    "Setting a realistic goal for the next post.",
  ],
  faq: [
    {
      question: "What is the formula for the engagement rate?",
      answer:
        "Interactions divided by the audience, times 100. With 540 interactions and a reach of 9,000, the rate is 6%.",
    },
    {
      question: "Which interactions count?",
      answer:
        "Usually likes, comments, shares and saves. Some platforms add clicks. Count the same kinds every time, or your rates can't be compared.",
    },
    {
      question: "How do I get the rate for a whole account?",
      answer:
        "Add up the interactions of your last posts, enter how many posts they are, and divide by followers. The calculator then works with the average post.",
    },
    {
      question: "Can the rate be above 100%?",
      answer:
        "By followers, yes, when a post spreads far beyond them. By views it hardly ever happens, so check the figures if it does.",
    },
    {
      question: "Do I have to connect my account?",
      answer:
        "No. You type the figures yourself, and they stay in your browser.",
    },
  ],
});
