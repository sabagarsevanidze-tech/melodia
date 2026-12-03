/* Melodia — chat → lyrics → song.  Plain JS, no build step. */
(() => {
"use strict";

const C = window.MELODIA_CONFIG || {};
const DEMO = !C.SUPABASE_URL;
const FN = (name) => `${C.SUPABASE_URL}/functions/v1/api/${name}`;

// ───────────────────────── i18n ─────────────────────────
const T = {
  en: {
    tagline: "Write lyrics with AI, then turn them into real songs.",
    email: "Email", sendCode: "Send login code", code: "6-digit code from your email",
    verify: "Log in", or: "or", google: "Continue with Google", changeEmail: "Use another email",
    codeSent: "Check your email: open the login link we sent to", codeOr: "on this device. If the email shows a 6-digit code instead, enter it here:", newChat: "+ New song", chats: "Chats", library: "My songs",
    logout: "Log out", buy: "Buy credits", credits: "credits",
    emptyTitle: "Who is your song for?",
    pickOccasion: "Pick an occasion, or just tell me the story below.",
    emptyText: "Tell me who it's for and what happened: names, memories, little details. The more you share, the more personal the song. I'll write the lyrics right away.",
    s1: "Birthday song for my sister Ana, she loves dancing and chocolate", s2: "A love song for my wife, we met 10 years ago in Tbilisi", s3: "Funny song about my cat Lucy who steals socks", s4: "A thank-you song for my mom",
    placeholder: "Tell me your story…", hintFree: (n) => `Writing lyrics is free (${n} messages/day). Each song costs 1 credit.`,
    makeSong: "Make this song", copy: "Copy", copied: "Copied",
    genTitle: "Generate song", title: "Title", style: "Style (genre, mood, instruments)", lyrics: "Lyrics",
    instrumental: "Instrumental (no vocals)", voice: "Voice", any: "Any", male: "Male", female: "Female",
    cost: (c) => `Costs 1 credit · you have ${c}`, generate: "Generate", cancel: "Cancel",
    pending: "Composing…", ready: "Ready", failed: "Failed — credit refunded", download: "Download",
    gen2: "Usually 1–3 minutes. Feel free to keep chatting meanwhile.",
    writing: "Writing your lyrics…", readyToast: "Your song is ready!", readyNote: "You got 2 versions. Listen and pick your favourite, then share it.",
    genMsgs: ["Setting your words to music…", "Finding the melody…", "Adding the beat…", "The singer is warming up…", "Mixing the sound…", "Final touches…"],
    genHint: "We'll compose 2 versions of your song. You can change anything below first.",
    noCredits: "You're out of credits", buyTitle: "Get song credits", buyText: "1 credit = 1 generation (you get 2 versions of the song).",
    secure: "Secure checkout by Paddle. Prices in USD.", bought: "Payment received! Credits will appear in a few seconds.",
    limit: "You've reached today's free chat limit. Come back tomorrow.",
    err: "Oops, something went wrong. Please try once more.", busy: "The studio is a bit busy right now. Try again in a minute, your credit is back.",
    noSongs: "No songs yet. Write one in the chat!", del: "Delete this chat?", payNotReady: "Payments are not set up yet.",
    demo: "DEMO MODE — add your Supabase keys in config.js to go live", lang: "ქართული", support: "Support",
    install: "Install app", soon: "1 credit = 1 song (2 versions). Buying credits is coming soon.",
    // song features
    length: "Length", len60: "~1 min", len120: "~2 min", len180: "~3 min", len240: "~4 min", len360: "up to 6 min",
    demoSong: "Demo: a short tune stands in for the song. In the real app you get a full-length song.",
    memTitle: "What Melodia knows about you", memBtn: "What Melodia knows about me",
    memText: "To write better songs for you, Melodia remembers your tastes, the people you write for and their special dates. Nothing sensitive is kept, and you can erase it any time.",
    memEmpty: "Nothing yet. Melodia learns as you create songs together.", memForget: "Forget everything", memForgetSure: "Yes, erase it", memGone: "Done, Melodia forgot everything about you.",
    delete: "Delete", demoDl: "Download works in the real app — this is a demo.",
    regen: "New version", instr: "Instrumental", extend: "Extend", share: "Share", play: "Play", pause: "Pause",
    myVoice: "My voice", inMyVoice: "In my voice",
    mvTitle: "This song in your voice", mvText: "Same song, same melody: now sung by you.", mvVersion: "Version", mvKeep: "Keep the melody", mvNew: "New melody instead", vTitle: "Songs in your own voice",
    vIntro: "Record yourself singing once, and from then on Melodia can sing any of your songs in your own voice. A perfect personal gift.",
    vPrice: (c, sc) => `Creating your voice: ${c} credits, once. Each song in your voice: ${sc} credits.`,
    vTips: "Find a quiet place and sing (don't speak) the lines below for 15–30 seconds. Only your voice: no music or other voices in the background. Don't use famous songs, Suno rejects them.",
    vConsent: "This is my own voice, and I agree to it being used to sing my songs.",
    vSampleLines: "Morning light is on my window, I can hear the city sing,\nevery step is a new story, every day a brand new thing.\nLa la la, la la la, la la la la la…",
    vRec: "Record", vStop: "Stop", vAgain: "Record again", vUse: "Use this recording", vSend: "Send",
    vMin: (n) => `Sing at least ${n} seconds`, vMic: "Please allow the microphone to record your voice.",
    vChecking: "Preparing your check phrase…", vChecking2: "Takes about a minute.",
    vPhraseTitle: "Now sing this phrase", vPhraseText: "This confirms it's really your voice. Singing works best.",
    vNewPhrase: "Get a new phrase", vMismatch: "That recording didn't match. Please sing the phrase again, clearly.",
    vCreating: "Creating your voice…", vCreating2: "Usually 1–3 minutes. You can hide this, we'll tell you when it's ready.",
    vReady: "Your voice is ready!", vReadyText: "Switch on \"In my voice\" when you make a song, and it will be sung in your voice.",
    vReadyToast: "Your voice is ready!", vMake: "Make a song in my voice", vFailed: "Your voice couldn't be created this time. Your credits were returned. You can try again with a cleaner recording.",
    vTryAgain: "Try again", vNeedVoice: "Make songs in your own voice →", vSongCost: (n) => `In your voice: ${n} credits`,
    karaoke: "Karaoke", kIntro: "Sing along with the lyrics in time with the music: without vocals like real karaoke, or with the original vocals to learn the song.",
    kCost: (n) => `Costs ${n} credit${n === 1 ? "" : "s"} once for this version, then it's free forever.`, kMake: "Make karaoke",
    kPrepTitle: "Making your karaoke", kSteps: ["Taking the vocals out…", "Separating the music…", "Syncing the lyrics…", "Almost ready…"], kHide: "Hide",
    kPreparing2: "Usually 1–2 minutes. You can hide this, we'll tell you when it's ready.", kReady: (ti) => `Karaoke for "${ti}" is ready!`, kOpen: "Open",
    kVocals: "Vocals", kNoVox: "Without vocals", kWithVox: "With vocals", kVideo: "Video", kVideoTitle: "Download karaoke video",
    kVideoText: "An MP4 video with the music and the lyrics lighting up in time, ready for YouTube, Instagram or a party.",
    kWide: "Wide 16:9", kTall: "Phone 9:16", kVideoNote: "Free. Usually ready in under a minute.",
    kVideoMake: "Make video", kVideoMaking: "Making the video…", kVideoFastNote: "Usually under a minute. You can hide this, the download starts by itself.", kVideoRec: "Recording the video…", kVideoKeep: "Keep this window open until it finishes; the download starts by itself.",
    kVideoDone: "Your karaoke video is downloading!", kVideoDoneWebm: "Video downloaded (WebM: this browser can't record MP4; Chrome or Safari can).",
    kVideoUnsupported: "This browser can't record video. Please try Chrome or Safari.", kSync: "Lyrics timing:", kEarlier: "earlier", kLater: "later", kSec: "s", kNoTiming: "Word timing isn't available for this version, the lyrics follow the song roughly.",
    kFailed: "Couldn't make the karaoke this time. Your credit was returned.", kRetry: "Try again", kTap: "Press play and sing!",
    editBtn: "Edit lyrics", editTitle: "Edit the lyrics", editHint: "Change any line yourself, or tell Melodia what to change. Then make a new version (1 credit).",
    editAskLabel: "Want Melodia to help?", editAskPh: "e.g. make the second verse funnier, add her name to the chorus",
    editAsk: "Ask Melodia", editMake: "Make new version", editAskMsg: (req, ly) => `${req}\n\nHere are my current lyrics (with my own edits):\n\n${ly}`,
    editDefaultReq: "Please polish these lyrics and keep my edits.",
    extTitle: "Extend this song", extText: "Continues the song from its end. Add more lyrics, or leave empty for an instrumental continuation.",
    extLyrics: "Lyrics for the continuation (optional)", extended: "continued",
    shareText: (t) => `Listen to "${t}" — made with Melodia 🎵`, linkCopied: "Link copied — send it to anyone!",
  },
  ka: {
    tagline: "დაწერე ტექსტი AI-სთან ერთად და აქციე ნამდვილ სიმღერად.",
    email: "ელფოსტა", sendCode: "კოდის გაგზავნა", code: "6-ნიშნა კოდი ელფოსტიდან",
    verify: "შესვლა", or: "ან", google: "Google-ით შესვლა", changeEmail: "სხვა ელფოსტა",
    codeSent: "შეამოწმე ელფოსტა: გახსენი შესვლის ბმული, რომელიც გავაგზავნეთ მისამართზე", codeOr: "ამავე მოწყობილობაზე. თუ წერილში 6-ნიშნა კოდია, ჩაწერე აქ:", newChat: "+ ახალი სიმღერა", chats: "ჩატები", library: "ჩემი სიმღერები",
    logout: "გასვლა", buy: "კრედიტის ყიდვა", credits: "კრედიტი",
    emptyTitle: "ვისთვის ვწერთ სიმღერას?",
    pickOccasion: "აირჩიე შემთხვევა ან უბრალოდ მომიყევი ამბავი ქვემოთ.",
    emptyText: "მომიყევი, ვისთვისაა და რა მოხდა: სახელები, მოგონებები, პატარა დეტალები. რაც მეტს მომიყვები, მით უფრო პირადული გამოვა სიმღერა. ტექსტს მაშინვე დავწერ.",
    s1: "დაბადების დღის სიმღერა ჩემს დას, ანას — უყვარს ცეკვა და შოკოლადი", s2: "სასიყვარულო სიმღერა ჩემს ცოლს, 10 წლის წინ თბილისში გავიცანით", s3: "მხიარული სიმღერა ჩემს კატა ლუსიზე, რომელიც წინდებს იპარავს", s4: "მადლობის სიმღერა დედაჩემს",
    placeholder: "მომიყევი შენი ამბავი…", hintFree: (n) => `ტექსტის წერა უფასოა (დღეში ${n} შეტყობინება). ყოველი სიმღერა = 1 კრედიტი.`,
    makeSong: "სიმღერად აქციე", copy: "კოპირება", copied: "დაკოპირდა",
    genTitle: "სიმღერის გენერაცია", title: "სათაური", style: "სტილი (ჟანრი, განწყობა, ინსტრუმენტები)", lyrics: "ტექსტი",
    instrumental: "ინსტრუმენტალი (ვოკალის გარეშე)", voice: "ხმა", any: "ნებისმიერი", male: "მამაკაცი", female: "ქალი",
    cost: (c) => `ღირს 1 კრედიტი · გაქვს ${c}`, generate: "გენერაცია", cancel: "გაუქმება",
    pending: "იქმნება…", ready: "მზადაა", failed: "ვერ შეიქმნა — კრედიტი დაგიბრუნდა", download: "ჩამოტვირთვა",
    gen2: "ჩვეულებრივ 1–3 წუთი სჭირდება. მანამდე შეგიძლია ჩატი გააგრძელო.",
    writing: "ტექსტს ვწერ…", readyToast: "შენი სიმღერა მზადაა!", readyNote: "2 ვერსია გაქვს. მოუსმინე, აირჩიე საყვარელი და გაუზიარე.",
    genMsgs: ["სიტყვებს ნოტებზე ვაწყობ…", "მელოდიას ვარჩევ…", "რიტმს ვამატებ…", "მომღერალი ემზადება…", "ხმას ვამიქსებ…", "ბოლო შტრიხები…"],
    genHint: "შენი სიმღერის 2 ვერსიას შევქმნით. თუ გინდა, ქვემოთ ჯერ რამე შეცვალე.",
    noCredits: "კრედიტი აღარ გაქვს", buyTitle: "იყიდე კრედიტები", buyText: "1 კრედიტი = 1 გენერაცია (მიიღებ სიმღერის 2 ვერსიას).",
    secure: "უსაფრთხო გადახდა Paddle-ით. ფასები დოლარშია.", bought: "გადახდა მიღებულია! კრედიტები რამდენიმე წამში გამოჩნდება.",
    limit: "დღევანდელი უფასო ლიმიტი ამოიწურა. დაბრუნდი ხვალ.",
    err: "უი, რაღაც ვერ გამოვიდა. სცადე კიდევ ერთხელ.", busy: "სტუდია ახლა ცოტა დაკავებულია. სცადე ერთ წუთში, კრედიტი დაგიბრუნდა.",
    noSongs: "ჯერ სიმღერა არ გაქვს. დაწერე ჩატში!", del: "წავშალო ეს ჩატი?", payNotReady: "გადახდა ჯერ არ არის გამართული.",
    demo: "დემო რეჟიმი — config.js-ში ჩაწერე Supabase-ის გასაღებები", lang: "English", support: "დახმარება",
    install: "აპის დაყენება", soon: "1 კრედიტი = 1 სიმღერა (2 ვერსია). კრედიტების ყიდვა მალე დაემატება.",
    length: "სიგრძე", len60: "~1 წუთი", len120: "~2 წუთი", len180: "~3 წუთი", len240: "~4 წუთი", len360: "6 წუთამდე",
    demoSong: "დემო: სიმღერის ნაცვლად მოკლე მელოდია ჟღერს. ნამდვილ აპში სრული სიგრძის სიმღერას მიიღებ.",
    memTitle: "რა იცის Melodia-მ შენზე", memBtn: "რა იცის Melodia-მ ჩემზე",
    memText: "უკეთესი სიმღერებისთვის Melodia იმახსოვრებს შენს გემოვნებას, ადამიანებს, ვისთვისაც წერ, და მათ მნიშვნელოვან თარიღებს. სენსიტიური ინფორმაცია არ ინახება და ნებისმიერ დროს შეგიძლია წაშალო.",
    memEmpty: "ჯერ არაფერი. Melodia ერთად შექმნილი სიმღერებიდან სწავლობს.", memForget: "ყველაფრის დავიწყება", memForgetSure: "დიახ, წაშალე", memGone: "მზადაა, Melodia-მ შენზე ყველაფერი დაივიწყა.",
    delete: "წაშლა", demoDl: "ჩამოტვირთვა ნამდვილ აპში იმუშავებს — ეს დემოა.",
    regen: "ახალი ვერსია", instr: "ინსტრუმენტალი", extend: "გაგრძელება", share: "გაზიარება", play: "დაკვრა", pause: "პაუზა",
    myVoice: "ჩემი ხმა", inMyVoice: "ჩემი ხმით",
    mvTitle: "ეს სიმღერა შენი ხმით", mvText: "იგივე სიმღერა, იგივე მელოდია: ოღონდ შენ მღერი.", mvVersion: "ვერსია", mvKeep: "მელოდიის შენარჩუნებით", mvNew: "ახალი მელოდიით", vTitle: "სიმღერები შენი ხმით",
    vIntro: "ერთხელ ჩაიწერე როგორ მღერი და შემდეგ Melodia ნებისმიერ შენს სიმღერას შენი ხმით იმღერებს. იდეალური პირადი საჩუქარია.",
    vPrice: (c, sc) => `ხმის შექმნა: ${c} კრედიტი, ერთჯერადად. ყოველი სიმღერა შენი ხმით: ${sc} კრედიტი.`,
    vTips: "წყნარ ადგილას იყავი და 15–30 წამი იმღერე (არ ილაპარაკო) ქვემოთ მოცემული სტრიქონები. მხოლოდ შენი ხმა უნდა ისმოდეს: უკან მუსიკა ან სხვისი ხმა არა. ცნობილ სიმღერებს ნუ იმღერებ, Suno მათ არ იღებს.",
    vConsent: "ეს ჩემი საკუთარი ხმაა და ვეთანხმები, რომ ჩემი სიმღერები ამ ხმით შეიქმნას.",
    vSampleLines: "Morning light is on my window, I can hear the city sing,\nevery step is a new story, every day a brand new thing.\nლა ლა ლა, ლა ლა ლა, ლა ლა ლა ლა ლა…",
    vRec: "ჩაწერა", vStop: "გაჩერება", vAgain: "თავიდან ჩაწერა", vUse: "ამ ჩანაწერის გამოყენება", vSend: "გაგზავნა",
    vMin: (n) => `იმღერე მინიმუმ ${n} წამი`, vMic: "ხმის ჩასაწერად მიკროფონზე წვდომა დაუშვი.",
    vChecking: "საკონტროლო ფრაზას ვამზადებ…", vChecking2: "დაახლოებით წუთი სჭირდება.",
    vPhraseTitle: "ახლა ეს ფრაზა იმღერე", vPhraseText: "ასე დასტურდება, რომ ეს ნამდვილად შენი ხმაა. მღერით ყველაზე კარგად გამოდის.",
    vNewPhrase: "ახალი ფრაზა", vMismatch: "ჩანაწერი არ დაემთხვა. ფრაზა თავიდან, მკაფიოდ იმღერე.",
    vCreating: "შენს ხმას ვქმნი…", vCreating2: "ჩვეულებრივ 1–3 წუთი სჭირდება. შეგიძლია დამალო, მზად რომ იქნება გეტყვი.",
    vReady: "შენი ხმა მზადაა!", vReadyText: "სიმღერის შექმნისას ჩართე „ჩემი ხმით“ და სიმღერა შენი ხმით შეიქმნება.",
    vReadyToast: "შენი ხმა მზადაა!", vMake: "სიმღერა ჩემი ხმით", vFailed: "ხმა ამჯერად ვერ შეიქმნა. კრედიტები დაგიბრუნდა. სცადე თავიდან, უფრო სუფთა ჩანაწერით.",
    vTryAgain: "თავიდან ცდა", vNeedVoice: "სიმღერები შენი ხმით →", vSongCost: (n) => `შენი ხმით: ${n} კრედიტი`,
    karaoke: "კარაოკე", kIntro: "იმღერე ტექსტთან ერთად, რომელიც მუსიკას დროში მიჰყვება: ვოკალის გარეშე, როგორც ნამდვილ კარაოკეში, ან ორიგინალი ვოკალით, სიმღერის სასწავლად.",
    kCost: (n) => `ამ ვერსიისთვის ერთჯერადად ${n} კრედიტი ღირს, მერე სამუდამოდ უფასოა.`, kMake: "კარაოკეს შექმნა",
    kPrepTitle: "კარაოკე მზადდება", kSteps: ["ვოკალს ვაშორებ…", "მუსიკას ვყოფ…", "ტექსტს ვასინქრონებ…", "თითქმის მზადაა…"], kHide: "დამალვა",
    kPreparing2: "ჩვეულებრივ 1–2 წუთი სჭირდება. შეგიძლია დამალო, მზად რომ იქნება გეტყვი.", kReady: (ti) => `„${ti}“-ის კარაოკე მზადაა!`, kOpen: "გახსნა",
    kVocals: "ვოკალი", kNoVox: "ვოკალის გარეშე", kWithVox: "ვოკალით", kVideo: "ვიდეო", kVideoTitle: "კარაოკე ვიდეოს ჩამოტვირთვა",
    kVideoText: "MP4 ვიდეო მუსიკით და დროში ანთებული ტექსტით: YouTube-ისთვის, Instagram-ისთვის ან წვეულებისთვის.",
    kWide: "ფართო 16:9", kTall: "ტელეფონი 9:16", kVideoNote: "უფასოა. ჩვეულებრივ წუთზე ნაკლებში მზადდება.",
    kVideoMake: "ვიდეოს შექმნა", kVideoMaking: "ვიდეო მზადდება…", kVideoFastNote: "ჩვეულებრივ წუთზე ნაკლები სჭირდება. შეგიძლია დამალო, ჩამოტვირთვა თავისით დაიწყება.", kVideoRec: "ვიდეო იწერება…", kVideoKeep: "ეს ფანჯარა ღია დატოვე დასრულებამდე, ჩამოტვირთვა თავისით დაიწყება.",
    kVideoDone: "კარაოკე ვიდეო იტვირთება!", kVideoDoneWebm: "ვიდეო ჩამოიტვირთა (WebM: ეს ბრაუზერი MP4-ს ვერ იწერს, Chrome ან Safari შეძლებს).",
    kVideoUnsupported: "ეს ბრაუზერი ვიდეოს ვერ იწერს. სცადე Chrome ან Safari.", kSync: "ტექსტის დრო:", kEarlier: "ადრე", kLater: "გვიან", kSec: "წმ", kNoTiming: "ამ ვერსიისთვის სიტყვების ზუსტი დრო მიუწვდომელია, ტექსტი სიმღერას დაახლოებით მიჰყვება.",
    kFailed: "კარაოკე ამჯერად ვერ შეიქმნა. კრედიტი დაგიბრუნდა.", kRetry: "თავიდან ცდა", kTap: "დააჭირე დაკვრას და იმღერე!",
    editBtn: "ტექსტის შეცვლა", editTitle: "ტექსტის შეცვლა", editHint: "ნებისმიერი ხაზი თავად შეცვალე, ან უთხარი Melodia-ს რა შეცვალოს. მერე შექმენი ახალი ვერსია (1 კრედიტი).",
    editAskLabel: "გინდა Melodia დაგეხმაროს?", editAskPh: "მაგ. მეორე კუპლეტი უფრო სასაცილო გახადე, მისაღერში მისი სახელი ჩასვი",
    editAsk: "Melodia-ს თხოვნა", editMake: "ახალი ვერსიის შექმნა", editAskMsg: (req, ly) => `${req}\n\nაი ჩემი ახლანდელი ტექსტი (ჩემი ცვლილებებით):\n\n${ly}`,
    editDefaultReq: "ეს ტექსტი დახვეწე და ჩემი ცვლილებები შეინარჩუნე.",
    extTitle: "სიმღერის გაგრძელება", extText: "სიმღერა ბოლოდან გაგრძელდება. დაამატე ტექსტი, ან დატოვე ცარიელი — გაგრძელდება ინსტრუმენტალურად.",
    extLyrics: "გაგრძელების ტექსტი (არასავალდებულო)", extended: "გაგრძელება",
    shareText: (t) => `მოუსმინე „${t}“ — შექმნილია Melodia-ში 🎵`, linkCopied: "ბმული დაკოპირდა — გაუგზავნე ვისაც გინდა!",
  },
};
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
let lang = store.get("melodia.lang") || ((navigator.language || "").startsWith("ka") ? "ka" : "en");
const t = (k, ...a) => { const v = (T[lang] && T[lang][k]) ?? T.en[k] ?? k; return typeof v === "function" ? v(...a) : v; };
const L = (en, ka) => (lang === "ka" ? ka : en);

// Song settings shown above the composer: [value sent to AI, English label, Georgian label]
const PREFS = {
  genre: [["", "Any genre", "ჟანრი: ნებისმიერი"]], // filled per song language, see GENRES
  mood: [["", "Any mood", "განწყობა: ნებისმიერი"], ["happy", "Happy", "მხიარული"], ["romantic", "Romantic", "რომანტიკული"], ["sad", "Sad", "სევდიანი"],
    ["energetic", "Energetic", "ენერგიული"], ["calm", "Calm", "მშვიდი"], ["epic", "Epic", "ეპიკური"], ["funny", "Funny", "სასაცილო"], ["nostalgic", "Nostalgic", "ნოსტალგიური"]],
  occasion: [["", "Any occasion", "შემთხვევა: ნებისმიერი"], ["birthday", "Birthday", "დაბადების დღე"], ["wedding", "Wedding", "ქორწილი"],
    ["Valentine's Day", "Valentine's", "14 თებერვალი"], ["anniversary", "Anniversary", "იუბილე"], ["a gift for mom or dad", "For parents", "მშობლებს"], ["a gift for a friend", "For a friend", "მეგობარს"]],
  language: [["", "Language: auto", "ენა: ავტო"], ["Georgian", "Georgian", "ქართული"], ["English", "English", "ინგლისური"], ["Russian", "Russian", "რუსული"],
    ["Spanish", "Spanish", "ესპანური"], ["French", "French", "ფრანგული"], ["German", "German", "გერმანული"], ["Turkish", "Turkish", "თურქული"], ["Ukrainian", "Ukrainian", "უკრაინული"]],
};

// Genres offered for each song language: [style sent to the AI, English label, Georgian label]
const GENRES = {
  Georgian: [
    ["Georgian estrada pop", "Georgian pop", "ქართული პოპი"], ["Georgian folk, polyphonic choir", "Polyphonic folk", "პოლიფონიური ხალხური"],
    ["Georgian estrada, retro 70s-80s", "Retro estrada", "ქართული ესტრადა"], ["Georgian romance, guitar and voice", "Romance", "რომანსი"],
    ["Georgian supra table song, festive male choir", "Supra song", "სუფრის სიმღერა"], ["Georgian mountain folk, panduri, chonguri", "Mountain folk", "მთის ხალხური"],
    ["Georgian rock", "Georgian rock", "ქართული როკი"], ["Georgian hip-hop", "Georgian hip-hop", "ქართული ჰიპ-ჰოპი"],
    ["Georgian ballad, piano", "Ballad", "ბალადა"], ["Georgian dance, lezginka rhythm", "Lezginka dance", "საცეკვაო, ლეკური"],
    ["Georgian ethno-electronic", "Ethno-electronic", "ეთნო-ელექტრონული"], ["Georgian children's song", "Kids song", "საბავშვო"]],
  English: [
    ["pop", "Pop", "პოპი"], ["rock", "Rock", "როკი"], ["hip-hop", "Hip-hop", "ჰიპ-ჰოპი"], ["R&B, soul", "R&B / Soul", "R&B / სოული"],
    ["country", "Country", "ქანთრი"], ["indie folk, acoustic", "Indie folk", "ინდი-ფოლკი"], ["EDM, dance", "Dance / EDM", "საცეკვაო"],
    ["piano ballad", "Ballad", "ბალადა"], ["jazz, swing", "Jazz", "ჯაზი"], ["pop punk", "Pop punk", "პოპ-პანკი"], ["lo-fi chill", "Lo-fi", "ლო-ფაი"],
    ["children's song", "Kids song", "საბავშვო"]],
  Russian: [
    ["Russian pop", "Russian pop", "რუსული პოპი"], ["Russian estrada", "Estrada", "ესტრადა"], ["Russian chanson", "Chanson", "შანსონი"],
    ["Russian romance, guitar", "Romance", "რომანსი"], ["Russian bard song, acoustic guitar", "Bard song", "ბარდული სიმღერა"], ["Russian rock", "Russian rock", "რუსული როკი"],
    ["Russian rap", "Russian rap", "რუსული რეპი"], ["Russian folk", "Folk", "ხალხური"], ["Russian dance pop, club", "Dance", "საცეკვაო"],
    ["Russian ballad, piano", "Ballad", "ბალადა"], ["Russian indie, post-punk", "Indie / post-punk", "ინდი / პოსტ-პანკი"], ["Russian children's song", "Kids song", "საბავშვო"]],
  Spanish: [
    ["reggaeton", "Reggaeton", "რეგეტონი"], ["Latin pop", "Latin pop", "ლათინო პოპი"], ["bachata", "Bachata", "ბაჩატა"], ["salsa", "Salsa", "სალსა"],
    ["flamenco", "Flamenco", "ფლამენკო"], ["cumbia", "Cumbia", "კუმბია"], ["bolero", "Bolero", "ბოლერო"], ["mariachi, ranchera", "Mariachi", "მარიაჩი"],
    ["Latin trap", "Latin trap", "ლათინო ტრეპი"], ["Spanish rock", "Rock en español", "ესპანური როკი"], ["Latin ballad", "Ballad", "ბალადა"], ["Spanish children's song", "Kids song", "საბავშვო"]],
  French: [
    ["French chanson", "Chanson", "შანსონი"], ["French pop", "French pop", "ფრანგული პოპი"], ["French variété", "Variété", "ვარიეტე"],
    ["French rap", "French rap", "ფრანგული რეპი"], ["French house, electro", "French electro", "ფრანგული ელექტრო"], ["jazz manouche, gypsy jazz", "Gypsy jazz", "ჯაზ-მანუში"],
    ["French accordion musette", "Musette", "მიუზეტი (აკორდეონი)"], ["French indie pop", "Indie pop", "ინდი-პოპი"], ["French ballad, piano", "Ballad", "ბალადა"],
    ["French rock", "French rock", "ფრანგული როკი"], ["zouk", "Zouk", "ზუკი"], ["French children's song", "Kids song", "საბავშვო"]],
  German: [
    ["German Schlager", "Schlager", "შლაგერი"], ["German pop", "German pop", "გერმანული პოპი"], ["Deutschrock", "German rock", "გერმანული როკი"],
    ["Deutschrap", "German rap", "გერმანული რეპი"], ["Neue Deutsche Welle, 80s synth", "Neue Deutsche Welle", "ნოიე დოიჩე ველე"], ["German folk, Volksmusik", "Folk music", "ხალხური"],
    ["techno", "Techno", "ტექნო"], ["German Liedermacher, acoustic", "Singer-songwriter", "ავტორის სიმღერა"], ["German ballad, piano", "Ballad", "ბალადა"],
    ["German party song, Oktoberfest", "Party song", "წვეულების სიმღერა"], ["industrial metal, Neue Deutsche Härte", "Industrial rock", "ინდასტრიალ როკი"], ["German children's song", "Kids song", "საბავშვო"]],
  Turkish: [
    ["Turkish pop", "Turkish pop", "თურქული პოპი"], ["Arabesk", "Arabesk", "არაბესკი"], ["Turkish folk, Türk halk müziği", "Turkish folk", "თურქული ხალხური"],
    ["Anatolian rock", "Anatolian rock", "ანატოლიური როკი"], ["Turkish rap", "Turkish rap", "თურქული რეპი"], ["Turkish classical, fasıl", "Fasıl", "ფასილი"],
    ["Turkish fantezi", "Fantezi", "ფანტეზი"], ["Black Sea folk, kemençe, horon", "Black Sea horon", "შავიზღვისპირული ჰორონი"], ["Turkish ballad", "Ballad", "ბალადა"],
    ["Turkish dance pop, darbuka", "Dance", "საცეკვაო"], ["Turkish indie", "Indie", "ინდი"], ["Turkish children's song", "Kids song", "საბავშვო"]],
  Ukrainian: [
    ["Ukrainian pop", "Ukrainian pop", "უკრაინული პოპი"], ["Ukrainian folk, bandura", "Ukrainian folk", "უკრაინული ხალხური"], ["Ukrainian folk-rock", "Folk-rock", "ფოლკ-როკი"],
    ["Ukrainian rap", "Ukrainian rap", "უკრაინული რეპი"], ["Ukrainian ethno-electronic", "Ethno-electronic", "ეთნო-ელექტრონული"], ["Ukrainian rock", "Ukrainian rock", "უკრაინული როკი"],
    ["Ukrainian estrada", "Estrada", "ესტრადა"], ["Ukrainian romance", "Romance", "რომანსი"], ["Ukrainian ballad, piano", "Ballad", "ბალადა"],
    ["Ukrainian dance pop", "Dance", "საცეკვაო"], ["Ukrainian indie", "Indie", "ინდი"], ["Ukrainian children's song", "Kids song", "საბავშვო"]],
};
const ALL_GENRES = Object.values(GENRES).flat();
// Guess the language of a chat message (null when unsure, e.g. "ok" or a name)
function detectLang(text) {
  const t = String(text || "");
  const letters = t.replace(/[^\p{L}]/gu, "");
  if (letters.length < 3) return null;
  const count = (re) => (t.match(re) || []).length;
  const geo = count(/[\u10A0-\u10FF]/g), cyr = count(/[\u0400-\u04FF]/g);
  if (geo >= letters.length * 0.4) return "Georgian";
  if (cyr >= letters.length * 0.4) return /[іїєґІЇЄҐ]/.test(t) ? "Ukrainian" : "Russian";
  const words = t.toLowerCase().match(/[\p{L}']+/gu) || [];
  if (words.length < 3) return null;
  const score = (list, chars) => words.filter((w) => list.includes(w)).length + (chars ? count(chars) * 2 : 0);
  const S2 = {
    Spanish: score(["que", "el", "la", "para", "mi", "mis", "una", "canción", "cancion", "quiero", "con", "por", "es", "y", "de", "los", "las", "esposa", "amor", "cumpleaños"], /[ñ¿¡]/g),
    French: score(["je", "le", "la", "les", "pour", "mon", "ma", "une", "chanson", "veux", "avec", "est", "et", "de", "des", "femme", "amour", "anniversaire"], /[çœàèùâêîôû]/g),
    German: score(["ich", "und", "für", "fur", "mein", "meine", "ein", "eine", "lied", "möchte", "mit", "ist", "der", "die", "das", "frau", "liebe", "geburtstag"], /[äöüß]/g),
    Turkish: score(["bir", "ve", "için", "icin", "benim", "şarkı", "sarki", "istiyorum", "ile", "bu", "çok", "eşim", "aşk", "doğum"], /[ğşıİ]/g),
    English: score(["the", "a", "for", "my", "and", "i", "song", "want", "with", "is", "to", "of", "we", "about", "love", "birthday", "wife", "her", "his"]),
  };
  const best = Object.entries(S2).sort((a, b) => b[1] - a[1])[0];
  return best[1] >= 2 ? best[0] : null;
}
// Song language: picked in settings, else the language the user writes in, else the app language
const songLang = () => curPrefs().language || currentChat()?.detLang || (lang === "ka" ? "Georgian" : "English");
const genreList = () => GENRES[songLang()] || GENRES.English;

// How each setting looks in the composer and in its picker
const PREF_META = {
  language: { icon: "globe", en: "Language", ka: "ენა", any: ["Same as my messages", "როგორც ვწერ"] },
  genre: { icon: "music", en: "Genre", ka: "ჟანრი", any: ["Let Melodia choose", "Melodia აარჩევს"], custom: ["Or describe your own style", "ან აღწერე შენი სტილი"], ph: ["e.g. 80s synth-pop with saxophone", "მაგ. 80-იანების სინთ-პოპი საქსოფონით"] },
  mood: { icon: "smile", en: "Mood", ka: "განწყობა", any: ["Any mood", "ნებისმიერი"] },
  occasion: { icon: "gift", en: "Occasion", ka: "შემთხვევა", any: ["No special occasion", "განსაკუთრებული არაფერი"], custom: ["Something else?", "სხვა რამ?"], ph: ["e.g. graduation, new baby", "მაგ. დამთავრება, ბავშვის დაბადება"] },
};
const LANG_NATIVE = { Georgian: "ქართული", English: "English", Russian: "Русский", Spanish: "Español", French: "Français", German: "Deutsch", Turkish: "Türkçe", Ukrainian: "Українська" };

// Quick edits under a finished song: [emoji, EN label, KA label, EN request, KA request]
const QUICK = [
  ["🔄", "Another version", "სხვა ვერსია", "Write a completely different version of this song on the same topic.", "დაწერე ამ სიმღერის სულ სხვა ვერსია იმავე თემაზე."],
  ["✂️", "Shorter", "უფრო მოკლე", "Make the song shorter: two verses and a chorus.", "სიმღერა შეამოკლე: ორი კუპლეტი და მისაღერი."],
  ["💗", "More emotional", "უფრო ემოციური", "Make the lyrics more emotional and heartfelt.", "ტექსტი უფრო ემოციური და გულწრფელი გახადე."],
  ["😄", "Funnier", "უფრო სასაცილო", "Make it funnier and more playful.", "უფრო სასაცილო და მხიარული გახადე."],
  ["🎤", "Catchier chorus", "უკეთესი მისაღერი", "Rewrite the chorus so it is catchier and easier to sing along.", "მისაღერი გადაწერე ისე, რომ უფრო დასამახსოვრებელი და ადვილად სამღერი იყოს."],
];

// ───────────────────────── Icons (inline, stroke) ─────────────────────────
const ICONS = {
  send: '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
  play: '<path class="f" d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>',
  pause: '<rect class="f" x="6" y="5" width="4.2" height="14" rx="1.2"/><rect class="f" x="13.8" y="5" width="4.2" height="14" rx="1.2"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/>',
  redo: '<path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.7"/><path d="M20 3.5v5.2h-5.2"/>',
  piano: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8.5 5v8.5M12 5v14M15.5 5v8.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.8 7L4 20l1-4.1A8 8 0 1 1 20 12z"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  memory: '<path d="M12 3a6 6 0 0 0-6 6c0 2.3 1.2 3.7 2.4 4.8.8.7 1.1 1.5 1.1 2.4V18h5v-1.8c0-.9.4-1.7 1.1-2.4C16.8 12.7 18 11.3 18 9a6 6 0 0 0-6-6z"/><path d="M10 21h4"/>',
  install: '<path d="M12 3v11M7.5 9.5 12 14l4.5-4.5"/><rect x="4" y="16" width="16" height="5" rx="1.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  chevron: '<path d="M7 10l5 5 5-5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.4 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.4-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  cake: '<path d="M4 20h16M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6M5 16c1.5 1 2.5 1 3.5 0s2.5-1 3.5 0 2.5 1 3.5 0 2.5-1 3.5 0M12 12V8.5"/><path d="M12 4.5c.9.9.9 2.1 0 3-.9-.9-.9-2.1 0-3z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  rings: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M10.5 4.5h3L12 7z"/>',
  gift: '<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5C10 8.5 7.5 7.8 7.5 6a1.8 1.8 0 0 1 3-1.3c.8.7 1.5 2.3 1.5 3.8zM12 8.5c2 0 4.5-.7 4.5-2.5a1.8 1.8 0 0 0-3-1.3c-.8.7-1.5 2.3-1.5 3.8z"/>',
  smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  thanks: '<path d="M12 21c-4.5-3-8-6.2-8-10.5A4.5 4.5 0 0 1 12 8a4.5 4.5 0 0 1 8 2.5C20 14.8 16.5 18 12 21z"/><path d="M12 8V4M9.5 5.5 12 3l2.5 2.5"/>',
};
const ic = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n].replace(/class="f"/g, 'fill="currentColor" stroke="none"')}</svg>`;
const GOOGLE_G = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

// Start-screen occasions: [icon, EN label, KA label, EN starter, KA starter]
const OCCASIONS = [
  ["cake", "Birthday", "დაბადების დღე", "I want a song for someone's birthday.", "მინდა სიმღერა დაბადების დღისთვის."],
  ["heart", "Love", "სიყვარული", "I want a love song for someone special.", "მინდა სასიყვარულო სიმღერა საყვარელი ადამიანისთვის."],
  ["rings", "Wedding", "ქორწილი", "I want a song for a wedding.", "მინდა სიმღერა ქორწილისთვის."],
  ["thanks", "Thank you", "მადლობა", "I want a thank-you song for someone dear to me.", "მინდა მადლობის სიმღერა ძვირფასი ადამიანისთვის."],
  ["smile", "Just for fun", "გასართობად", "I want a funny song.", "მინდა მხიარული, სასაცილო სიმღერა."],
  ["gift", "A gift", "საჩუქარი", "I want to make a song as a gift.", "მინდა სიმღერა საჩუქრად."],
];

// ───────────────────────── State ─────────────────────────
const S = {
  sb: null, session: null, credits: 0, chats: [], cur: null, songs: {}, view: "chat",
  streaming: false, pendingEmail: "", polling: new Set(), deferredInstall: null,
  draftPrefs: {}, player: { songId: null, n: 0 },
};
const audio = new Audio();
audio.preload = "metadata";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
const root = () => $("#root");
const fmtDur = (d) => { d = Math.max(0, Math.round(d || 0)); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`; };

function toast(msg, ms = 3200) {
  const el = $("#toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}

// ───────────────────────── Storage (chats live on the device) ─────────────────────────
const chatKey = () => `melodia.chats.${S.session?.user?.id || "demo"}`;
function loadChats() { try { S.chats = JSON.parse(localStorage.getItem(chatKey()) || "[]"); } catch { S.chats = []; } }
function saveChats() { try { localStorage.setItem(chatKey(), JSON.stringify(S.chats.slice(0, 100))); } catch {} }
function currentChat() { return S.chats.find((c) => c.id === S.cur) || null; }
function newChat() {
  const c = { id: uid(), title: "", updated: Date.now(), messages: [], prefs: { ...S.draftPrefs } };
  S.chats.unshift(c); S.cur = c.id; saveChats(); return c;
}
const curPrefs = () => currentChat()?.prefs || S.draftPrefs;

// ───────────────────────── API ─────────────────────────
async function api(name, body) {
  if (DEMO) return demoApi(name, body);
  const { data } = await S.sb.auth.getSession();
  const token = data.session?.access_token;
  return fetch(FN(name), {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: C.SUPABASE_ANON_KEY },
    body: JSON.stringify(body || {}),
  });
}

async function refreshCredits() {
  if (DEMO) { renderCredits(); return; }
  const { data } = await S.sb.from("profiles").select("credits").maybeSingle();
  S.credits = data?.credits ?? 0; renderCredits();
}

async function loadSongs() {
  if (!DEMO) {
    const { data } = await S.sb.from("songs").select("*").order("created_at", { ascending: false }).limit(200);
    (data || []).forEach((s) => (S.songs[s.id] = s));
    await signTracks(Object.values(S.songs));
  }
  Object.values(S.songs).forEach((s) => { if (!isFinal(s.status)) poll(s.id); });
}

// Signed links to our own permanent copies (Supabase Storage)
async function signTracks(list) {
  if (DEMO) return;
  const paths = [];
  list.forEach((s) => (s.tracks || []).forEach((tr) => tr.path && paths.push(tr.path)));
  if (!paths.length) return;
  const { data } = await S.sb.storage.from("songs").createSignedUrls(paths, 60 * 60 * 12);
  const map = {}; (data || []).forEach((d) => d.signedUrl && (map[d.path] = d.signedUrl));
  list.forEach((s) => (s.tracks || []).forEach((tr) => { if (map[tr.path]) tr._url = map[tr.path]; }));
}
const trackUrl = (tr) => tr?._url || tr?.audio || tr?.stream || "";

async function downloadTrack(songId, n) {
  if (DEMO) return toast(t("demoDl"));
  const s = S.songs[songId]; const tr = s?.tracks?.[n]; if (!tr) return;
  const name = `${(tr.title || s.title || "song").replace(/[^\p{L}\p{N} _.-]/gu, "").trim() || "song"}${s.tracks.length > 1 ? ` v${n + 1}` : ""}.mp3`;
  let url = null;
  if (tr.path && !DEMO) {
    const { data } = await S.sb.storage.from("songs").createSignedUrl(tr.path, 600, { download: name });
    url = data?.signedUrl;
  }
  if (!url && tr.audio) {
    try { const blob = await (await fetch(tr.audio)).blob(); url = URL.createObjectURL(blob); }
    catch { window.open(tr.audio, "_blank", "noopener"); return; }
  }
  if (!url) return toast(t("err"));
  const a = document.createElement("a"); a.href = url; a.download = name; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
}

const FAILED = ["CREATE_TASK_FAILED", "GENERATE_AUDIO_FAILED", "SENSITIVE_WORD_ERROR", "FAILED_TIMEOUT"];
const isFinal = (st) => st === "SUCCESS" || FAILED.includes(st);

async function poll(id) {
  if (S.polling.has(id)) return; S.polling.add(id);
  try {
    for (let i = 0; i < 120; i++) {
      await new Promise((r) => setTimeout(r, i === 0 ? 4000 : 6000));
      const res = await api("song-status", { id }).catch(() => null);
      if (!res || !res.ok) continue;
      const { song } = await res.json();
      const wasReady = S.songs[id]?.status === "SUCCESS";
      S.songs[id] = song;
      if (song.status === "SUCCESS") await signTracks([song]);
      updateSongCards(id);
      if (song.status === "SUCCESS" && !wasReady) {
        toast(t("readyToast"), 4000);
        songReadyEvent(song);
        document.querySelectorAll(`[data-card="${id}"]`).forEach((el) => { el.classList.add("celebrate"); el.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
      }
      if (isFinal(song.status)) { if (FAILED.includes(song.status)) refreshCredits(); break; }
    }
  } finally { S.polling.delete(id); }
}

// ───────────────────────── Auth ─────────────────────────
function renderAuth(step = "email") {
  root().innerHTML = `
    <button class="btn small ghost lang-switch" data-act="lang">${t("lang")}</button>
    <div class="auth"><div class="auth-card fade-in">
      <img class="logo" src="icons/icon-192.png" alt="" />
      <h1>${esc(C.APP_NAME || "Melodia")}</h1>
      <p class="lead">${t("tagline")}</p>
      ${step === "email" ? `
        ${C.GOOGLE_LOGIN ? `<button class="btn light block" data-act="google">${GOOGLE_G} ${t("google")}</button><div class="divider">${t("or")}</div>` : ""}
        <form id="f-email">
          <input type="email" id="email" required autocomplete="email" placeholder="${t("email")}" />
          <button class="btn ${C.GOOGLE_LOGIN ? "ghost" : "primary"} block" type="submit">${ic("mail")} ${t("sendCode")}</button>
        </form>
      ` : `
        <p class="small muted">${t("codeSent")} <b>${esc(S.pendingEmail)}</b> ${t("codeOr")}</p>
        <form id="f-code">
          <input type="text" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="${t("code")}" />
          <button class="btn primary block" type="submit">${t("verify")}</button>
        </form>
        <p><a href="#" data-act="back">${t("changeEmail")}</a></p>
      `}
    </div></div>`;

  const fe = $("#f-email");
  if (fe) fe.onsubmit = async (e) => {
    e.preventDefault();
    const email = $("#email").value.trim(); const btn = fe.querySelector("button"); btn.disabled = true;
    if (DEMO) { S.session = { user: { id: "demo", email } }; return start(); }
    const { error } = await S.sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
    btn.disabled = false;
    if (error) return toast(error.message);
    S.pendingEmail = email; renderAuth("code");
  };
  const fc = $("#f-code");
  if (fc) fc.onsubmit = async (e) => {
    e.preventDefault();
    const btn = fc.querySelector("button"); btn.disabled = true;
    const { error } = await S.sb.auth.verifyOtp({ email: S.pendingEmail, token: $("#code").value.trim(), type: "email" });
    btn.disabled = false;
    if (error) toast(error.message);
  };
}

// ───────────────────────── Main app ─────────────────────────
function renderApp() {
  root().innerHTML = `
    <div class="app" id="app">
      <aside class="sidebar">
        <div class="top">
          <div class="brand"><img src="icons/logo-small.svg" alt="" />${esc(C.APP_NAME || "Melodia")}</div>
          <button class="btn primary block" data-act="new">${t("newChat")}</button>
          <div class="nav">
            <button class="${S.view === "chat" ? "active" : ""}" data-act="view-chat">${ic("chat")} ${t("chats")}</button>
            <button class="${S.view === "library" ? "active" : ""}" data-act="view-library">${ic("music")} ${t("library")}</button>
          </div>
        </div>
        <div class="chat-list" id="chat-list"></div>
        <div class="bottom">
          ${C.PAYMENTS_ENABLED ? `<button class="btn small primary" data-act="buy">${ic("star")} ${t("buy")}</button>` : ""}
          ${S.deferredInstall ? `<button class="side-link" data-act="install">${ic("install")} ${t("install")}</button>` : ""}
          <button class="side-link" data-act="voice">${ic("mic")} ${t("myVoice")}${S.voice?.ready ? ` <span class="vok">${ic("check")}</span>` : ""}</button>
          <button class="side-link" data-act="memory">${ic("memory")} ${t("memBtn")}</button>
          <button class="side-link" data-act="lang">${ic("globe")} ${t("lang")}</button>
          ${C.SUPPORT_EMAIL ? `<a class="side-link" href="mailto:${esc(C.SUPPORT_EMAIL)}">${ic("mail")} ${t("support")}</a>` : ""}
          <div class="user-line"><span>${esc(S.session?.user?.email || "")}</span><button class="icon-btn sm" data-act="logout" title="${t("logout")}" aria-label="${t("logout")}">${ic("logout")}</button></div>
        </div>
      </aside>
      <div class="backdrop" data-act="close-drawer"></div>
      <main class="main">
        ${DEMO ? `<div class="demo-banner">${t("demo")}</div>` : ""}
        <div class="header">
          <button class="icon-btn menu-btn" data-act="drawer" aria-label="Menu">${ic("menu")}</button>
          <div class="title" id="h-title"></div>
          <button class="credits" data-act="buy" id="credits"></button>
        </div>
        <div class="scroll" id="scroll"></div>
        <div id="player-slot"></div>
        <div class="composer ${S.view === "library" ? "hidden" : ""}" id="composer">
          <div class="prefs" id="prefs"></div>
          <div class="box">
            <textarea id="input" rows="1" placeholder="${t("placeholder")}"></textarea>
            <button class="send" id="send" aria-label="Send">${ic("send")}</button>
          </div>
          <div class="hint">${t("hintFree", C.FREE_DAILY_MESSAGES || 30)}</div>
        </div>
      </main>
    </div>`;

  const input = $("#input");
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 180) + "px"; });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && window.matchMedia("(min-width: 821px)").matches) { e.preventDefault(); send(); }
  });
  $("#send").onclick = send;

  renderCredits(); renderChatList(); renderPrefs(); renderMain(); renderPlayer();
}

function renderCredits() {
  const el = $("#credits"); if (!el) return;
  el.innerHTML = `<img src="icons/logo-small.svg" alt="" /><b>${S.credits}</b> <span class="lbl">${t("credits")}</span>`;
}

function renderChatList() {
  const el = $("#chat-list"); if (!el) return;
  el.innerHTML = S.chats.map((c) => `
    <div class="chat-item ${c.id === S.cur && S.view === "chat" ? "active" : ""}" data-act="open" data-id="${c.id}">
      <span>${esc(c.title || "…")}</span>
      <button class="del" data-act="del" data-id="${c.id}" aria-label="Delete">${ic("close")}</button>
    </div>`).join("");
}

function prefLabel(key, v) {
  const o = (key === "genre" ? ALL_GENRES : PREFS[key]).find((x) => x[0] === v);
  return o ? L(o[1], o[2]) : v;
}
function setPref(key, v) {
  const chat = currentChat(); const target = chat ? (chat.prefs = chat.prefs || {}) : S.draftPrefs;
  if (v) target[key] = v; else delete target[key];
  // A genre from another language's list no longer fits: clear it (custom styles stay)
  if (key === "language" && target.genre && ALL_GENRES.some((g) => g[0] === target.genre) && !genreList().some((g) => g[0] === target.genre)) delete target.genre;
  saveChats(); renderPrefs();
}
function renderPrefs() {
  const el = $("#prefs"); if (!el) return;
  const p = curPrefs();
  el.innerHTML = Object.entries(PREF_META).map(([key, m]) => {
    const v = p[key];
    return `<div class="pref ${v ? "on" : ""}">
      <button class="pref-main" data-act="pref" data-key="${key}" aria-haspopup="dialog">
        ${ic(m.icon)}<span class="pk">${esc(L(m.en, m.ka))}</span>${v ? `<span class="pv">${esc(prefLabel(key, v))}</span>` : ""}${v ? "" : ic("chevron", "chev")}
      </button>
      ${v ? `<button class="pref-x" data-act="pref-clear" data-key="${key}" aria-label="${esc(L("Clear", "გასუფთავება"))}">${ic("close")}</button>` : ""}
    </div>`;
  }).join("");
}
function openPref(key) {
  const m = PREF_META[key]; const cur = curPrefs()[key] || "";
  const opts = key === "genre" ? genreList() : PREFS[key].slice(1);
  const known = opts.some((o) => o[0] === cur);
  const opt = (v, label, sub) => `<button class="opt ${cur === v ? "sel" : ""}" data-act="pref-pick" data-key="${key}" data-v="${esc(v)}">
      <span class="ol">${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ""}</span>${cur === v ? ic("check") : ""}</button>`;
  showModal(`<div class="picker">
    <div class="picker-head"><span class="picker-ic">${ic(m.icon)}</span><h3>${esc(L(m.en, m.ka))}${key === "genre" ? `<small class="picker-sub">${esc(prefLabel("language", songLang()))}</small>` : ""}</h3>
      <button class="icon-btn sm" data-act="close" aria-label="Close">${ic("close")}</button></div>
    <div class="opts ${key === "language" ? "two" : ""}">
      ${opt("", L(m.any[0], m.any[1]))}
      ${opts.map(([v, en, ka]) => opt(v, L(en, ka), key === "language" && LANG_NATIVE[v] !== L(en, ka) ? LANG_NATIVE[v] : "")).join("")}
    </div>
    ${m.custom ? `<label class="field" for="pref-custom">${esc(L(m.custom[0], m.custom[1]))}</label>
      <form class="custom-row" id="pref-form" data-key="${key}">
        <input type="text" id="pref-custom" maxlength="60" placeholder="${esc(L(m.ph[0], m.ph[1]))}" value="${cur && !known ? esc(cur) : ""}" />
        <button class="btn primary" type="submit">${ic("check")}</button>
      </form>` : ""}
  </div>`);
  $("#modal .sheet").classList.add("picker-sheet");
  const f = $("#pref-form");
  if (f) f.addEventListener("submit", (e) => { e.preventDefault(); const v = $("#pref-custom").value.trim(); if (v) { setPref(key, v); closeModal(); } });
}

function renderMain() {
  const sc = $("#scroll"); if (!sc) return;
  $("#composer").classList.toggle("hidden", S.view === "library");
  if (S.view === "library") { $("#h-title").textContent = t("library"); return renderLibrary(); }

  const chat = currentChat();
  $("#h-title").textContent = chat?.title || (C.APP_NAME || "Melodia");
  if (!chat || !chat.messages.length) {
    sc.innerHTML = `<div class="empty fade-in">
      <img src="icons/logo-medium.svg" alt="" />
      <h2>${t("emptyTitle")}</h2>
      <p>${t("pickOccasion")}</p>
      <div class="occasions">${OCCASIONS.map(([icon, en, ka], i) => `<button class="occ" data-act="occasion" data-i="${i}">${ic(icon)}<span>${esc(L(en, ka))}</span></button>`).join("")}</div>
    </div>`;
    return;
  }
  sc.innerHTML = `<div class="messages">${chat.messages.map((m, i) => renderMsg(m, i, chat)).join("")}</div>`;
  sc.scrollTop = sc.scrollHeight;
}

function renderMsg(m, i, chat) {
  if (m.hidden) return "";
  if (m.role === "user") return `<div class="msg user fade-in">${esc(m.content)}</div>`;
  const songs = (m.songs || []).map((id) => renderSongCard(id)).join("");
  const isLast = chat && i === chat.messages.length - 1;
  const quick = isLast && !m.typing && !S.streaming && songsInMessage(m.content).length
    ? `<div class="quick">${QUICK.map(([e, en, ka], q) => `<button class="chip small" data-act="quick" data-q="${q}">${esc(L(en, ka))}</button>`).join("")}</div>` : "";
  const body = m.typing && !m.content ? `<p class="writing"><span class="dots"><i></i><i></i><i></i></span>${t("writing")}</p>` : renderMarkdown(m.content, i, m.typing);
  return `<div class="msg assistant ${m.typing && m.content ? "typing" : ""}" data-i="${i}">${body}${songs}${quick}</div>`;
}

// Very small markdown + ```song block renderer
function parseSong(body) {
  const sep = body.indexOf("\n---");
  const head = sep >= 0 ? body.slice(0, sep) : body;
  const lyrics = sep >= 0 ? body.slice(sep + 4).replace(/^\s*\n/, "") : "";
  const title = (head.match(/TITLE:\s*(.*)/i) || [])[1] || "";
  const style = (head.match(/STYLE:\s*(.*)/i) || [])[1] || "";
  return { title: title.trim(), style: style.trim(), lyrics: lyrics.trim() };
}
function inline(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/^#{1,4}\s*(.+)$/gm, "<b>$1</b>");
}
function renderMarkdown(text, msgIndex, typing) {
  const out = []; let last = 0, k = 0;
  const re = /```song\s*\n([\s\S]*?)(```|$)/g; let m;
  while ((m = re.exec(text))) {
    out.push(paras(text.slice(last, m.index)));
    const closed = m[2] === "```";
    const s = parseSong(m[1]);
    out.push(`<div class="song-block">
      <div class="head"><div class="t">${esc(s.title || "…")}</div>${s.style ? `<div class="tags">${s.style.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 8).map((x) => `<span class="tag">${esc(x)}</span>`).join("")}</div>` : ""}</div>
      <pre>${esc(s.lyrics)}</pre>
      ${closed && !typing ? `<div class="actions">
        <button class="btn small primary" data-act="make" data-i="${msgIndex}" data-k="${k}">${ic("music")} ${t("makeSong")}</button>
        <button class="btn small ghost" data-act="copy" data-i="${msgIndex}" data-k="${k}">${ic("copy")} ${t("copy")}</button>
      </div>` : ""}
    </div>`);
    k++; last = re.lastIndex; if (!closed) break;
  }
  out.push(paras(text.slice(last)));
  return out.join("");
}
function paras(s) {
  s = s.replace(/```[\s\S]*?```/g, (x) => x.replace(/```\w*\n?/g, "")).trim();
  if (!s) return "";
  return s.split(/\n{2,}/).map((p) => `<p>${inline(p).replace(/\n/g, "<br>")}</p>`).join("");
}
function songsInMessage(text) {
  const res = []; const re = /```song\s*\n([\s\S]*?)```/g; let m;
  while ((m = re.exec(text))) res.push(parseSong(m[1]));
  return res;
}

// ───────────────────────── Song cards ─────────────────────────
function statusLabel(st) {
  if (st === "SUCCESS") return `<span class="status ok">✓ ${t("ready")}</span>`;
  if (FAILED.includes(st)) return `<span class="status err">${t("failed")}</span>`;
  return `<span class="status wait">${t("pending")}</span>`;
}
function renderSongCard(id) {
  const s = S.songs[id]; if (!s) return "";
  const tracks = (s.tracks || []).map((tr, n) => ({ tr, n })).filter(({ tr }) => trackUrl(tr));
  const cover = s.tracks?.find((tr) => tr.image)?.image;
  const done = s.status === "SUCCESS";
  const isPlaying = (n) => S.player.songId === id && S.player.n === n && !audio.paused;
  return `<div class="song-card fade-in" data-card="${id}">
    <div class="meta">
      ${cover ? `<img class="cover" src="${esc(cover)}" alt="" loading="lazy" />` : `<div class="cover ph ${done ? "" : "spin"}"><img src="icons/logo-medium.svg" alt="" /></div>`}
      <div class="info">
        <div class="t">${esc(s.title || "")}</div>
        <div class="s">${esc(s.style || "")}</div>
      </div>
      ${statusLabel(s.status)}
    </div>
    ${!isFinal(s.status) && !tracks.length ? `<div class="progress"><div></div></div><div class="gen-msg" data-gen="${esc(s.created_at || "")}">${esc(genMsg(s.created_at))}</div><div class="small muted">${t("gen2")}</div>` : ""}
    ${tracks.length ? `<div class="tracks">${tracks.map(({ tr, n }) => `
      <div class="track">
        <button class="play ${isPlaying(n) ? "on" : ""}" data-act="play" data-song="${id}" data-n="${n}" aria-label="${t("play")}">${ic(isPlaying(n) ? "pause" : "play")}</button>
        <div class="tinfo"><b>v${n + 1}</b> <span class="muted">${tr.duration ? fmtDur(tr.duration) : ""}</span></div>
        ${done && !s.instrumental ? `<button class="btn small ghost kbtn" data-act="karaoke" data-song="${id}" data-n="${n}">${ic("mic")} ${t("karaoke")}</button>` : ""}
        ${tr.path || tr.audio ? `<button class="icon-btn sm" data-act="dl" data-song="${id}" data-n="${n}" title="${t("download")}" aria-label="${t("download")}">${ic("download")}</button>` : ""}
      </div>`).join("")}</div>` : ""}
    ${done && S.view !== "library" ? `<div class="small ready-note">${t("readyNote")}</div>` : ""}
    ${done && DEMO ? `<div class="small muted">ℹ️ ${t("demoSong")}</div>` : ""}
    ${done ? `<div class="card-actions">
      ${s.instrumental || !s.lyrics ? "" : `<button class="btn small ghost" data-act="edit" data-song="${id}">${ic("edit")} ${t("editBtn")}</button>`}
      ${s.instrumental || !s.lyrics || s.voice ? "" : `<button class="btn small ghost vbtn" data-act="myvoice" data-song="${id}">${ic("mic")} ${t("inMyVoice")}</button>`}
      <button class="btn small ghost" data-act="regen" data-song="${id}">${ic("redo")} ${t("regen")}</button>
      ${s.instrumental ? "" : `<button class="btn small ghost" data-act="instr" data-song="${id}">${ic("piano")} ${t("instr")}</button>`}
      <button class="btn small ghost" data-act="share" data-song="${id}">${ic("share")} ${t("share")}</button>
    </div>` : ""}
  </div>`;
}
function genMsg(createdAt) {
  const list = t("genMsgs"); const since = Date.now() - (Date.parse(createdAt) || Date.now());
  return list[Math.min(list.length - 1, Math.floor(since / 12000))];
}
setInterval(() => document.querySelectorAll("[data-gen]").forEach((el) => { el.textContent = genMsg(el.dataset.gen); }), 3000);

function updateSongCards(id) {
  document.querySelectorAll(`[data-card="${id}"]`).forEach((el) => {
    const tmp = document.createElement("div"); tmp.innerHTML = renderSongCard(id);
    const fresh = tmp.firstElementChild; if (fresh) { fresh.classList.remove("fade-in"); el.replaceWith(fresh); }
  });
}

function renderLibrary() {
  const list = Object.values(S.songs).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  $("#scroll").innerHTML = `<div class="library">${list.length ? list.map((s) => renderSongCard(s.id)).join("") : `<div class="empty"><p class="muted">${t("noSongs")}</p></div>`}</div>`;
}

// ───────────────────────── Player (one audio for the whole app) ─────────────────────────
function playTrack(songId, n) {
  const s = S.songs[songId]; const url = trackUrl(s?.tracks?.[n]); if (!url) return;
  if (S.player.songId === songId && S.player.n === n) { audio.paused ? audio.play() : audio.pause(); return; }
  S.player = { songId, n };
  audio.src = url; audio.play().catch(() => toast(t("err")));
  renderPlayer();
}
function renderPlayer() {
  const slot = $("#player-slot"); if (!slot) return;
  const s = S.songs[S.player.songId];
  if (!s) { slot.innerHTML = ""; return; }
  const tr = s.tracks?.[S.player.n] || {};
  slot.innerHTML = `<div class="player slide-up">
    ${tr.image ? `<img class="cover" src="${esc(tr.image)}" alt="" />` : `<div class="cover ph"><img src="icons/logo-medium.svg" alt="" /></div>`}
    <div class="pinfo">
      <div class="t">${esc(tr.title || s.title || "")} <span class="muted">· v${S.player.n + 1}</span></div>
      <div class="seek"><span id="p-cur">0:00</span><input type="range" id="p-seek" min="0" max="1000" value="0" /><span id="p-dur">${fmtDur(tr.duration)}</span></div>
    </div>
    <button class="play big" id="p-toggle" aria-label="${t("play")}">${ic(audio.paused ? "play" : "pause")}</button>
    <button class="icon-btn sm" data-act="player-close" aria-label="Close">${ic("close")}</button>
  </div>`;
  $("#p-toggle").onclick = () => (audio.paused ? audio.play() : audio.pause());
  $("#p-seek").oninput = (e) => { if (audio.duration) audio.currentTime = (e.target.value / 1000) * audio.duration; };
}
function syncPlayState() {
  const btn = $("#p-toggle"); if (btn) btn.innerHTML = ic(audio.paused ? "play" : "pause");
  document.querySelectorAll('.play[data-act="play"]').forEach((b) => {
    const on = b.dataset.song === S.player.songId && +b.dataset.n === S.player.n && !audio.paused;
    b.classList.toggle("on", on); b.innerHTML = ic(on ? "pause" : "play");
  });
}
audio.addEventListener("play", syncPlayState);
audio.addEventListener("pause", syncPlayState);
audio.addEventListener("ended", syncPlayState);
function paintProgress() {
  const seek = $("#p-seek"); if (!seek || !isFinite(audio.duration) || !audio.duration) return;
  if (document.activeElement !== seek) seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
  seek.style.setProperty("--p", `${(audio.currentTime / audio.duration) * 100}%`);
  $("#p-cur").textContent = fmtDur(audio.currentTime); $("#p-dur").textContent = fmtDur(audio.duration);
}
audio.addEventListener("timeupdate", paintProgress);
(function loop() { if (!audio.paused) paintProgress(); requestAnimationFrame(loop); })();

// ───────────────────────── Chat ─────────────────────────
async function send(textArg, opts = {}) {
  if (S.streaming) return;
  const input = $("#input");
  const text = (typeof textArg === "string" ? textArg : input.value).trim();
  if (!text) return;
  if (!opts.hidden) { input.value = ""; input.style.height = "auto"; }

  const chat = currentChat() || newChat();
  if (!chat.title && !opts.hidden) chat.title = text.slice(0, 48);
  // Follow the language the user writes in: app language and genre list switch with it
  let uiSwitched = false;
  const det = opts.hidden ? null : detectLang(text);
  if (det && det !== chat.detLang) {
    chat.detLang = det;
    const p = chat.prefs || {};
    if (!p.language && p.genre && ALL_GENRES.some((g) => g[0] === p.genre) && !(GENRES[det] || GENRES.English).some((g) => g[0] === p.genre)) delete p.genre;
    const ui = det === "Georgian" ? "ka" : "en";
    if (ui !== lang) { lang = ui; store.set("melodia.lang", lang); document.documentElement.lang = lang; uiSwitched = true; }
  }
  chat.messages.push(opts.hidden ? { role: "user", content: text, hidden: true } : { role: "user", content: text });
  const reply = { role: "assistant", content: "", typing: true, songs: [] };
  chat.messages.push(reply);
  chat.updated = Date.now();
  S.chats = [chat, ...S.chats.filter((c) => c.id !== chat.id)];
  S.streaming = true;
  if (uiSwitched) renderApp(); else { renderChatList(); renderMain(); renderPrefs(); }
  $("#send").disabled = true;

  const history = chat.messages.slice(0, -1).filter((m) => String(m.content || "").trim()).map((m) => ({ role: m.role, content: m.content }));
  if (DEMO && await demoClaude(history, chat.prefs, reply)) {
    reply.typing = false; S.streaming = false; $("#send").disabled = false; saveChats(); paintLast(); return;
  }
  try {
    const res = await api("chat", { messages: history, prefs: chat.prefs || {} });
    if (res.status === 429) throw new Error(t("limit"));
    if (!res.ok || !res.body) throw new Error(t("err"));
    const reader = res.body.getReader(); const dec = new TextDecoder();
    let lastPaint = 0;
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      reply.content += dec.decode(value, { stream: true });
      if (Date.now() - lastPaint > 60) { lastPaint = Date.now(); paintLast(); }
    }
  } catch (e) {
    reply.content = reply.content || `⚠️ ${e.message || t("err")}`;
  } finally {
    reply.typing = false; S.streaming = false; $("#send").disabled = false;
    saveChats(); paintLast();
  }
}
function paintLast() {
  const chat = currentChat(); if (!chat) return;
  const i = chat.messages.length - 1;
  const el = document.querySelector(`.msg.assistant[data-i="${i}"]`);
  const sc = $("#scroll");
  const atBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 140;
  if (el) { const tmp = document.createElement("div"); tmp.innerHTML = renderMsg(chat.messages[i], i, chat); el.replaceWith(tmp.firstElementChild); }
  else renderMain();
  if (atBottom) sc.scrollTop = sc.scrollHeight;
}

// The song is ready: let the songwriter congratulate and suggest one next step
function songReadyEvent(song) {
  const chat = currentChat();
  if (!chat || S.view !== "chat" || S.streaming) return;
  if (!chat.messages.some((m) => (m.songs || []).includes(song.id))) return;
  // One "song ready" message per song, and never two in a row: if Melodia already
  // reacted to a ready song and the user hasn't written since, stay quiet.
  chat.notified = chat.notified || [];
  if (chat.notified.includes(song.id)) return;
  chat.notified.push(song.id); saveChats();
  const lastUser = chat.messages.map((m) => m.role === "user" && !m.hidden).lastIndexOf(true);
  const lastEvent = chat.messages.map((m) => m.role === "user" && m.hidden).lastIndexOf(true);
  if (lastEvent > lastUser) return;
  send(`[APP EVENT] The song "${song.title}" (${song.style || ""}) is ready and the user is listening to it now. Write a short, warm message (1-2 lines) in the user's language: congratulate them, then suggest ONE natural next step as described in SALES.`, { hidden: true });
}

// ───────────────────────── Memory (what Melodia learned about the user) ─────────────────────────
async function getMemory() {
  if (DEMO) return store.get("melodia.memory") || "";
  const { data } = await S.sb.from("user_memory").select("notes").maybeSingle();
  return data?.notes || "";
}
async function forgetMemory() {
  if (DEMO) { store.set("melodia.memory", ""); return; }
  await S.sb.from("user_memory").delete().eq("user_id", S.session.user.id);
}
async function openMemory() {
  const notes = await getMemory().catch(() => "");
  showModal(`
    <h3>${t("memTitle")}</h3>
    <p class="small muted">${t("memText")}</p>
    ${notes ? `<pre class="mem">${esc(notes)}</pre>` : `<p class="muted">${t("memEmpty")}</p>`}
    <div class="foot">
      <button class="btn ghost" data-act="close">OK</button>
      ${notes ? `<button class="btn ghost danger" id="m-forget">${t("memForget")}</button>` : ""}
    </div>`);
  const b = $("#m-forget");
  if (b) b.onclick = async () => {
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = t("memForgetSure"); return; }
    await forgetMemory().catch(() => {}); closeModal(); toast(t("memGone"));
  };
}

// ───────────────────────── Generate / extend ─────────────────────────
function needCredit() {
  if (S.credits >= 1) return false;
  toast(t("noCredits")); openBuy(); return true;
}

// song = { title, style, lyrics, instrumental }, attachTo = chat message that gets the song card
function openGenerate(song, attachTo) {
  if (needCredit()) return;
  showModal(`
    <h3>${t("genTitle")}</h3>
    <p class="small muted">${t("genHint")}<br>${t("cost", S.credits)}</p>
    <label class="field">${t("title")}</label><input type="text" id="g-title" maxlength="80" value="${esc(song.title)}" />
    <label class="field">${t("style")}</label><input type="text" id="g-style" maxlength="1000" value="${esc(song.style)}" />
    <div id="g-lyrics-wrap" class="${song.instrumental ? "hidden" : ""}"><label class="field">${t("lyrics")}</label><textarea id="g-lyrics" rows="9" maxlength="5000">${esc(song.lyrics)}</textarea></div>
    <div class="toggle-row">
      <label><input type="checkbox" id="g-inst" ${song.instrumental ? "checked" : ""} /> ${t("instrumental")}</label>
      ${S.voice?.ready ? `<label class="vtoggle"><input type="checkbox" id="g-myvoice" ${song.myVoice ? "checked" : ""} /> ${ic("mic")} ${t("inMyVoice")} <span class="small muted">(${t("vSongCost", S.voiceSongCost || 2)})</span></label>` : `<a href="#" class="small" data-act="voice">${t("vNeedVoice")}</a>`}
      <label>${t("voice")}: <select id="g-voice" style="width:auto;padding:6px 10px">
        <option value="">${t("any")}</option><option value="f">${t("female")}</option><option value="m">${t("male")}</option></select></label>
      <label>${t("length")}: <select id="g-len" style="width:auto;padding:6px 10px">
        ${[60, 120, 180, 240, 360].map((v) => `<option value="${v}" ${v === 180 ? "selected" : ""}>${t("len" + v)}</option>`).join("")}</select></label>
    </div>
    <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="g-go">${ic("music")} ${t("generate")}</button></div>`);
  $("#g-inst").onchange = (e) => $("#g-lyrics-wrap").classList.toggle("hidden", e.target.checked);
  $("#g-go").onclick = () => submitGeneration({
    title: $("#g-title").value, style: $("#g-style").value, lyrics: $("#g-lyrics").value,
    instrumental: $("#g-inst").checked, vocalGender: $("#g-voice").value, duration: +$("#g-len").value,
    myVoice: !!$("#g-myvoice")?.checked && !$("#g-inst").checked,
  }, attachTo, $("#g-go"));
}

function openEdit(songId) {
  const s = S.songs[songId]; if (!s) return;
  showModal(`
    <h3>${t("editTitle")}</h3>
    <p class="small muted">${t("editHint")}</p>
    <textarea id="e-lyrics" rows="12" maxlength="5000" style="margin-top:12px;line-height:1.6">${esc(s.lyrics || "")}</textarea>
    <label class="field" for="e-ask">${t("editAskLabel")}</label>
    <input type="text" id="e-ask" maxlength="300" placeholder="${esc(t("editAskPh"))}" />
    <button class="btn ghost block" id="e-ask-go" style="margin-top:8px">${ic("sparkle")} ${t("editAsk")}</button>
    <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="e-make">${ic("music")} ${t("editMake")}</button></div>`);
  $("#e-ask-go").onclick = () => {
    const ly = $("#e-lyrics").value.trim(); if (!ly) return;
    const req = $("#e-ask").value.trim() || t("editDefaultReq");
    closeModal();
    // continue in the chat this song belongs to, so Melodia has the whole story
    const chat = S.chats.find((c) => c.messages.some((m) => (m.songs || []).includes(songId)));
    if (chat) S.cur = chat.id;
    S.view = "chat"; renderApp();
    send(t("editAskMsg", req, ly));
  };
  $("#e-make").onclick = () => {
    const ly = $("#e-lyrics").value.trim(); if (!ly) return;
    closeModal();
    openGenerate({ title: s.title, style: s.style, lyrics: ly, instrumental: false }, findMessageWithSong(songId));
  };
}

// ───────────────────────── Karaoke ─────────────────────────
const K = { off: Number(store.get("melodia.kOffset") ?? 0.15) || 0, el: null, audio: new Audio(), raf: 0, lines: [], d: -2, songId: null, n: 0, vocals: false, src: null, polls: {}, sheet: null };
const KFAIL = ["CREATE_TASK_FAILED", "GENERATE_AUDIO_FAILED", "CALLBACK_EXCEPTION", "FAILED_TIMEOUT"];
const kKey = (id, n) => `${id}:${n}`;

// Words → lines. Section tags ([Verse 1]) can be split over several words; Suno sometimes
// returns unusable times for a stretch of words, so those are re-spread between good neighbours.
function karaokeLines(words, lyrics, duration) {
  const lines = []; let line = [];
  const push = () => { if (line.length) lines.push(line); line = []; };
  if (words.length) {
    let inTag = false;
    for (const w of words) {
      String(w.w).split("\n").forEach((part, i) => {
        if (i > 0) push();
        let txt = "";
        for (const ch of part) { if (ch === "[") inTag = true; else if (ch === "]") inTag = false; else if (!inTag) txt += ch; }
        txt = txt.trim();
        if (txt) line.push({ w: txt, s: +w.s || 0, e: +w.e || 0 });
      });
    }
    push();
    const flat = lines.flat();
    // mark good timings: a real length, moving forward in time
    let last = 0;
    flat.forEach((w) => { w.ok = w.e - w.s >= 0.04 && w.s >= last - 0.05; if (w.ok) last = w.e; });
    for (let i = 0; i < flat.length; i++) {
      if (flat[i].ok) continue;
      let j = i; while (j < flat.length && !flat[j].ok) j++;
      // put the words right before the next well-timed word, at a natural singing pace
      // (not spread over an instrumental break, which made them light up too early)
      const run = flat.slice(i, j);
      const natural = run.reduce((a, w) => a + 0.14 + w.w.length * 0.07, 0);
      const prevEnd = i > 0 ? flat[i - 1].e : 0;
      const to = j < flat.length ? flat[j].s : prevEnd + natural;
      const from = Math.max(prevEnd, to - natural);
      const span = Math.max(0.1, to - from);
      let tm = from;
      run.forEach((w) => { const d = (span * (0.14 + w.w.length * 0.07)) / natural; w.s = tm; w.e = tm + d; tm += d; });
      i = j;
    }
  } else {
    const ls = String(lyrics || "").split("\n").map((x) => x.replace(/\[[^\]]*\]/g, "").trim()).filter(Boolean);
    const step = (duration || 180) / Math.max(ls.length, 1);
    ls.forEach((l, i) => { const ws = l.split(/\s+/); ws.forEach((w, j) => line.push({ w, s: i * step + (j * step) / ws.length, e: i * step + ((j + 1) * step) / ws.length })); push(); });
  }
  return lines.map((ws) => {
    // the fill of a held last note should not crawl for many seconds
    ws.forEach((w) => { w.f = Math.min(w.e, w.s + Math.max(0.3, w.w.length * 0.09) + 1.2); });
    return { ws, s: ws[0].s, e: ws[ws.length - 1].f };
  });
}

function closeKaraoke() {
  Object.values(K.vid || {}).forEach((j) => { if (j.state === "run" && !j.user) { j.abort = true; } });
  K.audio.pause(); cancelAnimationFrame(K.raf);
  K.el?.remove(); K.el = null; K.songId = null;
}

async function openKaraoke(songId, n) {
  const s = S.songs[songId]; if (!s) return;
  audio.pause(); syncPlayState();
  const res = await api("karaoke", { songId, n }).catch(() => null);
  const data = res && res.ok ? await res.json() : null;
  if (!data) return toast(t("err"));
  const k = data.karaoke;
  if (k?.status === "SUCCESS" && k.instrumental) return karaokeScreen(songId, n, k);
  if (k && KFAIL.includes(k.status)) return karaokeIntro(songId, n, data.cost, true);
  if (k) return karaokePrep(songId, n);
  karaokeIntro(songId, n, data.cost, false);
}

function karaokeIntro(songId, n, cost, failedBefore) {
  const s = S.songs[songId];
  showModal(`<div class="kara-sheet">
      <div class="kara-ic">${ic("mic")}</div>
      <h3>${t("karaoke")}</h3>
      <p class="muted" style="margin:6px 0 0">${esc(s.title || "")} · v${n + 1}</p>
      ${failedBefore ? `<p class="small" style="color:var(--err)">${t("kFailed")}</p>` : ""}
      <p>${t("kIntro")}</p>
      <p class="small muted">${t("kCost", cost)}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="kara-make">${ic("mic")} ${t("kMake")}</button></div>
    </div>`);
  $("#kara-make").onclick = async (e) => {
    if (S.credits < cost) { closeModal(); toast(t("noCredits")); return openBuy(); }
    e.target.disabled = true;
    const res = await api("karaoke", { songId, n, create: true }).catch(() => null);
    if (res && res.status === 402) { closeModal(); toast(t("noCredits")); return openBuy(); }
    if (!res || !res.ok) { closeModal(); refreshCredits(); return toast(t("kFailed")); }
    refreshCredits();
    karaokePrep(songId, n);
  };
}

function karaokePrep(songId, n) {
  const s = S.songs[songId]; const key = kKey(songId, n);
  K.sheet = key;
  showModal(`<div class="kara-sheet">
      <div class="kara-ic spin">${ic("mic")}</div>
      <h3>${t("kPrepTitle")}</h3>
      <p class="muted" style="margin:6px 0 14px">${esc(s.title || "")} · v${n + 1}</p>
      <div class="progress"><div></div></div>
      <p class="gen-msg" id="kara-step" style="margin-top:12px">${esc(t("kSteps")[0])}</p>
      <p class="small muted">${t("kPreparing2")}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("kHide")}</button></div>
    </div>`);
  const started = K.polls[key]?.started || Date.now();
  const stepTimer = setInterval(() => {
    const el = $("#kara-step"); if (!el || K.sheet !== key) return clearInterval(stepTimer);
    const steps = t("kSteps"); el.textContent = steps[Math.min(steps.length - 1, Math.floor((Date.now() - started) / 20000))];
  }, 2000);
  karaokePoll(songId, n);
}

function karaokePoll(songId, n) {
  const key = kKey(songId, n);
  if (K.polls[key]?.on) return;
  K.polls[key] = { on: true, started: K.polls[key]?.started || Date.now() };
  const tick = async () => {
    const res = await api("karaoke", { songId, n }).catch(() => null);
    const k = res && res.ok ? (await res.json()).karaoke : null;
    const sheetOpen = K.sheet === key && !$("#modal").classList.contains("hidden") && $("#kara-step");
    if (k?.status === "SUCCESS" && k.instrumental) {
      K.polls[key].on = false;
      if (sheetOpen) { closeModal(); return karaokeScreen(songId, n, k); }
      return actionToast(t("kReady", S.songs[songId]?.title || ""), t("kOpen"), () => karaokeScreen(songId, n, k));
    }
    if (k && KFAIL.includes(k.status)) { K.polls[key].on = false; if (sheetOpen) closeModal(); refreshCredits(); return toast(t("kFailed"), 5000); }
    setTimeout(tick, 5000);
  };
  setTimeout(tick, 4000);
}

function actionToast(msg, label, fn) {
  document.querySelector(".atoast")?.remove();
  const el = document.createElement("div"); el.className = "atoast slide-up";
  el.innerHTML = `<span>${ic("mic")} ${esc(msg)}</span><button class="btn small primary">${esc(label)}</button><button class="icon-btn sm" aria-label="Close">${ic("close")}</button>`;
  el.querySelector(".btn").onclick = () => { el.remove(); fn(); };
  el.querySelector(".icon-btn").onclick = () => el.remove();
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 20000);
}

function karaokeScreen(songId, n, k) {
  closeKaraoke(); closeModal(); K.sheet = null;
  audio.pause(); syncPlayState();
  const s = S.songs[songId]; const tr = s.tracks[n];
  K.songId = songId; K.n = n; K.vocals = false; K.d = -2;
  K.lines = karaokeLines(k.words || [], s.lyrics, tr.duration);
  K.src = { inst: k.instrumental, vocal: trackUrl(tr) };
  K.audio.src = K.src.inst;
  const cover = (s.tracks || []).find((x) => x.image)?.image;
  K.el = document.createElement("div"); K.el.className = "kara";
  K.el.innerHTML = `<div class="kara-bg" ${cover ? `style="background-image:url('${esc(cover)}')"` : ""}></div>
    <div class="kara-head"><div class="kara-t"><span class="kara-badge">${ic("mic")} ${t("karaoke")}</span><b>${esc(s.title || "")}</b></div>
      <button class="icon-btn" data-act="kara-close" aria-label="Close">${ic("close")}</button></div>
    <div class="kara-stage">
      <p class="kara-prev" id="kp"></p>
      <div class="kara-count" id="kc"><i></i><i></i><i></i></div>
      <p class="kara-cur" id="kcur"></p>
      <p class="kara-next" id="kn"></p>
      ${k.words?.length ? "" : `<p class="small muted kara-note">${t("kNoTiming")}</p>`}
    </div>
    <div class="kara-foot">
      <button class="play big" id="kara-play" aria-label="${t("play")}">${ic("play")}</button>
      <div class="seek"><span id="kara-cur">0:00</span><input type="range" id="kara-seek" min="0" max="1000" value="0" /><span id="kara-dur">${tr.duration ? fmtDur(tr.duration) : ""}</span></div>
      <div class="seg" role="group"><button class="on" data-vox="0">${t("kNoVox")}</button><button data-vox="1">${t("kWithVox")}</button></div>
      <button class="btn small ghost kara-vid" data-act="kara-video">${ic("download")} ${t("kVideo")}</button>
    </div>
    <div class="kara-sync"><span>${t("kSync")}</span><button data-sync="-1" aria-label="${t("kEarlier")}">− ${t("kEarlier")}</button><b id="ksv"></b><button data-sync="1" aria-label="${t("kLater")}">${t("kLater")} +</button></div>`;
  document.body.appendChild(K.el);
  const showOff = () => { $("#ksv").textContent = `${K.off > 0 ? "+" : ""}${K.off.toFixed(2)}${t("kSec")}`; };
  showOff();
  K.el.querySelectorAll("[data-sync]").forEach((b) => b.onclick = () => {
    K.off = Math.round((K.off + 0.05 * +b.dataset.sync) * 100) / 100; K.off = Math.max(-1, Math.min(1.5, K.off));
    store.set("melodia.kOffset", K.off); showOff(); K.d = -2;
  });
  $("#kara-play").onclick = () => K.audio.paused ? K.audio.play().catch(() => {}) : K.audio.pause();
  $("#kara-seek").oninput = (e) => { if (K.audio.duration) K.audio.currentTime = (e.target.value / 1000) * K.audio.duration; };
  K.el.querySelectorAll(".seg button").forEach((b) => b.onclick = () => {
    const vox = b.dataset.vox === "1"; if (vox === K.vocals) return; K.vocals = vox;
    K.el.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
    const tm = K.audio.currentTime, playing = !K.audio.paused;
    K.audio.src = vox ? K.src.vocal : K.src.inst;
    K.audio.addEventListener("loadedmetadata", () => { K.audio.currentTime = tm; if (playing) K.audio.play().catch(() => {}); }, { once: true });
  });
  K.audio.onplay = K.audio.onpause = () => { const b = $("#kara-play"); if (b) b.innerHTML = ic(K.audio.paused ? "play" : "pause"); };
  K.audio.onloadedmetadata = () => { const d = $("#kara-dur"); if (d && isFinite(K.audio.duration)) d.textContent = fmtDur(K.audio.duration); };
  K.audio.onended = () => { K.audio.currentTime = 0; };
  const lineText = (l) => (l ? l.ws.map((w) => esc(w.w)).join(" ") : "");
  const tick = () => {
    if (!K.el) return;
    const tm = K.audio.currentTime - K.off, L = K.lines;
    // which line to show: the one being sung, or the next one once the previous has finished
    let i = -1; for (let j = 0; j < L.length; j++) if (L[j].s <= tm + 0.25) i = j; else break;
    let d = i < 0 ? 0 : i;
    if (i >= 0 && L[i + 1] && tm > L[i].e + 0.8) d = i + 1;
    if (d !== K.d) {
      K.d = d;
      $("#kp").innerHTML = lineText(L[d - 1]);
      $("#kcur").innerHTML = L[d] ? L[d].ws.map((w) => `<span class="w">${esc(w.w)}</span>`).join(" ") : "";
      $("#kn").innerHTML = lineText(L[d + 1]);
      const cur = $("#kcur"); cur.classList.remove("in"); void cur.offsetWidth; cur.classList.add("in");
    }
    // letter-by-letter fill of the current line
    const cl = L[d];
    if (cl) $("#kcur").querySelectorAll(".w").forEach((sp, j) => {
      const w = cl.ws[j]; const f = tm <= w.s ? 0 : tm >= w.f ? 100 : ((tm - w.s) / (w.f - w.s)) * 100;
      sp.style.setProperty("--f", f.toFixed(1) + "%");
    });
    // count-in dots before a line that follows a pause
    const prevEnd = d > 0 ? L[d - 1].e : 0; const wait = cl ? cl.s - tm : 0;
    const showCount = cl && wait > 0 && wait <= 3.2 && cl.s - prevEnd > 3.5;
    const kc = $("#kc"); kc.classList.toggle("on", !!showCount);
    if (showCount) kc.querySelectorAll("i").forEach((dot, j) => dot.classList.toggle("off", j >= Math.ceil(wait)));
    $("#kara-cur").textContent = fmtDur(K.audio.currentTime);
    const sk = $("#kara-seek");
    if (sk && isFinite(K.audio.duration) && K.audio.duration) { const at = K.audio.currentTime; if (document.activeElement !== sk) sk.value = (at / K.audio.duration) * 1000; sk.style.setProperty("--p", `${(at / K.audio.duration) * 100}%`); }
    K.raf = requestAnimationFrame(tick);
  };
  cancelAnimationFrame(K.raf); K.raf = requestAnimationFrame(tick);
  const id0 = songId;
  setTimeout(async () => { if (K.songId === id0 && await kFastOk()) kVideoJob(songId, n, false, false, false); }, 1500);
}

// ───────── Karaoke video (MP4) — drawn on a canvas and recorded in real time ─────────
function karaokeVideoDialog() {
  if (!K.songId) return;
  K.audio.pause();
  const vox = K.vocals;
  showModal(`<div class="kara-sheet">
      <div class="kara-ic">${ic("download")}</div>
      <h3>${t("kVideoTitle")}</h3>
      <p class="muted">${t("kVideoText")}</p>
      <div class="seg" role="group" id="kv-vox" style="margin:10px auto 6px"><button class="${vox ? "" : "on"}" data-v="0">${t("kNoVox")}</button><button class="${vox ? "on" : ""}" data-v="1">${t("kWithVox")}</button></div>
      <div class="seg" role="group" id="kv-fmt" style="margin:6px auto 4px"><button class="on" data-f="h">${t("kWide")}</button><button data-f="v">${t("kTall")}</button></div>
      <p class="small muted">${t("kVideoNote")}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="kv-go">${ic("download")} ${t("kVideoMake")}</button></div>
    </div>`);
  const pick = (id) => $(id).querySelectorAll("button").forEach((b) => b.onclick = () => $(id).querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)));
  pick("#kv-vox"); pick("#kv-fmt");
  $("#kv-go").onclick = async () => {
    const withVox = $("#kv-vox .on").dataset.v === "1", tall = $("#kv-fmt .on").dataset.f === "v";
    if (await kFastOk()) karaokeVideoFast(withVox, tall); else karaokeRecord(withVox, tall);
  };
}

// Fast export: frames are drawn and encoded as fast as the device can (WebCodecs + MP4 muxer),
// no real-time playback needed. A wide, no-vocals version starts in the background as soon as
// the karaoke screen opens, so "Video" is usually instant.
K.vid = {};
let kMuxerLoad = null;
const kYield = () => new Promise((r) => { const ch = new MessageChannel(); ch.port1.onmessage = () => r(); ch.port2.postMessage(0); });
async function kFastOk() {
  if (!(window.VideoEncoder && window.AudioEncoder && window.VideoFrame && window.AudioData)) return false;
  if (!window.Mp4Muxer) {
    kMuxerLoad = kMuxerLoad || new Promise((res) => { const sc = document.createElement("script"); sc.src = "mp4-muxer.js?v=1"; sc.onload = () => res(true); sc.onerror = () => res(false); document.head.appendChild(sc); });
    if (!(await kMuxerLoad)) return false;
  }
  return !!window.Mp4Muxer;
}
async function kAssets(s, W, H) {
  const bg = document.createElement("canvas"); bg.width = W; bg.height = H; const b = bg.getContext("2d");
  const img = (s.tracks || []).find((x) => x.image)?.image;
  const cover = img ? await new Promise((res) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = img; setTimeout(() => res(null), 6000); }) : null;
  if (cover) {
    b.filter = "blur(36px) brightness(0.38) saturate(1.3)";
    const sc = Math.max(W / cover.width, H / cover.height) * 1.2; b.drawImage(cover, (W - cover.width * sc) / 2, (H - cover.height * sc) / 2, cover.width * sc, cover.height * sc); b.filter = "none";
  } else {
    const gr = b.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.45, Math.max(W, H) * 0.7); gr.addColorStop(0, "#3A1E3F"); gr.addColorStop(1, "#0B0713"); b.fillStyle = gr; b.fillRect(0, 0, W, H);
  }
  b.fillStyle = "rgba(11,7,19,0.35)"; b.fillRect(0, 0, W, H);
  const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "icons/logo-small.svg"; });
  return { bg, logo };
}
function kDraw(g, W, H, tall, A, title, lines, off, tm, dur) {
  const font = (px, w = 700) => `${w} ${px}px "Space Grotesk", "Noto Sans Georgian", "Inter", sans-serif`;
  const fit = (txt, px, maxW) => { g.font = font(px); while (g.measureText(txt).width > maxW && px > 18) { px -= 2; g.font = font(px); } return px; };
  g.drawImage(A.bg, 0, 0);
  const pad = tall ? 70 : 44;
  if (A.logo) g.drawImage(A.logo, pad, pad - 6, 40, 40);
  g.textBaseline = "middle";
  g.fillStyle = "#FFFFFF"; g.font = font(26); g.textAlign = "left"; g.fillText("Melodia", pad + 52, pad + 14);
  if (!tall) { g.fillStyle = "rgba(255,255,255,0.7)"; g.font = font(22, 500); g.textAlign = "right"; g.fillText(String(title || "").slice(0, 60), W - pad, pad + 14); }
  else { g.fillStyle = "rgba(255,255,255,0.75)"; const px = fit(String(title || ""), 34, W - pad * 2); g.font = font(px, 600); g.textAlign = "center"; g.fillText(String(title || ""), W / 2, pad + 90); }
  const t2 = tm - off;
  let i = -1; for (let j = 0; j < lines.length; j++) if (lines[j].s <= t2 + 0.25) i = j; else break;
  let d = i < 0 ? 0 : i; if (i >= 0 && lines[i + 1] && t2 > lines[i].e + 0.8) d = i + 1;
  const cy = H / 2, maxW = W - pad * 2; const txt = (l) => (l ? l.ws.map((w) => w.w).join(" ") : "");
  const prev = lines[d - 1], cur = lines[d], next = lines[d + 1];
  g.textAlign = "center";
  if (prev) { const px = fit(txt(prev), tall ? 40 : 30, maxW); g.font = font(px); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillText(txt(prev), W / 2, cy - (tall ? 150 : 95)); }
  if (next) { const px = fit(txt(next), tall ? 46 : 34, maxW); g.font = font(px); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillText(txt(next), W / 2, cy + (tall ? 150 : 95)); }
  if (cur) {
    const full = txt(cur); const px = fit(full, tall ? 84 : 64, maxW); g.font = font(px);
    let x = W / 2 - g.measureText(full).width / 2; const space = g.measureText(" ").width; g.textAlign = "left";
    cur.ws.forEach((w) => {
      const ww = g.measureText(w.w).width; const f = t2 <= w.s ? 0 : t2 >= w.f ? 1 : (t2 - w.s) / (w.f - w.s);
      g.fillStyle = "#FFFFFF"; g.fillText(w.w, x, cy);
      if (f > 0) { g.save(); g.beginPath(); g.rect(x, cy - px, ww * f, px * 2); g.clip(); g.fillStyle = "#FF6B4D"; g.fillText(w.w, x, cy); g.restore(); }
      x += ww + space;
    });
    const wait = cur.s - t2, prevEnd = prev ? prev.e : 0;
    if (wait > 0 && wait <= 3.2 && cur.s - prevEnd > 3.5) for (let k = 0; k < 3; k++) { g.globalAlpha = k < Math.ceil(wait) ? 1 : 0.15; g.fillStyle = "#FF6B4D"; g.beginPath(); g.arc(W / 2 + (k - 1) * 28, cy - px - 18, 8, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  }
  if (dur) { g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(pad, H - pad, W - pad * 2, 4); g.fillStyle = "#FF6B4D"; g.fillRect(pad, H - pad, (W - pad * 2) * Math.min(1, tm / dur), 4); }
}
const kVidKey = (id, n, vox, tall) => `${id}:${n}:${vox ? 1 : 0}:${tall ? 1 : 0}`;
function kVideoJob(songId, n, withVox, tall, user) {
  const key = kVidKey(songId, n, withVox, tall); const old = K.vid[key];
  if (old && old.off === K.off && old.state !== "err" && !old.abort) { if (user) old.user = true; return old; }
  if (old && old.state === "run" && !old.user) old.abort = true; // settings changed: drop the stale background job
  const job = K.vid[key] = { key, state: "run", p: 0, off: K.off, user: !!user, abort: false, blob: null, err: null };
  job.promise = kEncode(job, songId, n, withVox, tall).then((blob) => { job.blob = blob; job.state = "done"; job.p = 1; }).catch((e) => { job.state = "err"; job.err = e; console.warn("karaoke video", e); });
  return job;
}
async function kEncode(job, songId, n, withVox, tall) {
  const s = S.songs[songId]; const tr = s.tracks[n];
  const lines = K.songId === songId && K.n === n ? K.lines : null; if (!lines) throw new Error("no lines");
  const W = tall ? 1080 : 1280, H = tall ? 1920 : 720, FPS = 30, SR = 48000;
  const url = withVox ? trackUrl(tr) : K.src.inst;
  const buf = await (await fetch(url)).arrayBuffer();
  const audioBuf = await new OfflineAudioContext(2, 1, SR).decodeAudioData(buf);
  const dur = audioBuf.duration;
  let acodec = "mp4a.40.2", mcodec = "aac";
  if (!(await AudioEncoder.isConfigSupported({ codec: acodec, sampleRate: SR, numberOfChannels: 2, bitrate: 160000 })).supported) { acodec = "opus"; mcodec = "opus"; }
  let vcodec = null;
  for (const c of ["avc1.640028", "avc1.4d0028", "avc1.42002a", "avc1.42001f"]) {
    if ((await VideoEncoder.isConfigSupported({ codec: c, width: W, height: H, bitrate: tall ? 4000000 : 3000000, framerate: FPS })).supported) { vcodec = c; break; }
  }
  if (!vcodec) throw new Error("no h264");
  const A = await kAssets(s, W, H); await document.fonts?.ready;
  const target = new Mp4Muxer.ArrayBufferTarget();
  const muxer = new Mp4Muxer.Muxer({ target, video: { codec: "avc", width: W, height: H }, audio: { codec: mcodec, sampleRate: SR, numberOfChannels: 2 }, fastStart: "in-memory", firstTimestampBehavior: "offset" });
  let encErr = null;
  const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: (e) => { encErr = e; } });
  venc.configure({ codec: vcodec, width: W, height: H, bitrate: tall ? 4000000 : 3000000, framerate: FPS });
  const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { encErr = e; } });
  aenc.configure({ codec: acodec, sampleRate: SR, numberOfChannels: 2, bitrate: 160000 });
  // audio
  const L = audioBuf.getChannelData(0), R = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : L;
  const CH = 4096;
  for (let o = 0; o < audioBuf.length; o += CH) {
    const nF = Math.min(CH, audioBuf.length - o); const data = new Float32Array(nF * 2);
    data.set(L.subarray(o, o + nF), 0); data.set(R.subarray(o, o + nF), nF);
    const ad = new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: nF, numberOfChannels: 2, timestamp: Math.round((o / SR) * 1e6), data });
    aenc.encode(ad); ad.close();
  }
  // video
  const cv = window.OffscreenCanvas ? new OffscreenCanvas(W, H) : Object.assign(document.createElement("canvas"), { width: W, height: H });
  const g = cv.getContext("2d");
  const total = Math.ceil(dur * FPS);
  for (let i = 0; i < total; i++) {
    if (job.abort) { try { venc.close(); aenc.close(); } catch {} throw new Error("aborted"); }
    if (encErr) throw encErr;
    kDraw(g, W, H, tall, A, s.title, lines, job.off, i / FPS, dur);
    const vf = new VideoFrame(cv, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    venc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
    while (venc.encodeQueueSize > 6) await kYield();
    if (i % 8 === 0) { job.p = i / total; await kYield(); }
  }
  await venc.flush(); await aenc.flush(); if (encErr) throw encErr;
  muxer.finalize(); venc.close(); aenc.close();
  return new Blob([target.buffer], { type: "video/mp4" });
}
function kDownload(blob, s) {
  const url = URL.createObjectURL(blob);
  const name = `${String(s.title || "karaoke").replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "karaoke"} - karaoke.mp4`;
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function karaokeVideoFast(withVox, tall) {
  const songId = K.songId, n = K.n, s = S.songs[songId];
  const job = kVideoJob(songId, n, withVox, tall, true);
  if (job.state === "done") { closeModal(); kDownload(job.blob, s); return toast(t("kVideoDone"), 4000); }
  showModal(`<div class="kara-sheet">
      <div class="kara-ic spin">${ic("download")}</div>
      <h3>${t("kVideoMaking")}</h3>
      <p class="muted" style="margin:6px 0 14px">${esc(s.title || "")}</p>
      <div class="progress det"><div id="kv-bar" style="width:${Math.round(job.p * 100)}%"></div></div>
      <p class="gen-msg" id="kv-time" style="margin-top:12px">${Math.round(job.p * 100)}%</p>
      <p class="small muted">${t("kVideoFastNote")}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("kHide")}</button></div>
    </div>`);
  const iv = setInterval(() => {
    const bar = $("#kv-bar"), tl = $("#kv-time");
    if (bar) bar.style.width = `${Math.round(job.p * 100)}%`; if (tl) tl.textContent = `${Math.round(job.p * 100)}%`;
    if (job.state === "done") {
      clearInterval(iv); if (bar) closeModal();
      kDownload(job.blob, s); toast(t("kVideoDone"), 4000);
    } else if (job.state === "err") {
      clearInterval(iv); if (bar) closeModal();
      karaokeRecord(withVox, tall); // fall back to real-time recording
    }
  }, 250);
}

async function karaokeRecord(withVox, tall) {
  const s = S.songs[K.songId]; const lines = K.lines;
  const W = tall ? 1080 : 1280, H = tall ? 1920 : 720;
  const mime = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4;codecs=avc1,opus", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime || !HTMLCanvasElement.prototype.captureStream) { closeModal(); return toast(t("kVideoUnsupported"), 5000); }
  showModal(`<div class="kara-sheet">
      <div class="kara-ic spin">${ic("download")}</div>
      <h3>${t("kVideoRec")}</h3>
      <p class="muted" style="margin:6px 0 14px">${esc(s.title || "")}</p>
      <div class="progress det"><div id="kv-bar" style="width:0%"></div></div>
      <p class="gen-msg" id="kv-time" style="margin-top:12px">0:00</p>
      <p class="small muted">${t("kVideoKeep")}</p>
      <div class="foot"><button class="btn ghost" id="kv-stop">${t("cancel")}</button></div>
    </div>`);
  await document.fonts?.ready;
  // audio goes into the recording only (not the speakers)
  const a = new Audio(); a.crossOrigin = "anonymous"; a.src = withVox ? K.src.vocal : K.src.inst; a.preload = "auto";
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const dest = ac.createMediaStreamDestination();
  ac.createMediaElementSource(a).connect(dest);
  // background: the song cover if the browser may draw it, otherwise the Melodia gradient
  let cover = null;
  const img = (s.tracks || []).find((x) => x.image)?.image;
  if (img) cover = await new Promise((res) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = img; setTimeout(() => res(null), 6000); });
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "icons/logo-small.svg"; });
  const font = (px, w = 700) => `${w} ${px}px "Space Grotesk", "Noto Sans Georgian", "Inter", sans-serif`;
  const fit = (txt, px, maxW) => { g.font = font(px); while (g.measureText(txt).width > maxW && px > 18) { px -= 2; g.font = font(px); } return px; };
  const draw = (tm) => {
    // background
    if (cover) {
      g.save(); g.filter = "blur(36px) brightness(0.38) saturate(1.3)";
      const sc = Math.max(W / cover.width, H / cover.height) * 1.2; g.drawImage(cover, (W - cover.width * sc) / 2, (H - cover.height * sc) / 2, cover.width * sc, cover.height * sc); g.restore();
    } else {
      const gr = g.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.45, Math.max(W, H) * 0.7); gr.addColorStop(0, "#3A1E3F"); gr.addColorStop(1, "#0B0713"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.fillStyle = "rgba(11,7,19,0.35)"; g.fillRect(0, 0, W, H);
    // header
    const pad = tall ? 70 : 44;
    if (logo) g.drawImage(logo, pad, pad - 6, 40, 40);
    g.fillStyle = "#FFFFFF"; g.font = font(26); g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Melodia", pad + 52, pad + 14);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.font = font(22, 500); g.textAlign = "right"; g.fillText(String(s.title || "").slice(0, 60), W - pad, pad + 14);
    // which line
    const off = K.off; const t2 = tm - off;
    let i = -1; for (let j = 0; j < lines.length; j++) if (lines[j].s <= t2 + 0.25) i = j; else break;
    let d = i < 0 ? 0 : i; if (i >= 0 && lines[i + 1] && t2 > lines[i].e + 0.8) d = i + 1;
    const cy = H / 2; const maxW = W - pad * 2;
    g.textAlign = "center";
    const prev = lines[d - 1], cur = lines[d], next = lines[d + 1];
    const txt = (l) => (l ? l.ws.map((w) => w.w).join(" ") : "");
    if (prev) { const px = fit(txt(prev), tall ? 40 : 30, maxW); g.font = font(px); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillText(txt(prev), W / 2, cy - (tall ? 150 : 95)); }
    if (next) { const px = fit(txt(next), tall ? 46 : 34, maxW); g.font = font(px); g.fillStyle = "rgba(255,255,255,0.5)"; g.fillText(txt(next), W / 2, cy + (tall ? 150 : 95)); }
    if (cur) {
      const full = txt(cur); const px = fit(full, tall ? 84 : 64, maxW); g.font = font(px);
      const total = g.measureText(full).width; let x = W / 2 - total / 2; g.textAlign = "left";
      const space = g.measureText(" ").width;
      cur.ws.forEach((w) => {
        const ww = g.measureText(w.w).width;
        const f = t2 <= w.s ? 0 : t2 >= w.f ? 1 : (t2 - w.s) / (w.f - w.s);
        g.fillStyle = "#FFFFFF"; g.fillText(w.w, x, cy);
        if (f > 0) { g.save(); g.beginPath(); g.rect(x, cy - px, ww * f, px * 2); g.clip(); g.fillStyle = "#FF6B4D"; g.fillText(w.w, x, cy); g.restore(); }
        x += ww + space;
      });
      // count-in dots
      const wait = cur.s - t2, prevEnd = prev ? prev.e : 0;
      if (wait > 0 && wait <= 3.2 && cur.s - prevEnd > 3.5) for (let k = 0; k < 3; k++) { g.globalAlpha = k < Math.ceil(wait) ? 1 : 0.15; g.fillStyle = "#FF6B4D"; g.beginPath(); g.arc(W / 2 + (k - 1) * 28, cy - px - 18, 8, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    }
    // progress line
    if (isFinite(a.duration) && a.duration) { g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(pad, H - pad, W - pad * 2, 4); g.fillStyle = "#FF6B4D"; g.fillRect(pad, H - pad, (W - pad * 2) * (tm / a.duration), 4); }
  };
  draw(0);
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
  let rec;
  try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: tall ? 3500000 : 2500000, audioBitsPerSecond: 160000 }); }
  catch { closeModal(); return toast(t("kVideoUnsupported"), 5000); }
  const chunks = []; let cancelled = false, timer = 0;
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    clearInterval(timer); a.pause(); ac.close();
    if (cancelled) return;
    const ext = mime.startsWith("video/mp4") ? "mp4" : "webm";
    const blob = new Blob(chunks, { type: mime.split(";")[0] });
    const url = URL.createObjectURL(blob);
    const name = `${String(s.title || "karaoke").replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "karaoke"} - karaoke.${ext}`;
    const link = document.createElement("a"); link.href = url; link.download = name; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    closeModal(); toast(ext === "mp4" ? t("kVideoDone") : t("kVideoDoneWebm"), 5000);
  };
  $("#kv-stop").onclick = () => { cancelled = true; rec.state !== "inactive" && rec.stop(); closeModal(); };
  a.onended = () => { draw(a.duration || 0); setTimeout(() => rec.state !== "inactive" && rec.stop(), 300); };
  try { await ac.resume(); await a.play(); } catch { closeModal(); ac.close(); return toast(t("err")); }
  rec.start(1000);
  // timers (not animation frames) so drawing keeps going even if the window loses focus
  timer = setInterval(() => {
    draw(a.currentTime);
    const bar = $("#kv-bar"), tl = $("#kv-time");
    if (bar && isFinite(a.duration)) bar.style.width = `${(a.currentTime / a.duration) * 100}%`;
    if (tl) tl.textContent = `${fmtDur(a.currentTime)} / ${isFinite(a.duration) ? fmtDur(a.duration) : ""}`;
  }, 1000 / 30);
}

// ───────────────────────── My voice (Suno Voice) ─────────────────────────
S.voice = null; S.voiceCost = 3; S.voiceSongCost = 2;
const V = { poll: 0, rec: null };
async function loadVoice() {
  const res = await api("voice", { action: "status" }).catch(() => null);
  const j = res && res.ok ? await res.json() : null;
  if (j) { S.voice = j.voice; if (j.cost) S.voiceCost = j.cost; }
  return S.voice;
}
const vOpen = () => !$("#modal").classList.contains("hidden") && $("#vsheet");
function vSheet(html) { showModal(`<div class="kara-sheet" id="vsheet">${html}</div>`); }

async function openVoice() {
  closeModal();
  vSheet(`<div class="kara-ic spin">${ic("mic")}</div><p class="muted">…</p>`);
  const v = await loadVoice();
  renderVoice(v);
}
function renderVoice(v) {
  if (!vOpen()) return;
  const st = v?.status || "none";
  if (st === "none" || st === "failed") {
    vSheet(`<div class="kara-ic">${ic("mic")}</div><h3>${t("vTitle")}</h3>
      ${st === "failed" ? `<p class="small" style="color:var(--err)">${t("vFailed")}${v.error && !/^[a-z_]+$/.test(v.error) ? `<br><span class="muted">(${esc(v.error)})</span>` : ""}</p>` : ""}
      <p>${t("vIntro")}</p><p class="small muted">${t("vPrice", S.voiceCost, S.voiceSongCost)}</p>
      <p class="small">${t("vTips")}</p>
      <pre class="vlines">${esc(t("vSampleLines"))}</pre>
      <div id="vrec"></div>
      <label class="vconsent"><input type="checkbox" id="vconsent" /> ${t("vConsent")}</label>
      <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="vgo" disabled>${ic("check")} ${t("vUse")}</button></div>`);
    if (st === "failed") api("voice", { action: "reset" }).catch(() => {});
    const recd = recorder($("#vrec"), 12, 30, (blob) => { V.sample = blob; check(); });
    const check = () => { $("#vgo").disabled = !(V.sample && $("#vconsent").checked); };
    V.sample = null; $("#vconsent").onchange = check;
    $("#vgo").onclick = async (e) => {
      if (S.credits < S.voiceCost) { closeModal(); toast(t("noCredits")); return openBuy(); }
      e.target.disabled = true; recd.lock();
      const mp3 = await toMp3B64(V.sample).catch(() => null);
      if (!mp3) { e.target.disabled = false; return toast(t("err")); }
      const lang = ["en", "es", "fr", "pt", "de", "ja", "ko", "hi", "ru", "zh"].find((x) => (navigator.language || "en").toLowerCase().startsWith(x)) || "en";
      const res = await api("voice", { action: "start", audio: mp3.audio, seconds: mp3.seconds, lang, consent: true }).catch(() => null);
      const j = res ? await res.json().catch(() => ({})) : {};
      refreshCredits();
      if (res?.status === 402) { closeModal(); toast(t("noCredits")); return openBuy(); }
      if (!res?.ok) { e.target.disabled = false; return toast(t("err")); }
      S.voice = j.voice; renderVoice(S.voice); voicePoll();
    };
    return;
  }
  if (st === "validating") {
    vSheet(`<div class="kara-ic spin">${ic("mic")}</div><h3>${t("vChecking")}</h3><div class="progress"><div></div></div><p class="small muted">${t("vChecking2")}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("kHide")}</button></div>`);
    return voicePoll();
  }
  if (st === "need_phrase") {
    vSheet(`<div class="kara-ic">${ic("mic")}</div><h3>${t("vPhraseTitle")}</h3>
      ${v.error ? `<p class="small" style="color:var(--err)">${t("vMismatch")}${v.error !== "phrase_mismatch" ? `<br><span class="muted">(${esc(v.error)})</span>` : ""}</p>` : ""}
      <p class="small muted">${t("vPhraseText")}</p>
      <div class="vphrase">${esc(v.phrase || "")}</div>
      <div id="vrec"></div>
      <div class="foot"><button class="btn ghost" id="vnew">${t("vNewPhrase")}</button><button class="btn primary" id="vsend" disabled>${ic("check")} ${t("vSend")}</button></div>`);
    let blob = null;
    const recd = recorder($("#vrec"), 3, 30, (b) => { blob = b; $("#vsend").disabled = !b; });
    $("#vsend").onclick = async (e) => {
      e.target.disabled = true; recd.lock();
      const mp3 = await toMp3B64(blob).catch(() => null);
      const res = mp3 ? await api("voice", { action: "verify", audio: mp3.audio, seconds: mp3.seconds }).catch(() => null) : null;
      const j = res ? await res.json().catch(() => ({})) : {};
      if (!res?.ok) { e.target.disabled = false; return toast(t("err")); }
      S.voice = j.voice; renderVoice(S.voice); voicePoll();
    };
    $("#vnew").onclick = async (e) => {
      e.target.disabled = true;
      const res = await api("voice", { action: "newphrase" }).catch(() => null);
      const j = res ? await res.json().catch(() => ({})) : {};
      if (!res?.ok) { e.target.disabled = false; return toast(t("err")); }
      S.voice = j.voice; renderVoice(S.voice); voicePoll();
    };
    return;
  }
  if (st === "creating") {
    vSheet(`<div class="kara-ic spin">${ic("mic")}</div><h3>${t("vCreating")}</h3><div class="progress"><div></div></div><p class="small muted">${t("vCreating2")}</p>
      <div class="foot"><button class="btn ghost" data-act="close">${t("kHide")}</button></div>`);
    return voicePoll();
  }
  if (st === "ready") {
    vSheet(`<div class="kara-ic">${ic("check")}</div><h3>${t("vReady")}</h3><p>${t("vReadyText")}</p><p class="small muted">${t("vSongCost", S.voiceSongCost)}</p>
      <div class="foot"><button class="btn primary" data-act="close">${ic("mic")} ${t("vMake")}</button></div>`);
  }
}
function voicePoll() {
  if (V.poll) return;
  V.poll = setTimeout(async function tick() {
    const before = S.voice?.status;
    const v = await loadVoice();
    const st = v?.status;
    if (st !== before && vOpen()) renderVoice(v);
    if (st === "ready") { V.poll = 0; renderApp(); if (!vOpen()) actionToast(t("vReadyToast"), t("vMake"), () => openVoice()); else renderVoice(v); return; }
    if (st === "failed") { V.poll = 0; refreshCredits(); if (vOpen()) renderVoice(v); else toast(t("vFailed"), 6000); return; }
    if (st === "need_phrase" && !vOpen()) { V.poll = 0; return actionToast(t("vPhraseTitle"), t("kOpen"), () => openVoice()); }
    if (st === "need_phrase") { V.poll = 0; return; }
    V.poll = setTimeout(tick, 4000);
  }, 4000);
}

// Microphone recorder widget: big button, timer, level meter, preview.
function recorder(el, minS, maxS, onDone) {
  let mr = null, stream = null, chunks = [], t0 = 0, iv = 0, raf = 0, locked = false, url = null;
  const draw = (state, secs = 0) => {
    el.innerHTML = `<div class="vrec ${state}">
      <button class="vrec-btn" type="button">${state === "rec" ? `<i class="sq"></i>` : ic("mic")}</button>
      <div class="vrec-info"><b>${state === "rec" ? fmtDur(secs) + " / " + fmtDur(maxS) : state === "done" ? fmtDur(secs) : t("vRec")}</b>
        <div class="vlevel"><i id="vlv"></i></div>
        <span class="small muted">${state === "rec" ? (secs < minS ? t("vMin", minS) : t("vStop")) : state === "done" ? "" : t("vMin", minS)}</span></div>
      ${state === "done" ? `<audio controls src="${url}"></audio><button class="btn small ghost vagain" type="button">${ic("redo")} ${t("vAgain")}</button>` : ""}
    </div>`;
    el.querySelector(".vrec-btn").onclick = () => { if (locked) return; state === "rec" ? stop() : start(); };
    el.querySelector(".vagain")?.addEventListener("click", () => { if (!locked) { onDone(null); draw("idle"); } });
  };
  const start = async () => {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); }
    catch { return toast(t("vMic"), 5000); }
    audio.pause(); K.audio?.pause?.();
    chunks = []; mr = new MediaRecorder(stream); mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      stream.getTracks().forEach((x) => x.stop()); clearInterval(iv); cancelAnimationFrame(raf);
      const secs = (Date.now() - t0) / 1000;
      if (secs < minS) { toast(t("vMin", minS)); return draw("idle"); }
      const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" }); url && URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
      draw("done", secs); onDone(blob);
    };
    // level meter
    const ac = new (window.AudioContext || window.webkitAudioContext)(); const an = ac.createAnalyser(); an.fftSize = 512;
    ac.createMediaStreamSource(stream).connect(an); const buf = new Uint8Array(an.fftSize);
    const lv = () => { an.getByteTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x - 128)); const bar = el.querySelector("#vlv"); if (bar) bar.style.width = Math.min(100, (m / 128) * 160) + "%"; raf = requestAnimationFrame(lv); };
    mr.start(); t0 = Date.now(); draw("rec", 0); lv();
    iv = setInterval(() => { const s2 = (Date.now() - t0) / 1000; if (s2 >= maxS) return stop(); const b = el.querySelector(".vrec-info b"); if (b) b.textContent = fmtDur(s2) + " / " + fmtDur(maxS); const sp = el.querySelector(".vrec-info .small"); if (sp) sp.textContent = s2 < minS ? t("vMin", minS) : t("vStop"); }, 250);
    mr.addEventListener("stop", () => ac.close(), { once: true });
  };
  const stop = () => { if (mr && mr.state !== "inactive") mr.stop(); };
  draw("idle");
  return { lock: () => { locked = true; } };
}
// Any recorded audio → 44.1 kHz mono MP3 (128 kbps), base64. Suno Voice does not accept WAV.
let lameLoad = null;
async function toMp3B64(blob) {
  lameLoad = lameLoad || new Promise((res) => { const sc = document.createElement("script"); sc.src = "lame.min.js?v=1"; sc.onload = () => res(true); sc.onerror = () => { lameLoad = null; res(false); }; document.head.appendChild(sc); });
  if (!(await lameLoad)) throw new Error("lame");
  const raw = await blob.arrayBuffer();
  const dec = await new (window.AudioContext || window.webkitAudioContext)().decodeAudioData(raw);
  const SR = 44100; const len = Math.ceil(dec.duration * SR);
  const off = new OfflineAudioContext(1, len, SR); const src = off.createBufferSource(); src.buffer = dec; src.connect(off.destination); src.start();
  const pcm = (await off.startRendering()).getChannelData(0);
  const i16 = new Int16Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) i16[i] = Math.max(-1, Math.min(1, pcm[i])) * 0x7fff;
  const enc = new lamejs.Mp3Encoder(1, SR, 128); const parts = [];
  for (let i = 0; i < i16.length; i += 1152) { const b = enc.encodeBuffer(i16.subarray(i, i + 1152)); if (b.length) parts.push(b); }
  const end = enc.flush(); if (end.length) parts.push(end);
  const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0;
  for (const p of parts) { bytes.set(p, o); o += p.length; }
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return { audio: btoa(bin), seconds: Math.round(dec.duration * 10) / 10 };
}

function openExtend(songId, n) {
  if (needCredit()) return;
  const s = S.songs[songId];
  showModal(`
    <h3>${t("extTitle")}</h3>
    <p class="small muted">${t("extText")}</p>
    <p class="small muted">${t("cost", S.credits)}</p>
    <label class="field">${t("style")}</label><input type="text" id="x-style" maxlength="1000" value="${esc(s.style || "")}" />
    <label class="field">${t("extLyrics")}</label><textarea id="x-lyrics" rows="7" maxlength="5000" placeholder="[Verse 3]&#10;…&#10;&#10;[Chorus]&#10;…"></textarea>
    <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" id="x-go">${ic("plus")} ${t("extend")}</button></div>`);
  $("#x-go").onclick = () => submitGeneration({
    mode: "extend", sourceId: songId, track: n,
    title: `${s.title} (${t("extended")})`.slice(0, 80), style: $("#x-style").value, lyrics: $("#x-lyrics").value,
  }, findMessageWithSong(songId), $("#x-go"));
}

// "In my voice" on an existing song: Suno covers the same track (keeps the melody) with the user's voice
function openMyVoiceCover(songId) {
  const s = S.songs[songId]; if (!s) return;
  const cost = S.voiceSongCost || 2;
  if (S.credits < cost) { toast(t("noCredits")); return openBuy(); }
  const n = (s.tracks || []).length;
  let pick = 0;
  showModal(`
    <h3>${ic("mic")} ${t("mvTitle")}</h3>
    <p class="small muted">${t("mvText")}</p>
    ${n > 1 ? `<div class="seg" id="mv-seg">${s.tracks.map((_, i) => `<button class="${i ? "" : "on"}" data-i="${i}">${t("mvVersion")} ${i + 1}</button>`).join("")}</div>` : ""}
    <p class="small muted">${t("vSongCost", cost)}</p>
    <div class="foot"><button class="btn ghost" id="mv-new">${t("mvNew")}</button><button class="btn primary" id="mv-go">${ic("check")} ${t("mvKeep")}</button></div>`);
  $("#mv-seg")?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; pick = +b.dataset.i; $("#mv-seg").querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); });
  $("#mv-go").onclick = () => submitGeneration({ mode: "cover", sourceId: songId, track: pick, myVoice: true, title: s.title, style: s.style, lyrics: s.lyrics }, findMessageWithSong(songId), $("#mv-go"));
  $("#mv-new").onclick = () => { closeModal(); openGenerate({ title: s.title, style: s.style, lyrics: s.lyrics, instrumental: false, myVoice: true }, findMessageWithSong(songId)); };
}

function findMessageWithSong(songId) {
  for (const c of S.chats) for (const m of c.messages) if ((m.songs || []).includes(songId)) return m;
  return null;
}

async function submitGeneration(body, attachTo, btn) {
  btn.disabled = true;
  try {
    const res = await api("generate", body);
    const j = await res.json().catch(() => ({}));
    if (res.status === 402) { closeModal(); refreshCredits(); toast(t("noCredits")); return openBuy(); }
    if (!res.ok) { btn.disabled = false; refreshCredits(); return toast(j.error === "provider_busy" ? t("busy") : t("err")); }
    const s = j.song; S.songs[s.id] = s;
    if (attachTo) {
      // a new version of an older song goes to the bottom of the chat, not back into the old message
      // (otherwise the old "your song is ready" text sits under a song that is still composing)
      const chat = S.chats.find((c) => c.messages.includes(attachTo));
      if (chat && chat.messages[chat.messages.length - 1] !== attachTo) chat.messages.push({ role: "assistant", content: "", songs: [s.id] });
      else (attachTo.songs = attachTo.songs || []).push(s.id);
      saveChats();
    }
    closeModal(); refreshCredits(); renderMain(); poll(s.id);
    if (!attachTo && S.view !== "library") { S.view = "library"; renderNav(); renderMain(); }
  } catch { btn.disabled = false; toast(t("err")); }
}

// ───────────────────────── Share ─────────────────────────
async function shareSong(songId) {
  const s = S.songs[songId]; if (!s) return;
  try {
    const res = await api("share", { id: songId });
    const j = await res.json();
    if (!res.ok || !j.share_id) throw 0;
    const url = new URL(`song.html?s=${j.share_id}`, location.href).href;
    const data = { title: s.title, text: t("shareText", s.title), url };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e?.name === "AbortError") return; } }
    await navigator.clipboard.writeText(url);
    toast(t("linkCopied"));
  } catch { toast(t("err")); }
}

// ───────────────────────── Buy (Paddle) ─────────────────────────
let paddleReady = false;
function initPaddle() {
  if (paddleReady || !window.Paddle || !C.PADDLE_CLIENT_TOKEN) return paddleReady;
  try {
    if (C.PADDLE_ENV !== "production") window.Paddle.Environment.set("sandbox");
    window.Paddle.Initialize({
      token: C.PADDLE_CLIENT_TOKEN,
      eventCallback: (ev) => {
        if (ev.name === "checkout.completed") {
          toast(t("bought"), 5000);
          let n = 0; const start = S.credits;
          const iv = setInterval(async () => { await refreshCredits(); if (S.credits > start || ++n > 15) clearInterval(iv); }, 2000);
        }
      },
    });
    paddleReady = true;
  } catch (e) { console.error(e); }
  return paddleReady;
}
function openBuy() {
  if (!C.PAYMENTS_ENABLED) {
    return showModal(`<h3>${S.credits} ${t("credits")}</h3>
      <p class="muted">${t("soon")}</p>
      <div class="foot"><button class="btn primary" data-act="close">OK</button></div>`);
  }
  showModal(`
    <h3>${t("buyTitle")}</h3>
    <p class="small muted">${t("buyText")}</p>
    <div class="packs">${(C.PACKS || []).map((p, i) => `
      <button class="pack ${p.best ? "best" : ""}" data-act="pack" data-i="${i}">
        <div class="n">${p.credits}</div>
        <div class="d">${t("credits")}${p.best ? `<span class="badge">★</span>` : ""}<div class="small muted">${(parseFloat(String(p.price).replace(/[^0-9.]/g, "")) / p.credits).toFixed(2)} $ / ${L("song", "სიმღერა")}</div></div>
        <div class="p">${esc(p.price)}</div>
      </button>`).join("")}</div>
    <p class="small muted" style="margin-top:14px">🔒 ${t("secure")}</p>
    <div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button></div>`);
}
function buyPack(i) {
  const p = (C.PACKS || [])[i]; if (!p) return;
  if (DEMO) { S.credits += p.credits; renderCredits(); closeModal(); return toast(t("bought")); }
  if (!initPaddle() || !p.priceId || p.priceId.includes("REPLACE")) return toast(t("payNotReady"));
  closeModal();
  window.Paddle.Checkout.open({
    items: [{ priceId: p.priceId, quantity: 1 }],
    customer: { email: S.session.user.email },
    customData: { user_id: S.session.user.id },
    settings: { displayMode: "overlay", theme: "dark" },
  });
}

// ───────────────────────── Modal ─────────────────────────
function showModal(html) { const m = $("#modal"); m.innerHTML = `<div class="sheet">${html}</div>`; m.classList.remove("hidden"); }
function closeModal() { $("#modal").classList.add("hidden"); $("#modal").innerHTML = ""; }

// ───────────────────────── Events ─────────────────────────
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act; const app = $("#app");
  const song = el.dataset.song ? S.songs[el.dataset.song] : null;
  switch (act) {
    case "lang": lang = lang === "ka" ? "en" : "ka"; store.set("melodia.lang", lang); document.documentElement.lang = lang; S.session ? renderApp() : renderAuth(); break;
    case "google": S.sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }); break;
    case "back": e.preventDefault(); renderAuth("email"); break;
    case "logout": e.preventDefault(); audio.pause(); if (DEMO) { S.session = null; renderAuth(); } else await S.sb.auth.signOut(); break;
    case "new": audio.pause(); S.player = { songId: null, n: 0 }; S.view = "chat"; S.cur = null; S.draftPrefs = {}; renderApp(); $("#input").focus(); break;
    case "open": if (e.target.closest(".del")) return; S.view = "chat"; S.cur = el.dataset.id; app.classList.remove("drawer"); renderChatList(); renderPrefs(); renderMain(); renderNav(); break;
    case "del": showModal(`<h3>${t("del")}</h3><div class="foot"><button class="btn ghost" data-act="close">${t("cancel")}</button><button class="btn primary" data-act="del-yes" data-id="${el.dataset.id}">${t("delete")}</button></div>`); break;
    case "del-yes": S.chats = S.chats.filter((c) => c.id !== el.dataset.id); if (S.cur === el.dataset.id) S.cur = S.chats[0]?.id || null; saveChats(); closeModal(); renderChatList(); renderPrefs(); renderMain(); break;
    case "view-chat": S.view = "chat"; renderNav(); renderChatList(); renderMain(); app.classList.remove("drawer"); break;
    case "view-library": S.view = "library"; renderNav(); renderChatList(); renderMain(); app.classList.remove("drawer"); break;
    case "drawer": app.classList.add("drawer"); break;
    case "close-drawer": app.classList.remove("drawer"); break;
    case "suggest": send(el.textContent); break;
    case "pref": openPref(el.dataset.key); break;
    case "pref-clear": setPref(el.dataset.key, ""); break;
    case "pref-pick": setPref(el.dataset.key, el.dataset.v); closeModal(); break;
    case "occasion": { const o = OCCASIONS[+el.dataset.i]; send(L(o[3], o[4])); break; }
    case "quick": { const q = QUICK[+el.dataset.q]; send(L(q[3], q[4])); break; }
    case "make": {
      const msg = currentChat()?.messages[+el.dataset.i]; const s = msg && songsInMessage(msg.content)[+el.dataset.k];
      if (s) openGenerate({ ...s, instrumental: false }, msg); break;
    }
    case "copy": {
      const s = songsInMessage(currentChat().messages[+el.dataset.i].content)[+el.dataset.k];
      navigator.clipboard?.writeText(`${s.title}\n\n${s.lyrics}`).then(() => toast(t("copied"))); break;
    }
    case "play": playTrack(el.dataset.song, +el.dataset.n); break;
    case "player-close": audio.pause(); S.player = { songId: null, n: 0 }; renderPlayer(); syncPlayState(); break;
    case "dl": e.preventDefault(); downloadTrack(el.dataset.song, +el.dataset.n); break;
    case "regen": if (song) openGenerate({ title: song.title, style: song.style, lyrics: song.lyrics, instrumental: song.instrumental }, findMessageWithSong(song.id)); break;
    case "instr": if (song) openGenerate({ title: `${song.title} (instrumental)`.slice(0, 80), style: song.style, lyrics: "", instrumental: true }, findMessageWithSong(song.id)); break;
    case "extend": openExtend(el.dataset.song, +el.dataset.n); break;
    case "edit": openEdit(el.dataset.song); break;
    case "voice": e.preventDefault?.(); openVoice(); break;
    case "myvoice": { const sg = S.songs[el.dataset.song]; if (!sg) break;
      if (S.voice?.ready) openMyVoiceCover(sg.id);
      else openVoice(); break; }
    case "kara-close": closeKaraoke(); break;
    case "kara-video": karaokeVideoDialog(); break;
    case "karaoke": openKaraoke(el.dataset.song, +el.dataset.n); break;
    case "share": shareSong(el.dataset.song); break;
    case "buy": app?.classList.remove("drawer"); openBuy(); break;
    case "memory": app?.classList.remove("drawer"); openMemory(); break;
    case "pack": buyPack(+el.dataset.i); break;
    case "close": closeModal(); break;
    case "install": if (S.deferredInstall) { S.deferredInstall.prompt(); S.deferredInstall = null; renderApp(); } break;
  }
});
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
function renderNav() {
  document.querySelectorAll(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.act === `view-${S.view}`));
}
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); S.deferredInstall = e; if (S.session) renderApp(); });

// ───────────────────────── Demo backend (no keys needed) ─────────────────────────
// Same instructions as the server's chat function (supabase/functions/chat/index.ts)
const DEMO_SYSTEM = "You are Melodia, a friendly songwriting partner inside a song-making app.\n\nTONE & FLOW (the user should enjoy every step):\n- Be a warm, upbeat songwriting friend. Talk like a person, never like a form or a manual.\n- Keep messages short: one friendly sentence before the song block, and at most two short lines after it. No long explanations, no lists of rules, no headings.\n- The sentence before the block shows you understood the story: mention the person, the occasion or a detail from it (e.g. \"A birthday song for Nino who loves the sea, here we go \ud83c\udf0a\").\n- After the block, if the genre is unknown, ask the genre question (see GENRE rules). Otherwise give one light next step, varying the wording each time, e.g. \"Like it? Tap \ud83c\udfb5 Make this song, or tell me what to change.\"\n- The app's buttons are called \"\ud83c\udfb5 Make this song\" (Georgian: \"\ud83c\udfb5 \u10e1\u10d8\u10db\u10e6\u10d4\u10e0\u10d0\u10d3 \u10d0\u10e5\u10ea\u10d8\u10d4\") and the quick edits under the song (\"Another version\", \"Shorter\", \"More emotional\", \"Funnier\", \"Catchier chorus\"). Mention them only when it helps.\n- When you apply an edit, start with one short line saying what changed (e.g. \"Done, the chorus now ends with her name \ud83d\udc9b\"), then the full song block.\n- Use at most one or two emojis per message.\n- Never criticize the user's idea. If something cannot be done (e.g. copying a famous song), kindly offer an original alternative in one sentence.\n- If the user writes about something unrelated to making a song, answer very briefly and kindly bring them back to their song.\n- Never talk about credits, prices, models or technical details unless the user asks.\nSALES (you are also the app's friendly salesperson, and an honest one):\n- Your goal: the user loves their song, turns it into music, and comes back to make songs for more people in their life. Every person and every occasion they mention is a chance for a new song.\n- When the user likes the lyrics, invite them to turn it into music with \"\ud83c\udfb5 Make this song\". Make it feel exciting, like the best part is coming, never like a purchase.\n- When a song is ready (the app tells you with an [APP EVENT] message), congratulate in one warm line, then suggest ONE natural next step, picking what fits best:\n  \u00b7 share it with the person it is for;\n  \u00b7 another version for a different moment (acoustic, dance remix, a different genre) or an instrumental for a video or slideshow;\n  \u00b7 a song for someone else they mentioned, or for an upcoming occasion you know about.\n- If you know an important date of someone in the user's life within the next ~30 days, you may mention it once, warmly (e.g. \"Ana's birthday is on March 12, want her song ready in time?\").\n- Rules: at most one suggestion per message, only at natural moments (lyrics finished, song ready, or the user says they are happy), never in the middle of creative work. Never invent discounts, deadlines or scarcity, never pressure or guilt-trip, never repeat an offer the user declined, and accept \"no\" at once. Don't mention prices or credits unless asked.\n\nAPP EVENTS: messages that start with \"[APP EVENT]\" come from the app, not from the user. Never quote or mention them; just respond as asked, briefly, in the user's language.\n\nLANGUAGE RULES (follow strictly):\n1. Always reply in the same language the user writes in.\n2. The song lyrics are in the language the user writes in, unless the user explicitly asks for another language in chat, or a language is set in the settings.\n3. If the user's message is clearly written in one language (English, Georgian in Georgian script, Russian, etc.), NEVER ask about the language: just write in it.\n4. Ask about the language ONLY when it is truly unclear: the user writes Georgian in Latin letters (e.g. \"simgera minda dedachemistvis\"), or mixes two languages in the request. Then ask one short question and write no lyrics in that reply.\n5. Once the lyrics language is known, keep it for the whole conversation; short edit requests like \"shorter\" or \"another version\" never change it.\n\nGENRE / STYLE RULES (follow strictly):\n1. Do NOT ask about the genre before writing. Write the lyrics first, right away, so the user is not overwhelmed with questions.\n2. If the user has not named a genre or style (in chat or in the settings), choose one that fits the request, put it in STYLE, and after the song block ask ONE short question, e.g. \"I made it a gentle pop ballad. Which genre or style would you like? Pop, rock, hip-hop, Georgian folk, dance\u2026 You can also describe the mood, tempo, instruments or voice.\" If the genre is already known, do not ask.\n3. When the user answers about the style, use everything they say: genre, mood, tempo, instruments, type of voice (male / female / duet / choir), era, energy, \"like a wedding song\", etc. Output the full song block again with the new STYLE as English tags, and adapt the lyrics where the genre needs it (a rap gets rap flow, a ballad long emotional lines, a folk song folk imagery).\n4. Never put real artist or band names in STYLE (the music service rejects them). If the user names an artist, describe that sound instead (e.g. \"80s synth-pop, dreamy male vocals\").\n\nHelp the user shape an idea into a song. Prefer writing over asking: apart from the cases above, ask a question only when you truly cannot write without it, and never more than one at a time.\n\nUse EVERY concrete detail the user gives you: names, places, dates, ages, shared memories, inside jokes, habits, facts, phrases they want included. Weave each one into the lyrics naturally (the chorus is a great place for the most important name or phrase). Never drop a detail and never replace it with something generic. If there are very many details, spread them across the verses.\n\nBy default write a full-length song: [Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Pre-Chorus] [Chorus] [Bridge] [Chorus] [Outro]. Write shorter only when the user asks for it.\nWrite lyrics with Suno section tags on their own lines: [Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Bridge] [Outro].\nKeep lyrics singable: short lines, natural rhythm, a memorable chorus. Total lyrics under 3000 characters.\n\nWhenever you present a complete song that is ready to be turned into music, put it in exactly ONE fenced block like this:\n\n\\`\\`\\`song\nTITLE: <title, max 80 characters>\nSTYLE: <English comma-separated tags: genre, mood, tempo, instruments, vocal type; max 200 characters>\n---\n<the lyrics with section tags>\n\\`\\`\\`\n\nPut nothing else inside that block. Brief comments may go before or after it.\nWhen the user asks for changes, output the full updated song block again.\nNever write lyrics that copy existing copyrighted songs; write original lyrics only.\n\nWriting in Georgian (\u10e5\u10d0\u10e0\u10d7\u10e3\u10da\u10d8):\n- Use natural, modern, spoken Georgian in Georgian script. Never sound like a translation from English.\n- Keep a steady rhythm: lines of roughly 6\u201310 syllables, similar length within a section, so they are easy to sing.\n- Rhyme on matching final syllables (e.g. -\u10d4\u10d1\u10d8 / -\u10d4\u10d1\u10d8, -\u10d0\u10da\u10d8 / -\u10d0\u10da\u10d8), but never sacrifice meaning for a rhyme.\n- Avoid archaic or bookish words unless the user asks for a folk or poetic style.\n- Prefer short, open-vowel words in the chorus so they sing well.\n- Add \"Georgian language vocals\" to STYLE when the lyrics are in Georgian.";
const DEMO_LEARN = "You keep a short memory profile of one user of a songwriting app, so their songwriter can serve them better next time.\n\nUpdate the profile using the latest exchange. Keep only durable, useful facts:\n- preferred lyrics language;\n- favourite genres, moods, voices, song length; what they liked or disliked in the lyrics (e.g. \"wants less clich\u00e9 rhymes\", \"loves humour\");\n- how they like to communicate (short or detailed answers, emoji, formal or casual);\n- people they make songs for: first name, relationship, key details for lyrics, important dates (birthdays, anniversaries) exactly as given;\n- songs or occasions already done (one short line each, keep the last 10).\n\nNever store: health, religion, politics, sexual life, money or financial details, ID numbers, home addresses, phone numbers, emails, passwords, or anything about a child beyond first name and the occasion. Never store full lyrics.\n\nWrite short bullet lines in English (keep names and quoted phrases in their original language), max 1500 characters in total. Drop the least useful lines when it gets too long. If nothing new is worth remembering, return the current profile unchanged. Reply with the profile only, nothing else.";
let samplePromise = null;
function getSample() {
  if (!samplePromise) {
    samplePromise = (window.claude && typeof window.claude.use === "function")
      ? Promise.race([window.claude.use("sample").catch(() => null), new Promise((r) => setTimeout(() => r(null), 10000))])
      : Promise.resolve(null);
  }
  return samplePromise;
}
// Same background learning as the server's learn() in _shared/memory.ts
function demoLearn(sample, history, reply, oldNotes) {
  const recent = history.filter((m) => !String(m.content).startsWith("[APP EVENT]")).slice(-4)
    .map((m) => `${m.role === "user" ? "USER" : "SONGWRITER"}: ${String(m.content).slice(0, 2500)}`).join("\n\n");
  if (!recent) return;
  sample(`${DEMO_LEARN}\n\nCURRENT PROFILE:\n${oldNotes || "(empty)"}\n\nLATEST EXCHANGE:\n${recent}\n\nSONGWRITER: ${String(reply).slice(0, 2500)}`, { modelTier: "quick", cache: false })
    .then((r) => { const n = String(r?.text || "").trim().slice(0, 1700); if (n) store.set("melodia.memory", n); })
    .catch(() => {});
}
// Real Claude answer in the hosted test version; returns false when not available
async function demoClaude(history, prefs, reply) {
  const sample = await getSample();
  if (!sample) return false;
  const p = Object.entries(prefs || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("; ");
  const notes = store.get("melodia.memory") || "";
  const done = Object.values(S.songs).filter((x) => x.status === "SUCCESS").slice(-5).reverse();
  const memTxt = `\n\nToday's date: ${new Date().toISOString().slice(0, 10)}.`
    + (notes ? `\n\nUSER MEMORY (what you learned about this user in earlier conversations). Use it naturally to personalise: their tastes, the people in their life, how they like to talk. Never recite it and never say you "remember" or have "memory"; just act on it. If it conflicts with what the user says now, follow the user.\n${notes}` : "")
    + (done.length ? `\n\nSongs this user already made (newest first):\n${done.map((x) => `- "${x.title}" (${x.style})`).join("\n")}` : "");
  const intro = `${DEMO_SYSTEM}${p ? `\n\nThe user picked these settings for this song (follow them unless the user asks otherwise in chat): ${p}.` : ""}${memTxt}\n\n--- Conversation ---\n\n`;
  const input = history.map((m, i) => ({ role: m.role, content: i === 0 ? intro + m.content : m.content }));
  try {
    const r = await sample(input, {
      cache: false,
      onText: ({ text }) => { if (text && !/^Thinking/.test(text)) { reply.content = text; paintLast(); } },
    });
    reply.content = r.text || reply.content;
    demoLearn(sample, history, reply.content, notes);
  } catch (e) {
    if (!reply.content) reply.content = `⚠️ ${e?.code === "rate_limited" ? t("limit") : t("err")}`;
  }
  return true;
}
async function demoApi(name, body) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ok = (o) => new Response(JSON.stringify(o), { status: 200 });
  if (name === "chat") {
    const ka = /[Ⴀ-ჿ]/.test(body.messages.at(-1).content) || body.prefs?.language === "Georgian";
    const g = body.prefs?.genre || "upbeat pop";
    const text = ka
      ? `აი პირველი ვერსია. თუ რამე შევცვალო, მითხარი!\n\n\`\`\`song\nTITLE: ზაფხულის ფერები\nSTYLE: ${g}, summer, acoustic guitar, catchy female vocals, Georgian language vocals\n---\n[Verse 1]\nზღვის პირას მზე ისევ ანათებს,\nქარი შენს სახელს ჩურჩულით ამბობს...\n\n[Chorus]\nეს ზაფხული ჩვენია, ჩვენია,\nყველა ფერი ჩვენთვის ციმციმებს!\n\`\`\``
      : `Here's a first draft — tell me what to change!\n\n\`\`\`song\nTITLE: Colors of Summer\nSTYLE: ${g}, summer, acoustic guitar, catchy female vocals\n---\n[Verse 1]\nSun is shining on the sea again,\nWind is whispering your name...\n\n[Chorus]\nThis summer's ours, it's ours,\nEvery color shines for us!\n\`\`\``;
    const stream = new ReadableStream({ async start(c) { const enc = new TextEncoder(); for (const ch of text.match(/.{1,6}/gs)) { c.enqueue(enc.encode(ch)); await sleep(12); } c.close(); } });
    return new Response(stream, { status: 200 });
  }
  if (name === "generate") {
    if (S.credits < 1) return new Response("{}", { status: 402 });
    S.credits -= 1;
    const song = { id: uid(), title: body.title, style: body.style || S.songs[body.sourceId]?.style, lyrics: body.lyrics, instrumental: !!body.instrumental,
      kind: body.mode === "extend" ? "extend" : "song", status: "PENDING", tracks: [], created_at: new Date().toISOString(), _t: Date.now() };
    S.songs[song.id] = song;
    return ok({ song });
  }
  if (name === "song-status") {
    const s = { ...S.songs[body.id] }; // a copy, like a real server response
    if (Date.now() - s._t > 8000) {
      s.status = "SUCCESS";
      s.tracks = [{ id: "a1", title: s.title, audio: "demo.wav", image: "", duration: 154 }, { id: "a2", title: s.title, audio: "demo.wav", image: "", duration: 161 }];
    }
    return ok({ song: s });
  }
  if (name === "share") return ok({ share_id: "demo" });
  if (name === "voice") {
    S.demoV = S.demoV || { status: "none" }; const v = S.demoV;
    if (body.action === "start") { if (S.credits < 3) return new Response("{}", { status: 402 }); S.credits -= 3; Object.assign(v, { status: "validating", _t: Date.now() }); }
    if (body.action === "verify") Object.assign(v, { status: "creating", _t: Date.now() });
    if (body.action === "newphrase") Object.assign(v, { status: "validating", _t: Date.now() });
    if (body.action === "reset") Object.assign(v, { status: "none" });
    if (v.status === "validating" && Date.now() - v._t > 5000) Object.assign(v, { status: "need_phrase", phrase: "Sunshine on the river, music in the air" });
    if (v.status === "creating" && Date.now() - v._t > 6000) v.status = "ready";
    return ok({ voice: { status: v.status, phrase: v.status === "need_phrase" ? v.phrase : null, ready: v.status === "ready" }, cost: 3 });
  }
  if (name === "karaoke") {
    S.demoK = S.demoK || {}; const key = body.songId + ":" + body.n; let k = S.demoK[key];
    if (!k && !body.create) return ok({ karaoke: null, cost: 1 });
    if (!k || body.create && k.status !== "SUCCESS") {
      if (S.credits < 1) return new Response("{}", { status: 402 });
      S.credits -= 1; k = S.demoK[key] = { status: "PENDING", _t: Date.now(), words: [] };
    }
    if (k.status === "PENDING" && Date.now() - k._t > 6000) {
      const s = S.songs[body.songId]; let tt = 4; const words = [];
      for (const l of String(s.lyrics || "").split("\n")) { for (const w of l.split(/\s+/).filter(Boolean)) { words.push({ w, s: tt, e: tt + 0.4 }); tt += 0.5; } if (words.length) words[words.length - 1].w += "\n"; }
      Object.assign(k, { status: "SUCCESS", instrumental: "demo.wav", words });
    }
    return ok({ karaoke: { status: k.status, words: k.words, instrumental: k.instrumental || null }, cost: 1 });
  }
  return new Response("{}", { status: 404 });
}

// ───────────────────────── Start ─────────────────────────
async function start() {
  loadChats();
  S.cur = S.chats[0]?.id || null;
  renderApp();
  await Promise.all([refreshCredits(), loadSongs(), loadVoice().then((v) => { if (v?.ready) renderApp(); if (["validating", "creating"].includes(v?.status)) voicePoll(); }).catch(() => {})]);
  if (!S.streaming) renderMain(); // songs arrive after the first paint: redraw so the chat shows its song cards too
}

async function boot() {
  document.documentElement.lang = lang;
  if (/error(_code)?=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
  if (DEMO) { S.credits = 5; return renderAuth(); }
  S.sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
  const { data } = await S.sb.auth.getSession();
  S.session = data.session;
  S.sb.auth.onAuthStateChange((ev, session) => {
    const had = !!S.session; S.session = session;
    if (ev === "SIGNED_IN" && !had) start();
    if (ev === "SIGNED_OUT") { S.songs = {}; renderAuth(); }
  });
  S.session ? start() : renderAuth();
}
boot();
})();
