import { b, c, i, type Article } from "./types";
import { screenReaderTestingWebviewVi } from "./screen-reader-testing-webview.vi";

export const screenReaderTestingWebview: Article = {
  slug: "screen-reader-testing-webview",
  title: "Testing a WebView with TalkBack and VoiceOver: what surprised me",
  description:
    "I spent several weeks making a web portal work with screen readers inside a WebView. I expected one web page, tested twice. It turned out to be two different problems.",
  date: "2026-12-21",
  language: "en",
  published: true,
  vi: screenReaderTestingWebviewVi,
  blocks: [
    {
      type: "paragraph",
      content: [
        "I spent several weeks making a web portal work with screen readers. The portal does not run in a browser. It runs inside a WebView in a mobile app for blind and low-vision users, so it has to work with ",
        b("VoiceOver on iPhone"),
        " and ",
        b("TalkBack on Android"),
        ".",
      ],
    },
    {
      type: "paragraph",
      content: [
        "I expected \"one web page, tested twice\". It turned out to be two different problems. This is what I learned.",
      ],
    },

    { type: "heading", level: 2, text: "1. Shrink the checklist, and write down why" },
    {
      type: "paragraph",
      content: [
        "We started with a 28-item checklist for web pages shown inside an app with a screen reader. Running all 28 items would waste time, so I checked each one against the real product and sorted it into four groups:",
      ],
    },
    {
      type: "table",
      caption: "How the 28 checklist items were sorted into four groups",
      headers: ["Group", "Count", "Example and reason"],
      rows: [
        [
          ["Out of scope"],
          ["3"],
          ["Voice and pronunciation. VoiceOver and TalkBack use the system voice, and production had one language only."],
        ],
        [["Does not apply"], ["2"], ["Dialogs over the page. The portal has no pop-ups."]],
        [
          ["Dropped"],
          ["3"],
          [
            "\"Two-finger double tap to play\" (the normal double tap already works), and large-text support (the portal has its own text-size setting).",
          ],
        ],
        [["Applies"], ["20"], ["Each gets an owner (app side or web side), a due date and a test result."]],
      ],
    },
    {
      type: "paragraph",
      content: [
        "The most useful habit was writing down ",
        i("why"),
        " an item was dropped. Later, \"we decided this on purpose\" is worth much more than a silent skip.",
      ],
    },

    { type: "heading", level: 2, text: "2. The two platforms focus differently" },
    { type: "paragraph", content: ["This surprised me most. The same page behaves differently:"] },
    {
      type: "list",
      items: [
        [b("iPhone:"), " VoiceOver lands on the text itself, at one exact spot."],
        [
          b("Android:"),
          " TalkBack often lands on the box ",
          i("around"),
          " the element first. It can also focus the outer WebView frame, which iPhone did not do.",
        ],
      ],
    },
    {
      type: "paragraph",
      content: [
        "So a fix that looked right on one phone could leave a silent stop or an extra stop on the other. I stopped treating a pass on one platform as proof for the other.",
      ],
    },

    { type: "heading", level: 2, text: "3. Three problems and what fixed them" },
    {
      type: "paragraph",
      content: [
        b("The first thing the user hears."),
        " The page should open on one clear action (\"Read this screen\"), not on a header or a back button. On iPhone, VoiceOver sometimes stopped on other items first.",
      ],
    },
    {
      type: "paragraph",
      content: [
        "The fix was a short ",
        i("focus gate"),
        ". For a moment after the page loads, the other regions are marked ",
        c("inert"),
        " and ",
        c("aria-hidden"),
        ". About 400 ms later they are released, and the header and back button are recreated.",
      ],
    },
    {
      type: "paragraph",
      content: [
        "Timing matters here. VoiceOver keeps the swipe order it builds when it first lands. A longer gate (800 ms) released too late, so Back never joined the swipe order. The margin is small and I tested it on one iPhone only, so I treat it as a known limit, not a solved problem.",
      ],
    },
    {
      type: "paragraph",
      content: [
        b("A silent frame."),
        " After pressing a button on one screen, the screen reader said nothing. The cause was our own page: it rebuilt the whole view on every route change. Keeping the same view when only the month changed fixed it.",
      ],
    },
    {
      type: "paragraph",
      content: [
        b("Form errors on Android."),
        " An error in a field that already had focus was not announced. Keeping focus in the field and announcing the error as a new assertive message fixed it, including when the user presses the keyboard's action key.",
      ],
    },
    {
      type: "paragraph",
      content: [
        "One case still fails. If the user touches the Save button with a finger while the cursor is still in the field, the error shows but TalkBack does not read it. I tried four fixes and could not verify any of them, so I removed them. I would rather ship a documented limit than a hack I cannot prove.",
      ],
    },

    { type: "heading", level: 2, text: "4. Very long text: 25,000 characters" },
    {
      type: "paragraph",
      content: [
        "A very long notice (about 25,000 characters) was never read aloud on Android. The user only saw an error.",
      ],
    },
    {
      type: "paragraph",
      content: [
        "The read-aloud service accepts a limited number of sentences per call and a limited time per piece. Our page sent too many tiny \"sentences\", because every line break counted as one.",
      ],
    },
    { type: "paragraph", content: ["What helped:"] },
    {
      type: "list",
      items: [
        ["Stop treating a new line as a sentence break."],
        [
          "Merge text into pieces of about 1,000 characters. Make the first piece short (200–300 characters) so sound starts sooner.",
        ],
        [
          "Prepare the next piece while the current one plays. We measured 6–7 seconds of silence between pieces before this change.",
        ],
        [
          "Add a small pause at line breaks, and keep closing brackets with their sentence so nothing is read out as a symbol.",
        ],
      ],
    },
    {
      type: "paragraph",
      content: [
        "A test notice went from thousands of fragments to 27 pieces. A long terms page went from about 107 pieces to about 11. I retested it in the app and it reads correctly.",
      ],
    },

    { type: "heading", level: 2, text: "5. Test with real data" },
    {
      type: "paragraph",
      content: ["Sample data hides problems. Checking 20 screens with real data found three things:"],
    },
    {
      type: "list",
      items: [
        ["\"No data\" cases that sample data never showed."],
        ["Menu numbering that skipped items when some entries were hidden."],
        ["An end-of-screen line that sat in a different place on different pages."],
      ],
    },
    {
      type: "paragraph",
      content: [
        "The fix for the menu was to number items by what is actually shown, and to read the count (\"There are 5 menu items\"). That lets a listener understand the screen by ear alone.",
      ],
    },

    { type: "heading", level: 2, text: "6. What I would do differently" },
    {
      type: "list",
      items: [
        [
          b("Test on Android earlier and more."),
          " Most surprises came from Android focus behaviour, and fixing them late cost more than testing early would have.",
        ],
        [
          b("Test on more than one iPhone"),
          ", because timing-based fixes can behave differently on other devices.",
        ],
        [b("Write down accepted limits as I go"), ", with the reason."],
      ],
    },

    { type: "heading", level: 2, text: "Takeaways" },
    {
      type: "list",
      ordered: true,
      items: [
        ["Shrink a generic checklist to what really applies, and record why."],
        ["Never assume iPhone and Android agree. Test each on its own."],
        ["Control the first focus on purpose. Do not leave it to the platform."],
        ["Long text needs chunking and prefetching, not only a limit."],
        ["Use real data, and keep a list of limits you have not fixed."],
      ],
    },
  ],
};
