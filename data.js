/* OptOut Helper data. Everything here is static and ships with the page.
   Each site entry was checked on CHECKED_ON; see README "How the links were verified". */
(function () {
  "use strict";

  var CHECKED_ON = "Dec 5, 2026";

  /* Search link builders. n = {first, last, city, state (USPS), stateName}
     Slug helpers keep letters, digits and apostrophes/hyphens only. */
  function slug(s, cap) {
    var parts = String(s || "").trim().replace(/[^A-Za-z0-9'\- ]/g, "").split(/\s+/).filter(Boolean);
    if (cap) parts = parts.map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); });
    else parts = parts.map(function (p) { return p.toLowerCase(); });
    return parts.join("-").replace(/'/g, "");
  }
  function q(o) {
    return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(o[k]);
    }).join("&");
  }
  var full = function (n) { return n.first + " " + n.last; };

  var SITES = [
    {
      id: "spokeo", name: "Spokeo", owner: "Spokeo, Inc.",
      optOut: "https://www.spokeo.com/optout",
      search: function (n) {
        var u = "https://www.spokeo.com/" + slug(full(n), true) + "/" + n.stateName.replace(/ /g, "-");
        return n.city ? u + "/" + slug(n.city, true) : u;
      },
      time: "24-48 hours",
      asks: ["The URL of each listing", "An email address (for the confirmation link)", "A CAPTCHA"],
      steps: [
        "Search for yourself on Spokeo and open each listing that is you.",
        "Copy the listing URL from the address bar.",
        "Paste it into the opt-out form, add your email, and pass the human check.",
        "Open the confirmation email and click the link. Repeat for every listing."
      ],
      tips: [
        "Every listing has to be submitted separately, and each needs its own email confirmation.",
        "Spokeo may refuse requests it thinks are automated (\"we must limit the frequency of automated privacy requests\"). Submit by hand from your own browser and normal connection, and avoid VPNs and bots.",
        "If the form keeps failing, Spokeo Customer Care (spokeo.com/contact) can help, or send the letter below.",
        "Spokeo's opt-out does not cover ThatsThem (a separate site and form, below)."
      ],
      status: "ok",
      verified: "Page loads in a headless browser. Steps and timing from Spokeo's opt-out page and Help Center, as read by Data Broker Files (Oct-Nov 2026)."
    },
    {
      id: "whitepages", name: "Whitepages", owner: "Whitepages, Inc.",
      optOut: "https://www.whitepages.com/suppression-requests",
      search: function (n) {
        return "https://www.whitepages.com/name/" + slug(full(n), true) + "/" + (n.city ? slug(n.city, true) + "-" : "") + n.state;
      },
      time: "Up to 15 days (California opt-outs)",
      asks: ["The URL of your Whitepages listing", "A phone number you can answer (automated call with a 4-digit code)"],
      steps: [
        "Find your listing on whitepages.com and copy its URL.",
        "Paste the URL into the suppression form (it runs 5 steps).",
        "Enter a phone number, answer the automated call, and type the 4-digit code.",
        "Confirm, then check back later that the listing is gone."
      ],
      tips: [
        "No account or purchase is needed.",
        "California residents who don't want to give a phone number can use the online form or email option on Whitepages' Consumer Privacy Rights page."
      ],
      status: "ok",
      verified: "Opt-out page loads in a headless browser. Search pages block automated checks (HTTP 403). Steps from Whitepages' help article and privacy page, as read by Data Broker Files (Oct-Nov 2026)."
    },
    {
      id: "beenverified", name: "BeenVerified", owner: "BeenVerified, LLC",
      optOut: "https://www.beenverified.com/svc/optout/search/optouts",
      search: function (n) {
        return "https://www.beenverified.com/people/?" + q({ fname: n.first, lname: n.last, state: n.state, city: n.city });
      },
      time: "About 24 hours after you confirm",
      asks: ["Your name and location (to find the record)", "An email address (for the verification link)"],
      steps: [
        "Search for your record on the opt-out page and select the one that is you.",
        "Enter your email address.",
        "Click the verification link BeenVerified emails you."
      ],
      tips: [
        "No membership or payment is needed.",
        "The online tool removes one record per request. For more than one, contact BeenVerified (its privacy policy lists email, phone and mail options).",
        "BeenVerified's sister site PeopleLooker has its own copy of the opt-out page, so check it too."
      ],
      status: "blocked",
      verified: "Blocks automated checks (HTTP 403). The URL and steps come from BeenVerified's site menu and policy, as read by Data Broker Files (Oct 2026)."
    },
    {
      id: "truepeoplesearch", name: "TruePeopleSearch", owner: "Free Data Services, LLC",
      optOut: "https://www.truepeoplesearch.com/removal",
      search: function (n) {
        return "https://www.truepeoplesearch.com/results?" + q({ name: full(n), citystatezip: n.city ? n.city + ", " + n.state : n.state });
      },
      time: "3 days",
      asks: ["Your name", "An email address", "CAPTCHAs"],
      steps: [
        "Enter your name and email and solve the captcha.",
        "Click the link emailed to you within 24 hours.",
        "Find your record in the removal tool and submit it for removal.",
        "Wait up to 3 days, then search again to confirm."
      ],
      tips: [
        "The emailed link expires after 24 hours. Request a new one if you miss it.",
        "Expect several captchas.",
        "If a request is denied or the record comes back, send the letter below with the listing URL."
      ],
      status: "blocked",
      verified: "Blocks automated checks (HTTP 403 / challenge page). Steps and timing from TruePeopleSearch's removal page, as read by Data Broker Files (Oct 31, 2026)."
    },
    {
      id: "fastpeoplesearch", name: "FastPeopleSearch", owner: "Mississippi Tornado Alley, LLC",
      optOut: "https://www.fastpeoplesearch.com/optout",
      search: function (n) {
        return "https://www.fastpeoplesearch.com/name/" + slug(full(n)) + "_" + (n.city ? slug(n.city) + "-" : "") + n.state.toLowerCase();
      },
      time: "3 days",
      asks: ["First and last name", "An email address", "A CAPTCHA"],
      steps: [
        "Choose whether you are the subject or an authorized agent, then enter your name and email and pass the CAPTCHA.",
        "Click the emailed link within 24 hours.",
        "Fill in the form so it matches the record you want removed.",
        "Allow 3 days, then search again."
      ],
      tips: [
        "The operator's California registry filing says an opt-out on any of its ten sites \"will apply across all sites\" (this includes USPhoneBook). Verify each one anyway.",
        "The info you enter must match the record or it can't be found."
      ],
      status: "ok",
      verified: "Opt-out page loads in a headless browser (Dec 5, 2026); search pages sit behind Cloudflare. Steps from FastPeopleSearch's page, as read by Data Broker Files (Oct-Nov 2026)."
    },
    {
      id: "intelius", name: "Intelius (PeopleConnect suite)", owner: "PeopleConnect, Inc.",
      optOut: "https://suppression.peopleconnect.us/login",
      search: function (n) { return "https://www.intelius.com/people-search/" + slug(full(n), true) + "/"; },
      time: "No time published. Recheck in a few days",
      asks: ["Email address", "Date of birth (cannot be changed once set)", "Legal name, plus any former names", "A phone number or email shown in the report, to verify with a code"],
      steps: [
        "Enter your email and accept the terms. Click the emailed link within 15 minutes.",
        "Enter your date of birth and legal name (add former names).",
        "Pick the background report that matches you.",
        "Verify a phone number or email from that report with a one-time code.",
        "Set Desired Behavior to \"Suppressed\" and save. Repeat for each report."
      ],
      tips: [
        "One request covers Intelius, Instant Checkmate, TruthFinder and US Search. Classmates.com (same owner) is excluded.",
        "Check your date of birth twice. The tool won't let you change it.",
        "If no contact on the report is usable, email privacy@peopleconnect.us with the subject \"Unverified match suppression request\" and the record ID.",
        "You never need to buy a report to opt out."
      ],
      status: "ok",
      verified: "Opt-out page loads in a headless browser, and intelius.com/opt-out redirects to it. Steps from the Suppression Center and PeopleConnect's terms, as read by independent guides (Nov 2026)."
    },
    {
      id: "instantcheckmate", name: "Instant Checkmate", owner: "PeopleConnect, Inc.",
      optOut: "https://www.instantcheckmate.com/opt-out/",
      search: function (n) { return "https://www.instantcheckmate.com/people/" + slug(full(n)) + "/"; },
      time: "Same as Intelius (no time published)",
      asks: ["Same as the Intelius / PeopleConnect suppression request"],
      steps: [
        "The opt-out link redirects to the PeopleConnect Suppression Center.",
        "If you already suppressed your report there, search here to confirm it's gone.",
        "Otherwise follow the Intelius steps above."
      ],
      tips: ["Covered by the same Suppression Center request as Intelius and TruthFinder, so don't redo the whole flow."],
      status: "ok",
      verified: "instantcheckmate.com/opt-out redirects to the PeopleConnect Suppression Center (checked in a headless browser, Dec 5, 2026)."
    },
    {
      id: "truthfinder", name: "TruthFinder", owner: "PeopleConnect, Inc.",
      optOut: "https://www.truthfinder.com/opt-out/",
      search: function (n) {
        return "https://www.truthfinder.com/results/?" + q({ firstName: n.first, lastName: n.last, state: n.state, city: n.city });
      },
      time: "Same as Intelius (no time published)",
      asks: ["Same as the Intelius / PeopleConnect suppression request"],
      steps: [
        "The opt-out link redirects to the PeopleConnect Suppression Center.",
        "If you already suppressed your report there, search here to confirm it's gone.",
        "Otherwise follow the Intelius steps above."
      ],
      tips: ["Covered by the same Suppression Center request as Intelius and Instant Checkmate."],
      status: "ok",
      verified: "truthfinder.com/opt-out redirects to the PeopleConnect Suppression Center (checked in a headless browser, Dec 5, 2026)."
    },
    {
      id: "radaris", name: "Radaris", owner: "Radaris",
      optOut: "https://radaris.com/control-privacy",
      search: function (n) { return "https://radaris.com/p/" + slug(n.first, true) + "/" + slug(n.last, true) + "/"; },
      time: "Not published",
      asks: ["Whatever information you identify on the \"Remove My Info\" page (it may ask for more to confirm it's you)"],
      steps: [
        "Open the Remove My Info page.",
        "If it shows a form, identify the information you want removed and follow the prompts.",
        "If it shows a court notice instead, there is nothing to submit. Check back later, and use Google's removal tools for stale results."
      ],
      tips: [
        "Status is uncertain. In Sept-Oct 2026 several guides reported radaris.com showing only a New Jersey court-transfer notice (Atlas Data Privacy Corp. v. Radaris.com), with no profiles or form. A guide read in a browser on Nov 29, 2026 described a working Remove My Info page. Check the page yourself first.",
        "Radaris says it does not accept removal requests by fax or postal mail.",
        "Don't email IDs or personal details to old @radaris.com addresses."
      ],
      status: "unstable",
      verified: "Blocks automated checks (HTTP 403 / challenge page), so the live state couldn't be confirmed. Reports conflict, as described above."
    },
    {
      id: "mylife", name: "MyLife", owner: "InsightBridge LLC",
      optOut: "https://www.mylife.com/privacyrequest",
      search: null,
      time: "\"Within the legally required time frames\" (no day count)",
      asks: ["State", "First and last name", "City or ZIP code", "Email address", "Birth year", "A human check", "Optional: middle initial, maiden/alias name, profile URL"],
      steps: [
        "Search for your profile on mylife.com and copy its URL (optional but helpful).",
        "Open the opt-out form and fill in the required fields.",
        "Submit. MyLife says matching profiles \"will be permanently removed\" and emails a confirmation when it's done."
      ],
      tips: [
        "The form combines deletion and opt-out of sale.",
        "Birth year is required, and it helps MyLife find the right profile.",
        "The form names certain states. Residents of others may be handled at MyLife's discretion, so keep the letter below handy."
      ],
      status: "ok",
      verified: "Opt-out form loads in a headless browser (\"MyLife Opt-Out Form\", Dec 5, 2026). Fields from the form, as read by Data Broker Files (Oct 31, 2026)."
    },
    {
      id: "peoplefinders", name: "PeopleFinders", owner: "PeopleFinders",
      optOut: "https://www.peoplefinders.com/opt-out",
      search: function (n) { return "https://www.peoplefinders.com/people/" + slug(full(n)) + "/" + n.state.toLowerCase() + (n.city ? "/" + slug(n.city) : ""); },
      time: "3 days",
      asks: ["Your name and an email address", "A security check", "Name, street address, city and state matching the record"],
      steps: [
        "Enter your name and email on the opt-out page and pass the security check.",
        "Click the emailed link within 24 hours.",
        "Fill in the suppression form so it matches the record you want removed.",
        "Allow 3 days, then search again."
      ],
      tips: [
        "PeopleFinders says it does not accept opt-outs by email, fax or mail. Its Do Not Sell page also lists a phone line: (877) 551-9688.",
        "It warns records may reappear as new public records arrive and suggests refreshing your opt-out periodically."
      ],
      status: "blocked",
      verified: "Opt-out page blocks automated checks (HTTP 403 / challenge). Search pages load. Steps from PeopleFinders' opt-out and Do Not Sell pages, as read by Data Broker Files (Nov 9, 2026)."
    },
    {
      id: "usphonebook", name: "USPhoneBook", owner: "Mississippi Tornado Alley, LLC",
      optOut: "https://www.usphonebook.com/opt-out",
      search: null,
      time: "3 days",
      asks: ["Subject or authorized agent", "First and last name", "An email address", "A captcha"],
      steps: [
        "Enter your name and email and solve the captcha.",
        "Click the emailed link within 24 hours.",
        "Enter the information so it matches the record you want opted out.",
        "Allow 3 days for processing."
      ],
      tips: [
        "usphonebook.com/opt-out redirects to usphonebook.com/removal.",
        "USPhoneBook is a phone-number site: search your own number on it to see your listing.",
        "Same operator as FastPeopleSearch. The privacy notice lists 888-747-4095 for opt-out help."
      ],
      status: "ok",
      verified: "Opt-out link loads in a headless browser and redirects to /removal (Dec 5, 2026). Steps from the removal page, as read by Data Broker Files (Nov 9, 2026)."
    },
    {
      id: "thatsthem", name: "ThatsThem", owner: "Spokeo, Inc.",
      optOut: "https://thatsthem.com/optout",
      search: null,
      time: "Typically 72 hours",
      asks: ["Full name", "Street address", "City, state and ZIP", "Email", "Phone (all seven fields are marked required)"],
      steps: [
        "Open the opt-out form.",
        "Fill in all required fields, matching your listing.",
        "Submit and watch for the confirmation email."
      ],
      tips: [
        "ThatsThem is owned by Spokeo, but Spokeo's own opt-out does not cover it, so it needs its own request.",
        "The form wants a lot. Use details that already appear on your listing rather than giving the site anything new."
      ],
      status: "blocked",
      verified: "Blocks automated checks (HTTP 403 / browser check). Fields and timing from the opt-out page and Spokeo's privacy policy, as read by Data Broker Files (Nov 29, 2026)."
    },
    {
      id: "nuwber", name: "Nuwber", owner: "Nuwber Inc.",
      optOut: "https://nuwber.com/removal/link",
      search: null,
      time: "Up to 48 hours",
      asks: ["The URL of your listing", "An email address", "A reCAPTCHA"],
      steps: [
        "Find your listing on nuwber.com and copy its URL (it looks like nuwber.com/person/...).",
        "Paste it into the removal form and confirm it's your record.",
        "Enter your email and click the removal link Nuwber sends.",
        "Check later: a removed page returns a 410 error."
      ],
      tips: [
        "Each listing is removed individually.",
        "Status is shaky. The site went offline in Oct 2026 and later appeared behind a Cloudflare block page for some visitors. If it won't load, try again later.",
        "As a fallback, email support@nuwber.com (listed in California's data broker registry) with your name, addresses, phone numbers and listing URL. Keep a dated copy."
      ],
      status: "unstable",
      verified: "Blocks automated checks (HTTP 403 / Cloudflare). Form text taken from the page as returned by a search tool; site status per independent trackers (Oct-Nov 2026)."
    },
    {
      id: "searchpeoplefree", name: "SearchPeopleFree", owner: "Search People FREE",
      optOut: "https://www.searchpeoplefree.com/opt-out",
      search: function (n) { return "https://www.searchpeoplefree.com/find/" + slug(full(n)) + "/" + n.state.toLowerCase() + (n.city ? "/" + slug(n.city) : ""); },
      time: "3 days",
      asks: ["First and last name", "An email address", "A captcha"],
      steps: [
        "Enter your name and email, confirm the email is yours, solve the captcha, and click \"Begin removal process.\"",
        "Click the emailed link within 24 hours. It starts a 30-minute removal session.",
        "Search for yourself, open the matching record, and remove it.",
        "After 3 days, clear your browser cache and search again."
      ],
      tips: [
        "You get only 30 minutes in removal mode, so have your listings in mind first.",
        "If the form can't match your details to a record, nothing is removed. Enter them exactly as listed."
      ],
      status: "ok",
      verified: "Opt-out page loads in a headless browser and its steps were read on the page (Dec 5, 2026)."
    }
  ];

  /* Sites dropped because they could not be reached or have no working opt-out. */
  var UNAVAILABLE = [
    {
      name: "ClustrMaps",
      note: "clustrmaps.com and its opt-out page (clustrmaps.com/bl/opt-out) did not load when checked on Dec 5, 2026. Independent trackers saw the same in Oct-Nov 2026 (the domain pointed to a loopback address). If it comes back, submit one request per listing; if an old result still appears in Google, use the refresh tool below."
    }
  ];

  var STATES = {
    AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
    DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
    IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
    MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
    NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
    NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
    RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
    VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming"
  };

  /* Laws: only states whose citations were checked against the statute or an official source.
     `ask` is the sentence that goes into the letter. `days` is the response window, if verified. */
  var LAWS = {
    NV: {
      name: "Nevada (NRS 603A)",
      cite: "NRS 603A.345 and NRS 603A.346",
      source: "https://www.leg.state.nv.us/nrs/nrs-603a.html",
      scope: "opt out of sale",
      days: 60,
      ask: "Under Nevada law (NRS 603A.345 for website operators and NRS 603A.346 for data brokers), I am submitting a verified request directing you not to make any sale of any covered information you have collected, purchased, or will collect or purchase about me. Please also remove the listing(s) above from your site.",
      note: "Nevada's law covers opting out of the sale of covered information. It does not by itself force deletion, so the letter also asks for removal. Responses are due within 60 days (extendable by up to 30)."
    },
    CA: {
      name: "California (CCPA / Delete Act)",
      cite: "Cal. Civ. Code §§ 1798.105 and 1798.120; Delete Act, § 1798.99.80 et seq.",
      source: "https://consumer.drop.privacy.ca.gov/",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the California Consumer Privacy Act (Cal. Civ. Code §§ 1798.105 and 1798.120), I request that you delete the personal information you hold about me and that you stop selling or sharing it. If you are a registered data broker, this request is also made under the California Delete Act (Cal. Civ. Code § 1798.99.80 et seq.).",
      note: "California residents can also file one free request with every registered broker through the state's DROP platform. Registered brokers must process DROP requests at least every 45 days starting Aug 1, 2026."
    },
    VA: {
      name: "Virginia (VCDPA)",
      cite: "Va. Code § 59.1-577",
      source: "https://law.lis.virginia.gov/vacode/59.1-577/",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the Virginia Consumer Data Protection Act (Va. Code § 59.1-577), I request that you delete the personal data you hold about me and opt me out of any sale of my personal data.",
      note: "Controllers generally have 45 days to respond, with one 45-day extension."
    },
    CO: {
      name: "Colorado (CPA)",
      cite: "C.R.S. § 6-1-1306",
      source: "https://law.justia.com/codes/colorado/title-6/fair-trade-and-restraint-of-trade/article-1/part-13/section-6-1-1306/",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the Colorado Privacy Act (C.R.S. § 6-1-1306), I request that you delete the personal data you hold about me and opt me out of any sale of my personal data.",
      note: "Controllers generally have 45 days to respond, with one 45-day extension."
    },
    CT: {
      name: "Connecticut (CTDPA)",
      cite: "Conn. Gen. Stat. § 42-518",
      source: "https://www.cga.ct.gov/current/pub/chap_743jj.htm",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the Connecticut Data Privacy Act (Conn. Gen. Stat. § 42-518), I request that you delete the personal data you hold about me and opt me out of any sale of my personal data.",
      note: "Controllers generally have 45 days to respond, with one 45-day extension. You can appeal a denial."
    },
    TX: {
      name: "Texas (TDPSA)",
      cite: "Tex. Bus. & Com. Code § 541.051",
      source: "https://statutes.capitol.texas.gov/GetStatute.aspx?Code=BC&Value=541.051",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the Texas Data Privacy and Security Act (Tex. Bus. & Com. Code § 541.051), I request that you delete the personal data you hold about me and opt me out of any sale of my personal data.",
      note: "Controllers generally have 45 days to respond, with one 45-day extension."
    },
    OR: {
      name: "Oregon (OCPA)",
      cite: "ORS 646A.574",
      source: "https://law.justia.com/codes/oregon/volume-16/chapter-646a/section-646a-574/",
      scope: "delete and opt out",
      days: 45,
      ask: "Under the Oregon Consumer Privacy Act (ORS 646A.574), I request that you delete the personal data you hold about me and opt me out of any sale of my personal data.",
      note: "Controllers generally have 45 days to respond."
    }
  };

  window.OOH_DATA = { CHECKED_ON: CHECKED_ON, SITES: SITES, UNAVAILABLE: UNAVAILABLE, STATES: STATES, LAWS: LAWS,
    /* Contacts that were sourced. Anything else is left blank for the user to fill in. */
    EMAILS: { intelius: "privacy@peopleconnect.us", instantcheckmate: "privacy@peopleconnect.us", truthfinder: "privacy@peopleconnect.us", nuwber: "support@nuwber.com" },
    slug: slug };
})();
