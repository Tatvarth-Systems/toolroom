import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your photo into the first box and your signature into the second.",
    "Choose whether the signature goes below the photo or beside it.",
    "Use the slider to give the signature more or less room.",
    "Set a size and file limit if the form has one.",
    "Press Download to save both as one JPG.",
  ],
  sections: [
    {
      heading: "One upload field, two pictures",
      paragraphs: [
        "Now and then a form has a single field for photo and signature together. Doing that in an office program means fiddling with text boxes and screenshots. Here you drop both files, and they are placed on one white picture with even edges.",
        "The photo stays complete and sets the width, or the height when the signature stands beside it. The signature is made as large as its space allows. It keeps its proportions, whether it is short and tall or long and flat.",
      ],
    },
    {
      heading: "A signature from a phone photo",
      paragraphs: [
        "You don't have to scan anything. Sign on blank paper, take a picture, and leave the cleaning option on: gray paper turns white, the empty rim is trimmed, and the ink becomes black. Without that step a signature sits in the picture as a gray patch with visible corners.",
        "Switch it off if your scan is already clean or if the signature has to stay blue. If the paper shows other writing, crop it first with the [Image Cropper](/tools/image-cropper), since every line on the paper counts as ink.",
      ],
    },
    {
      heading: "Meeting the size of the form",
      paragraphs: [
        "With My own size you type pixels and kilobytes. The joined picture is fitted into those pixels, and white edges fill the gap if the shape differs, so neither the face nor the signature is cut. A size limit applies to the joined file as a whole.",
        "Read the notice once more before you join anything. Most large exams want two separate files, and a joined one is then rejected. In that case use the [Exam Photo Resizer](/tools/exam-photo-resizer), which has the official sizes for each.",
      ],
    },
  ],
  useCases: [
    "Filling a form that has only one upload field for both.",
    "Making a specimen card with face and signature for an office file.",
    "Sending a bank or employer one picture instead of two attachments.",
    "Preparing membership cards with a signature under the photo.",
  ],
  faq: [
    {
      question: "Should the signature go below or beside the photo?",
      answer:
        "Follow the sample in your form. Without a sample, below is the usual arrangement, as on many admit cards and identity cards.",
    },
    {
      question: "Can I place the signature on top of the photo?",
      answer:
        "No, it gets its own white space. A signature across the face or the clothes is hard to read and often a reason for rejection.",
    },
    {
      question: "Which pictures can I use?",
      answer:
        "JPG, PNG, WebP, HEIC from an iPhone and several others. The joined picture is always saved as JPG, which every form accepts.",
    },
    {
      question: "Can I add my name as well?",
      answer:
        "Yes. Save the joined picture and open it in Add Name and Date to Photo, which writes a line below it.",
    },
    {
      question: "Can somebody misuse the joined file?",
      answer:
        "Anybody who has the file can copy the signature from it, as with any scan. Send it only to the office that asked for it, and delete it from shared computers.",
    },
  ],
});
