import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your logo, best as an SVG or a PNG with a see-through background.",
    "Choose the background color and the size of the logo.",
    "Keep the logo inside the dashed circle, and check the shapes below it.",
    "Pick the platforms and save the ZIP.",
  ],
  sections: [
    {
      heading: "One picture, many shapes",
      paragraphs: [
        "You always deliver a full square. The device cuts it afterwards: iPhones into a rounded square, Android phones into a circle, a rounded square or another shape, depending on the maker. If you round the corners yourself, you may end up with a second edge inside the first.",
        "What matters is that nothing important sits in the corners. The dashed circle shows the area that is never cut. The page measures your logo and tells you the largest safe size. A round logo can be larger than a square one, because its corners are already gone.",
      ],
    },
    {
      heading: "What is in the ZIP",
      paragraphs: [
        "Every platform has its own folder, with the names and places its tools expect.",
      ],
      table: {
        caption: "Files by platform",
        head: ["Folder", "Contents", "Where it goes"],
        rows: [
          [
            "ios",
            "One solid picture of 1024 pixels with Contents.json",
            "Assets.xcassets of the Xcode project",
          ],
          [
            "android/res",
            "Adaptive icon in five densities, older square and round icons",
            "app/src/main/res",
          ],
          [
            "android",
            "play-store-512.png",
            "Store listing in the Play Console",
          ],
          [
            "web",
            "192 and 512 pixels, a maskable icon and an Apple touch icon",
            "Top folder of the web app",
          ],
        ],
      },
    },
    {
      heading: "Android's two layers",
      paragraphs: [
        "Since Android 8, an icon has a background and a foreground, which can move slightly against each other. Each layer measures 108 dp, of which at most the inner 72 are visible, and only the middle 66 are safe on every phone. The files take this into account, so your logo looks as large on Android as in the preview.",
        "The background is a plain color here and stands in a small XML file, where you can change it later. Before you copy the files, delete the old `ic_launcher` files from all mipmap folders. New projects from Android Studio contain them as WebP, and the build stops when a WebP and a PNG share a name. After that, the `ic_launcher_background.xml` and `ic_launcher_foreground.xml` in the drawable folder can go too.",
      ],
    },
    {
      heading: "Icons that people recognize",
      paragraphs: [
        "On a home screen, your icon sits among dozens of others. A single simple shape works best, in one or two colors. Leave out the name of the app, since it stands below the icon anyway. Photos rarely work at this size.",
        "To find a background that suits your logo, try a few steps from the [Color Scale Generator](/tools/color-scale-generator). For an ordinary website, the [Favicon Generator](/tools/favicon-generator) is the better choice.",
      ],
    },
  ],
  useCases: [
    "Preparing the first upload to the App Store or Play Store.",
    "Making a web app installable with proper icons.",
    "Trying out how a logo looks in round and square masks.",
    "Replacing the default icon while an app is still being built.",
  ],
  faq: [
    {
      question: "Is one size really enough for iPhone and iPad?",
      answer:
        "Yes. Current versions of Xcode make all other sizes from the picture of 1024 pixels. Choose Single Size for the icon if your project still shows a long list of slots.",
    },
    {
      question: "Does it make layered icons for Liquid Glass?",
      answer:
        "No. Those are built in Icon Composer, Apple's own program, from separate layers. The picture from here works in an asset catalog.",
    },
    {
      question: "What is a maskable icon?",
      answer:
        "An icon for web apps that the phone may cut into any shape. Everything important has to lie within a circle that is 80 percent as wide as the icon.",
    },
    {
      question: "My logo is a JPG. Can I use it?",
      answer:
        "You can, but its white background will show as a box. Use a PNG or SVG with a see-through background, or choose the same color as the background of the icon.",
    },
  ],
});
