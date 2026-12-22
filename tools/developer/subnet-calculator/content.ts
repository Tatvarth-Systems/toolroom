import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter an address with its size, such as 10.0.0.0/16. A mask such as 255.255.255.0 works as well.",
    "Read the first and last address, the mask and how many devices fit.",
    "Check whether an address lies inside, or split the network into smaller ones.",
    "To turn a range into networks, enter both ends with a dash between them.",
  ],
  sections: [
    {
      heading: "What the number after the slash means",
      paragraphs: [
        "An IPv4 address has 32 bits. The number after the slash says how many of them belong to the network. The rest count the devices in it. A larger number means a smaller network, and each step halves it.",
      ],
      table: {
        caption: "Common IPv4 network sizes",
        head: ["Size", "Mask", "Usable addresses"],
        rows: [
          ["`/30`", "255.255.255.252", "2"],
          ["`/29`", "255.255.255.248", "6"],
          ["`/28`", "255.255.255.240", "14"],
          ["`/27`", "255.255.255.224", "30"],
          ["`/26`", "255.255.255.192", "62"],
          ["`/24`", "255.255.255.0", "254"],
          ["`/22`", "255.255.252.0", "1,022"],
          ["`/16`", "255.255.0.0", "65,534"],
        ],
      },
    },
    {
      heading: "Why two addresses are missing",
      paragraphs: [
        "The first address of an IPv4 network is its name, and the last one reaches every device at once (broadcast). Neither can be given to a device. The exceptions are /31, which is meant for a link between two routers, and /32, which is a single address.",
        "Cloud providers take more. AWS, for example, keeps five addresses in every subnet for itself, so a /28 there has room for 11 and not 14.",
      ],
    },
    {
      heading: "Choosing private addresses",
      paragraphs: [
        "Three blocks are free for use inside your own network: `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16`. Note that the middle one ends at 172.31, so 172.32 already belongs to somebody on the internet.",
        "If you may one day connect two networks, for example an office and a cloud, give them different blocks from the start. Networks that overlap can't be joined without tricks. Avoid 192.168.0.0/24 and 192.168.1.0/24 for a VPN, because most home routers use them.",
      ],
    },
    {
      heading: "IPv6 in short",
      paragraphs: [
        "IPv6 addresses have 128 bits, so there is no need to save them. A single network is normally a /64, whatever the number of devices. Providers often give a /56 or /48, which you split into many /64 networks.",
        "The page accepts every way of writing an address and shows both the short and the full form. There is no broadcast in IPv6, so every address in the block is counted.",
      ],
    },
  ],
  useCases: [
    "Planning the subnets of a cloud network.",
    "Writing a firewall rule for a range of addresses.",
    "Checking whether two networks overlap.",
    "Learning for a networking exam.",
  ],
  faq: [
    {
      question: "How many addresses are in a /24?",
      answer:
        "256, of which 254 can be given to devices. The first is the network itself and the last is the broadcast address.",
    },
    {
      question: "How do I convert an IP range to CIDR?",
      answer:
        "Enter the first and last address with a dash between them. You get the shortest list of networks that covers exactly this range.",
    },
    {
      question: "What is a wildcard mask?",
      answer:
        "The opposite of a subnet mask: 0.0.0.255 instead of 255.255.255.0. Cisco devices use it in access lists.",
    },
    {
      question: "How do I check whether an IP address is in a subnet?",
      answer:
        "Enter the network at the top and the address under Is this address inside. A smaller network works there too.",
    },
    {
      question: "Does the page look up who owns an address?",
      answer:
        "No. It only calculates. It names private and reserved blocks, but it doesn't ask any other service.",
    },
  ],
});
