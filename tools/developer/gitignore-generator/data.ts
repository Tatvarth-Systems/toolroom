export type Template = {
  group: "Languages and frameworks" | "Editors" | "Systems" | "Private files";
  name: string;
  rules: string;
};

/** Short templates for new projects, based on the public-domain collection at github.com/github/gitignore. */
export const TEMPLATES: readonly Template[] = [
  {
    group: "Private files",
    name: "Secrets",
    rules:
      ".env\n.env.*\n!.env.example\n*.pem\n*.key\n*.p12\n*.pfx\n*.jks\nid_rsa\nid_ed25519",
  },
  {
    group: "Languages and frameworks",
    name: "Node.js",
    rules:
      "node_modules/\ndist/\ncoverage/\n.cache/\n.eslintcache\n*.tsbuildinfo\n*.tgz\nlogs/\n*.log\n.pnpm-store/\n.yarn/*\n!.yarn/patches\n!.yarn/plugins\n!.yarn/releases\n!.yarn/sdks\n!.yarn/versions\n.pnp.*",
  },
  {
    group: "Languages and frameworks",
    name: "Next.js",
    rules:
      "node_modules/\n.next/\nout/\nbuild/\ncoverage/\n.vercel\n*.tsbuildinfo\nnext-env.d.ts\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*",
  },
  {
    group: "Languages and frameworks",
    name: "Python",
    rules:
      "__pycache__/\n*.py[cod]\n*.egg-info/\n.eggs/\nbuild/\ndist/\n.venv/\nvenv/\n.pytest_cache/\n.mypy_cache/\n.ruff_cache/\n.tox/\n.coverage\n.coverage.*\nhtmlcov/\n.ipynb_checkpoints/",
  },
  {
    group: "Languages and frameworks",
    name: "Django",
    rules:
      "__pycache__/\n*.py[cod]\n.venv/\nvenv/\n*.log\nlocal_settings.py\ndb.sqlite3\ndb.sqlite3-journal\n/media/\n/staticfiles/",
  },
  {
    group: "Languages and frameworks",
    name: "Java",
    rules:
      "*.class\n*.log\n*.jar\n!gradle/wrapper/gradle-wrapper.jar\n*.war\n*.ear\nhs_err_pid*\ntarget/\n.gradle/\nbuild/\nout/",
  },
  {
    group: "Languages and frameworks",
    name: "Go",
    rules:
      "*.exe\n*.dll\n*.so\n*.dylib\n*.test\n*.out\ncoverage.*\n*.coverprofile\ngo.work\ngo.work.sum",
  },
  {
    group: "Languages and frameworks",
    name: "Rust",
    rules: "debug/\ntarget/\n**/*.rs.bk\n*.pdb",
  },
  {
    group: "Languages and frameworks",
    name: "PHP and Laravel",
    rules:
      "/vendor/\nnode_modules/\n/public/build\n/public/hot\n/public/storage\n/storage/*.key\n.phpunit.result.cache\n.phpunit.cache/\nnpm-debug.log\nyarn-error.log",
  },
  {
    group: "Languages and frameworks",
    name: "WordPress",
    rules:
      "/wp-admin/\n/wp-includes/\n/wp-content/uploads/\n/wp-content/upgrade/\n/wp-content/cache/\nwp-config.php\n*.log\n*.sql",
  },
  {
    group: "Languages and frameworks",
    name: "Ruby on Rails",
    rules:
      "/.bundle\n/vendor/bundle\n/log/*\n/tmp/*\n!/log/.keep\n!/tmp/.keep\n/storage/*\n!/storage/.keep\n/public/assets\n/config/master.key\n/coverage/",
  },
  {
    group: "Languages and frameworks",
    name: "C# and .NET",
    rules:
      "[Bb]in/\n[Oo]bj/\n[Dd]ebug/\n[Rr]elease/\n.vs/\n*.user\n*.suo\n*.nupkg\n[Tt]est[Rr]esult*/\nartifacts/",
  },
  {
    group: "Languages and frameworks",
    name: "C and C++",
    rules:
      "*.o\n*.obj\n*.a\n*.lib\n*.so\n*.dylib\n*.dll\n*.exe\n*.out\n*.gch\n*.pch\nCMakeCache.txt\nCMakeFiles/\nbuild/",
  },
  {
    group: "Languages and frameworks",
    name: "Swift and Xcode",
    rules:
      "xcuserdata/\nDerivedData/\n.build/\nPods/\n*.ipa\n*.dSYM.zip\n*.dSYM\nCarthage/Build/",
  },
  {
    group: "Languages and frameworks",
    name: "Android",
    rules:
      ".gradle/\nbuild/\nlocal.properties\ncaptures/\n.externalNativeBuild/\n.cxx/\n*.apk\n*.aab\n*.jks\n*.keystore\noutput-metadata.json",
  },
  {
    group: "Languages and frameworks",
    name: "Flutter",
    rules:
      ".dart_tool/\n.packages\n.pub-cache/\n.pub/\nbuild/\n.flutter-plugins\n.flutter-plugins-dependencies\ncoverage/",
  },
  {
    group: "Languages and frameworks",
    name: "Unity",
    rules:
      "/[Ll]ibrary/\n/[Tt]emp/\n/[Oo]bj/\n/[Bb]uild/\n/[Bb]uilds/\n/[Ll]ogs/\n/[Uu]ser[Ss]ettings/\n*.csproj\n*.sln\n*.unitypackage\n*.apk",
  },
  {
    group: "Languages and frameworks",
    name: "Terraform",
    rules:
      ".terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\ncrash.*.log\n*.tfvars\n*.tfvars.json\noverride.tf\noverride.tf.json\n*_override.tf\n*_override.tf.json\n.terraformrc\nterraform.rc",
  },
  {
    group: "Editors",
    name: "VS Code",
    rules:
      ".vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n.history/\n*.vsix",
  },
  {
    group: "Editors",
    name: "JetBrains",
    rules: ".idea/\n*.iml\n*.iws\ncmake-build-*/",
  },
  {
    group: "Editors",
    name: "Vim",
    rules:
      "[._]*.s[a-v][a-z]\n[._]*.sw[a-p]\n[._]s[a-rt-v][a-z]\nSession.vim\n.netrwhist\n*~\ntags\n[._]*.un~",
  },
  {
    group: "Systems",
    name: "macOS",
    rules:
      ".DS_Store\n.AppleDouble\n.LSOverride\n._*\n.Spotlight-V100\n.Trashes",
  },
  {
    group: "Systems",
    name: "Windows",
    rules: "Thumbs.db\nehthumbs.db\n[Dd]esktop.ini\n$RECYCLE.BIN/\n*.lnk",
  },
  {
    group: "Systems",
    name: "Linux",
    rules: "*~\n.fuse_hidden*\n.directory\n.Trash-*\n.nfs*",
  },
];
