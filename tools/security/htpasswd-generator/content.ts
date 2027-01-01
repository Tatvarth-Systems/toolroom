import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type a user name and a password for each person. The dice button makes a random password.",
    "Pick the format that suits your server: bcrypt for Apache, SHA-512 crypt for nginx on Linux.",
    "Press Create the file and download it. Upload it to your server as .htpasswd, outside the public web folder.",
    "Choose Apache or nginx below and copy the configuration.",
    "Give each person their password now. It can't be read back from the file.",
  ],
  sections: [
    {
      heading: "Which format works where",
      paragraphs: [
        "Apache understands bcrypt on every system, and its manual calls bcrypt very secure. nginx is different. It has its own code only for Apache MD5 and a few plain SHA formats, and hands everything else to the `crypt()` function of the operating system. SHA-512 crypt is supported there on ordinary Linux distributions. bcrypt works only if the system's `crypt()` knows it, and small images such as Alpine may differ, so test it before you rely on it.",
        "If a login keeps failing with the right password, the format is the first suspect. Try Apache MD5, which both servers handle themselves. If that works, the server doesn't know the stronger format. Apache MD5 is weak today, so use it only with long random passwords.",
      ],
      table: {
        caption: "Formats on offer",
        head: ["Format", "Starts with", "Apache", "nginx"],
        rows: [
          ["bcrypt", "`$2y$`", "Yes", "Depends on the system"],
          ["SHA-512 crypt", "`$6$`", "On Linux", "On Linux"],
          ["Apache MD5", "`$apr1$`", "Yes", "Yes"],
        ],
      },
    },
    {
      heading: "Where to put the file",
      paragraphs: [
        "Keep it out of the folder your website is served from, for example in `/etc/nginx/` or `/etc/apache2/`. If it sits in the web folder, a small mistake in the configuration lets anybody download it and guess passwords at leisure. The web server has to be able to read it, and nobody else does. On a shared hosting account, a folder above `public_html` is a good place.",
        "In Apache the settings go in the `<Directory>` block of the site, or in an `.htaccess` file inside the folder you want to protect. In nginx they go in the site's `server` block. Check the configuration with `apachectl configtest` or `nginx -t`, then reload the server.",
      ],
    },
    {
      heading: "Only use it over HTTPS",
      paragraphs: [
        "With basic authentication the browser sends the user name and password with every single request, encoded but not encrypted. Over plain HTTP, anybody on the same network can read them. Over HTTPS they are protected like the rest of the page.",
        "It also has no log out button and no limit on wrong tries. That is fine for a test site or an internal tool. For customer accounts, use a real login.",
      ],
    },
    {
      heading: "Adding, changing and removing users",
      paragraphs: [
        "The file has one line per user: the name, a colon and the hash. To remove somebody, delete the line. To add people or set a new password, paste your current file under Add to a file I already have. Lines of other users and comments stay as they are.",
        "On the server, the command `htpasswd -B -C 10 /etc/apache2/.htpasswd asha` does the same for one user. Without `-C 10`, it works with a cost of 5, which is 32 times quicker to attack. It comes with the package `apache2-utils` on Debian and Ubuntu.",
      ],
    },
  ],
  useCases: [
    "Hiding a staging site from visitors and search engines.",
    "Protecting an admin page, a dashboard or a download folder.",
    "Giving a client access to a preview without building a login.",
    "Replacing old Apache MD5 entries with stronger ones.",
  ],
  faq: [
    {
      question: "Can I see the passwords in an .htpasswd file?",
      answer:
        "No. The file holds hashes, which can't be turned back. If somebody forgets their password, set a new one. To test a password against a line, use the password hash checker.",
    },
    {
      question: "Are the passwords I type sent to a server?",
      answer:
        "No. The hashes are made by your browser and the file is put together on your device. Nothing is stored, so download the file before you leave the page.",
    },
    {
      question: "Why do I get a 500 error or an endless login prompt?",
      answer:
        "A 500 error usually means that the server can't read the file. If the path is wrong, Apache answers with 500 and nginx with 403. A prompt that keeps coming back means that the password doesn't match, or the server doesn't know the format. The error log tells you which.",
    },
    {
      question: "Does the file have to be called .htpasswd?",
      answer:
        "No, any name works as long as the configuration points to it. The leading dot hides the file in normal listings, and Apache's standard configuration refuses to serve files that start with .ht.",
    },
  ],
});
