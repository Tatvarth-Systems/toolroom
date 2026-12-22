import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the kind of key. For SSH, keep Ed25519 unless your server is too old for it.",
    "Choose the format: OpenSSH for servers and GitHub, PEM for most software, or JWK for web apps.",
    "Add a comment, such as your name and computer, so you can recognise an SSH key later.",
    "Press Generate. A 4096-bit RSA key can take a few seconds.",
    "Save both files, and give only the public one to the server or service.",
  ],
  sections: [
    {
      heading: "What a key pair is",
      paragraphs: [
        "A key pair is two matching files. The public key can be given to anyone, and the private key stays with you. A server that knows your public key can check that you hold the private one without ever seeing it, which is why SSH keys are safer than passwords: there is nothing to guess and nothing to steal from the server.",
        "The same idea signs web tokens, software and TLS connections. If a private key is ever exposed, make a new pair and remove the old public key wherever you had added it.",
      ],
    },
    {
      heading: "Ed25519, RSA or ECDSA?",
      paragraphs: [
        "Ed25519 is the modern default for SSH. Its keys are short, fast and strong, and current versions of OpenSSH create them unless told otherwise. RSA is the one to choose when something older has to accept the key. Use at least 2048 bits, or 3072 for a key you plan to keep for years.",
        "ECDSA is common in TLS certificates and in tokens signed with ES256. It is supported nearly everywhere too, but for SSH there is little reason to prefer it over Ed25519.",
      ],
      table: {
        caption: "Which key for which job",
        head: ["Job", "Key", "Format"],
        rows: [
          ["SSH login, GitHub, GitLab", "Ed25519", "OpenSSH"],
          ["Older SSH servers and devices", "RSA 3072 or 4096", "OpenSSH"],
          ["JWT with RS256", "RSA 2048 or more", "PEM or JWK"],
          ["JWT with ES256", "ECDSA P-256", "PEM or JWK"],
        ],
      },
    },
    {
      heading: "Setting up an SSH key",
      paragraphs: [
        "Save the private key in the `.ssh` folder in your home folder. On macOS and Linux, run `chmod 600 ~/.ssh/id_ed25519`, because ssh refuses a private key that other users can read. Then add the contents of the `.pub` file to `~/.ssh/authorized_keys` on the server, or paste it into the SSH keys page of GitHub or GitLab.",
        "The key made here has no passphrase, so anyone who copies the file can use it. Add one with `ssh-keygen -p -f ~/.ssh/id_ed25519`. PuTTY on Windows uses its own format; open the private key in PuTTYgen and save it as a `.ppk` file.",
      ],
    },
    {
      heading: "Should you generate keys in a browser?",
      paragraphs: [
        "The key is created by Web Crypto, the cryptography built into your browser, and the page sends nothing. You can check that in the Network tab, or disconnect from the internet once the page has loaded and generate the key offline. That makes it a sound choice for test systems, learning, and computers where you can't install anything.",
        "For a key that guards something important, the best place to create it is the machine that will use it, with `ssh-keygen` or `openssl`, so the private key never passes through a clipboard or a downloads folder.",
      ],
    },
  ],
  useCases: [
    "Windows users who need an SSH key for a hosting panel or GitHub without using a terminal.",
    "Developers making RSA or EC keys to test token signing.",
    "Students seeing what a private and a public key actually look like.",
    "Teams that need the same key as PEM for one service and as a JWK for another.",
  ],
  faq: [
    {
      question: "How do I generate an SSH key online safely?",
      answer:
        "Use a tool that creates the key in your browser, as this one does, instead of on a server. Save the private key at once, add a passphrase with ssh-keygen -p, and share only the .pub file.",
    },
    {
      question: "Which file do I give to the server?",
      answer:
        "The public key, whose file name ends in .pub. It is a single line that starts with ssh-ed25519, ssh-rsa or ecdsa-sha2. Never send the private key to anyone.",
    },
    {
      question: "Why does ssh say my key has bad permissions?",
      answer:
        "The private key file can be read by other users on your computer. On macOS or Linux run chmod 600 on the file and try again.",
    },
    {
      question: "Can I get the private key back later?",
      answer:
        "No. It isn't stored anywhere. If you leave the page without saving it, generate a new pair.",
    },
    {
      question: "Does it add a passphrase?",
      answer:
        "No, the files are saved without one. To add a passphrase to an OpenSSH key, run ssh-keygen -p -f followed by the path of the private key.",
    },
  ],
});
