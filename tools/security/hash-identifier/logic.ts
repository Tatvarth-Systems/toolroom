export type Likelihood = "certain" | "likely" | "possible";

export type Candidate = {
  name: string;
  likelihood: Likelihood;
  /** Why it fits and where it is used. */
  note: string;
  /** What the hash is good for: guarding passwords, or only checking data. */
  use: "password" | "checksum" | "other";
};

export type Identified = {
  text: string;
  candidates: Candidate[];
  /** Said instead of candidates when the text isn't a hash. */
  notHash?: string;
};

type Rule = {
  pattern: RegExp;
  name: string;
  note: string;
  use: Candidate["use"];
};

/** Formats that name themselves, so there is no doubt. The first that fits wins. */
const NAMED: readonly Rule[] = [
  {
    pattern: /^\$wp\$2y\$\d\d\$[./A-Za-z\d]{53}$/,
    name: "WordPress (bcrypt)",
    note: "WordPress 6.8 and later. The password is hashed with SHA-384 before bcrypt.",
    use: "password",
  },
  {
    pattern: /^\$2[abxy]?\$\d\d\$[./A-Za-z\d]{53}$/,
    name: "bcrypt",
    note: "Used by PHP, Laravel, Ruby on Rails, Apache and many others. The number after the second $ is the cost.",
    use: "password",
  },
  {
    pattern: /^\$argon2(?:id|i|d)\$(?:v=\d+\$)?m=\d+,t=\d+,p=\d+\$/,
    name: "Argon2",
    note: "The current first choice for passwords. m is the memory in KiB, t the passes and p the lanes.",
    use: "password",
  },
  {
    pattern: /^\$scrypt\$|^\$7\$|^SCRYPT:|^scrypt:\d+:\d+:\d+\$/,
    name: "scrypt",
    note: "A password hash that needs a lot of memory. The numbers are its settings.",
    use: "password",
  },
  {
    pattern: /^\$y\$/,
    name: "yescrypt",
    note: "Account passwords of newer Linux systems. Fedora has used it by default since version 35.",
    use: "password",
  },
  {
    pattern: /^\$6\$/,
    name: "SHA-512 crypt",
    note: "Linux account passwords, as found in /etc/shadow.",
    use: "password",
  },
  {
    pattern: /^\$5\$/,
    name: "SHA-256 crypt",
    note: "Linux account passwords. Less common than the SHA-512 kind.",
    use: "password",
  },
  {
    pattern: /^\$apr1\$/,
    name: "Apache MD5 (apr1)",
    note: "The usual format of .htpasswd files. Weak today.",
    use: "password",
  },
  {
    pattern: /^\$1\$/,
    name: "MD5 crypt",
    note: "Account passwords of old Unix systems and routers. Weak today.",
    use: "password",
  },
  {
    pattern: /^\$[PH]\$[./A-Za-z\d]{31}$/,
    name: "phpass",
    note: "WordPress before 6.8, phpBB and other older PHP software.",
    use: "password",
  },
  {
    pattern: /^\$S\$[./A-Za-z\d]{52}$/,
    name: "Drupal 7",
    note: "A phpass variant that uses SHA-512.",
    use: "password",
  },
  {
    pattern: /^(?:pbkdf2_sha(?:1|256)|django_[a-z\d]+)\$\d+\$/,
    name: "Django PBKDF2",
    note: "The default of the Django framework. The first number is how many rounds were used.",
    use: "password",
  },
  {
    pattern: /^(?:pbkdf2:sha\d+(?::\d+)?\$|\$pbkdf2(?:-sha\d+)?\$)/,
    name: "PBKDF2",
    note: "Used by Python's Werkzeug, Flask and Passlib.",
    use: "password",
  },
  {
    pattern: /^SCRAM-SHA-256\$\d+:/,
    name: "PostgreSQL SCRAM-SHA-256",
    note: "The default for database users since PostgreSQL 14.",
    use: "password",
  },
  {
    pattern: /^md5[a-f\d]{32}$/,
    name: "PostgreSQL MD5",
    note: "Database users of older PostgreSQL versions. The user name is hashed along with the password.",
    use: "password",
  },
  {
    pattern: /^\*[A-F\d]{40}$/i,
    name: "MySQL 4.1+",
    note: "The mysql_native_password format of MySQL and MariaDB. SHA-1 applied twice, without salt.",
    use: "password",
  },
  {
    pattern: /^\{SSHA(?:256|384|512)?\}/,
    name: "Salted SHA for LDAP",
    note: "OpenLDAP and Dovecot. The salt is stored at the end of the Base64 text.",
    use: "password",
  },
  {
    pattern: /^\{(?:SHA|SHA256|SHA512|MD5|SMD5)\}/,
    name: "LDAP hash",
    note: "The method is named in the brackets. Without salt, equal passwords look equal.",
    use: "password",
  },
  {
    pattern: /^0x0[12]00[a-f\d]{40,}$/i,
    name: "Microsoft SQL Server",
    note: "Logins of SQL Server. 0x0200 marks SHA-512, 0x0100 the older SHA-1.",
    use: "password",
  },
  {
    pattern: /^sha(?:1|256|384|512)-[\w+/]+={0,2}$/,
    name: "Subresource Integrity",
    note: "Checks that a script or style sheet wasn't changed. Also used in package lock files.",
    use: "checksum",
  },
  {
    pattern: /^(?:sha256:[a-f\d]{64}|sha512:[a-f\d]{128})$/i,
    name: "Content digest",
    note: "Names a container image or a download by its contents.",
    use: "checksum",
  },
];

/** What a hexadecimal text of some length may be, the most common first. */
const BY_HEX_LENGTH: Readonly<Record<number, readonly Candidate[]>> = {
  8: [
    {
      name: "CRC-32",
      likelihood: "likely",
      note: "A checksum against accidental damage, for example in ZIP files. Not a cryptographic hash.",
      use: "checksum",
    },
    {
      name: "Adler-32",
      likelihood: "possible",
      note: "A similar checksum, used inside zlib data.",
      use: "checksum",
    },
  ],
  16: [
    {
      name: "MySQL before 4.1",
      likelihood: "possible",
      note: "The OLD_PASSWORD() format. Broken long ago.",
      use: "password",
    },
    {
      name: "CRC-64 or xxHash64",
      likelihood: "possible",
      note: "Fast checksums for data, not for security.",
      use: "checksum",
    },
  ],
  32: [
    {
      name: "MD5",
      likelihood: "likely",
      note: "By far the most common hash of 32 characters. Used for file checksums and, in old software, for passwords.",
      use: "checksum",
    },
    {
      name: "NTLM",
      likelihood: "possible",
      note: "Windows account passwords. Think of this first if it came from a Windows system.",
      use: "password",
    },
    {
      name: "MD4 or a shortened hash",
      likelihood: "possible",
      note: "Rare, or the first half of a longer hash.",
      use: "other",
    },
  ],
  40: [
    {
      name: "SHA-1",
      likelihood: "likely",
      note: "Git commits, older file checksums and certificate fingerprints.",
      use: "checksum",
    },
    {
      name: "RIPEMD-160",
      likelihood: "possible",
      note: "Rare, mostly around Bitcoin addresses and old PGP keys.",
      use: "checksum",
    },
  ],
  56: [
    {
      name: "SHA-224 or SHA3-224",
      likelihood: "likely",
      note: "Shorter versions of SHA-2 and SHA-3. Seldom used.",
      use: "checksum",
    },
  ],
  64: [
    {
      name: "SHA-256",
      likelihood: "likely",
      note: "The usual choice for file checksums, certificates and Bitcoin.",
      use: "checksum",
    },
    {
      name: "SHA3-256, BLAKE2s or BLAKE3",
      likelihood: "possible",
      note: "Newer functions with the same length. They can't be told apart by looks.",
      use: "checksum",
    },
    {
      name: "HMAC-SHA-256",
      likelihood: "possible",
      note: "A signature made with a secret key, common for webhooks and APIs.",
      use: "other",
    },
  ],
  96: [
    {
      name: "SHA-384",
      likelihood: "likely",
      note: "A shortened SHA-512, used in certificates.",
      use: "checksum",
    },
    {
      name: "SHA3-384",
      likelihood: "possible",
      note: "The SHA-3 function of the same length.",
      use: "checksum",
    },
  ],
  128: [
    {
      name: "SHA-512",
      likelihood: "likely",
      note: "File checksums and signatures.",
      use: "checksum",
    },
    {
      name: "SHA3-512, BLAKE2b or Whirlpool",
      likelihood: "possible",
      note: "Other functions with the same length.",
      use: "checksum",
    },
  ],
};

/** Hash that a number of raw bytes most likely comes from. */
const BY_BYTES: Readonly<Record<number, string>> = {
  16: "MD5",
  20: "SHA-1",
  32: "SHA-256",
  48: "SHA-384",
  64: "SHA-512",
};

/** Recognises things that are often taken for hashes. */
const readLookAlike = (text: string): string | undefined => {
  if (/^eyJ[\w-]+\.[\w-]+\.[\w-]*$/.test(text))
    return "This is a JSON Web Token. It is encoded, not hashed, so its contents can be read.";
  if (/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(text))
    return "This is a UUID, an identifier rather than a hash.";
  if (/^-----BEGIN /.test(text)) return "This is a key or a certificate.";
  if (/^ssh-(?:rsa|ed25519)\s/.test(text)) return "This is an SSH public key.";
  if (/^(?:gh[pousr]_|github_pat_|AKIA|sk-|xox[abprs]-)/.test(text))
    return "This looks like an API key or access token. If you found it in public, it should be revoked.";
  return undefined;
};

/** Counts the bytes that a Base64 text stands for, or gives 0 when it isn't Base64. */
const base64Bytes = (text: string): number =>
  /^[A-Za-z\d+/]+={0,2}$/.test(text) && text.length % 4 === 0
    ? (text.length / 4) * 3 - (text.match(/=/g)?.length ?? 0)
    : 0;

/** Says what kind of hash a text most likely is, and why. */
export const identify = (input: string): Identified => {
  // Drops the user name of htpasswd and shadow lines, and the file name of checksum lines.
  const text = input
    .trim()
    .replace(
      /^(?![a-f\d]{32}|(?:md5|sha\d+):)[\w.@-]+:(?=[${*]|(?:[a-f\d]{32}|[a-f\d]{40}|[a-f\d]{56}|[a-f\d]{64}|[a-f\d]{96}|[a-f\d]{128})$)/i,
      "",
    )
    .replace(/^(\$[^:\s]+):.*$/, "$1")
    .replace(/^([a-f\d]{32,128})\s+\*?\S.*$/i, "$1");
  const lookAlike = readLookAlike(text);
  if (lookAlike) return { text, candidates: [], notHash: lookAlike };
  const named = NAMED.find(({ pattern }) => pattern.test(text));
  if (named)
    return {
      text,
      candidates: [
        {
          name: named.name,
          note: named.note,
          use: named.use,
          likelihood: "certain",
        },
      ],
    };
  if (/^(?:0x)?[a-f\d]+$/i.test(text)) {
    const hex = text.replace(/^0x/i, "");
    const candidates = BY_HEX_LENGTH[hex.length];
    // A short run of digits only is far more likely to be a plain number.
    if (candidates && !(hex.length <= 16 && /^\d+$/.test(hex)))
      return { text, candidates: [...candidates] };
    return {
      text,
      candidates: [],
      notHash: /^\d+$/.test(hex)
        ? "This looks like a plain number."
        : `This has ${hex.length} hexadecimal digits, and no common hash has that length. Part of it may be missing.`,
    };
  }
  const bytes = base64Bytes(text);
  // Ordinary words can look like Base64, so only accept text with the mix a hash has.
  if (BY_BYTES[bytes] && /\d/.test(text) && /[A-Z]/.test(text))
    return {
      text,
      candidates: [
        {
          name: `${BY_BYTES[bytes]}, written in Base64`,
          likelihood: "possible",
          note: `It stands for ${bytes} bytes, the length of ${BY_BYTES[bytes]}. Any random key of ${bytes} bytes looks the same.`,
          use: "checksum",
        },
      ],
    };
  if (/^[./A-Za-z\d]{13}$/.test(text) && /\d|[./]/.test(text))
    return {
      text,
      candidates: [
        {
          name: "DES crypt",
          likelihood: "possible",
          note: "Passwords of very old Unix systems. Only the first 8 characters count.",
          use: "password",
        },
      ],
    };
  return {
    text,
    candidates: [],
    notHash:
      "This doesn't look like a common hash. Check that you copied all of it, without quotes or spaces.",
  };
};

/** Most lines looked at in one go. */
export const MOST_LINES = 100;

/** Identifies one hash per line. */
export const identifyAll = (input: string): Identified[] =>
  input
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .slice(0, MOST_LINES)
    .map(identify);

/** Example lines to try the tool with. */
export const SAMPLE = [
  "8743b52063cd84097a65d1633f5c74f5",
  "$2a$05$MBCzKhG1KhezLh.0LRa0Kuw12nLJtpHy6DIaU.JAnqJUDYspHC.Ou",
  "$6$72820166$U4DVzpcYxgw7MVVDGGvB2/H5lRistD5.Ah4upwENR5UtffLR4X4SxSzfREv8z6wVl0jRFX40/KnYVvK4829kD1",
  "b89eaac7e61417341b710b727768294d0e6a277b",
].join("\n");
