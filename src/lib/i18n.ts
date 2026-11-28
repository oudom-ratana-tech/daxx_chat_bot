import { ChatTone, FontSize, UILanguage, VoiceName } from "@/types/chat";

export interface StarterPrompt {
  title: string;
  subtitle: string;
  prompt: string;
}

export interface Dictionary {
  appName: string;
  appSubtitle: string;
  newChat: string;
  history: string;
  noHistory: string;
  settings: string;
  searchActive: string;
  searchInactive: string;
  listen: string;
  loadingAudio: string;
  stopAudio: string;
  copyCode: string;
  copyMessage: string;
  copied: string;
  regenerate: string;
  stopGenerating: string;
  sourcesLabel: string;
  inputPlaceholder: string;
  uploadImage: string;
  voiceInput: string;
  listeningMic: string;
  send: string;
  emptyGreeting: string;
  emptySubtitle: string;
  starters: StarterPrompt[];
  settingsTitle: string;
  settingsVoiceLabel: string;
  settingsVoiceDesc: string;
  previewVoiceSample: string;
  settingsSearchLabel: string;
  settingsSearchDesc: string;
  settingsLangLabel: string;
  settingsLangDesc: string;
  settingsFontSizeLabel: string;
  settingsFontSizeDesc: string;
  fontSizes: Record<FontSize, string>;
  tones: Record<ChatTone, string>;
  close: string;
  deleteChat: string;
  renameChat: string;
  pinChat: string;
  unpinChat: string;
  collapseSidebar: string;
  expandSidebar: string;
  errorGeneric: string;
  voices: Record<VoiceName, { label: string; desc: string }>;
}

export const DICTIONARY: Record<UILanguage, Dictionary> = {
  km: {
    appName: "Gemini ខ្មែរ",
    appSubtitle: "Daxx · Gemini Khmer",
    newChat: "ការសន្ទនាថ្មី",
    history: "ប្រវត្តិ",
    noHistory: "មិនទាន់មានប្រវត្តិសន្ទនាទេ",
    settings: "ការកំណត់",
    searchActive: "កំពុងបើកស្វែងរក Google",
    searchInactive: "ស្វែងរក Google បិទ",
    listen: "ស្តាប់",
    loadingAudio: "កំពុងបង្កើតសំឡេង...",
    stopAudio: "បញ្ឈប់",
    copyCode: "ចម្លង",
    copyMessage: "ចម្លងអត្ថបទ",
    copied: "បានចម្លង",
    regenerate: "សាកល្បងម្តងទៀត",
    stopGenerating: "បញ្ឈប់ការឆ្លើយ",
    sourcesLabel: "ប្រភពព័ត៌មាន",
    inputPlaceholder: "ផ្ញើសារទៅកាន់ Daxx...",
    uploadImage: "បញ្ចូលរូបភាព",
    voiceInput: "និយាយជាសំឡេង",
    listeningMic: "កំពុងស្តាប់...",
    send: "ផ្ញើ",
    emptyGreeting: "សួស្តី! តើខ្ញុំអាចជួយអ្វីអ្នកបានខ្លះថ្ងៃនេះ?",
    emptySubtitle:
      "ជជែកជាភាសាខ្មែរ ឬអង់គ្លេស វិភាគរូបភាព និងស្តាប់ការអានជាសំឡេងខ្មែរធម្មជាតិ។",
    starters: [
      {
        title: "ប្រវត្តិសាស្ត្រ និងវប្បធម៌",
        subtitle: "ប្រាសាទអង្គរវត្ត និងស្ថាបត្យកម្មខ្មែរ",
        prompt:
          "សូមរៀបរាប់ដោយសង្ខេបអំពីភាពអស្ចារ្យនៃស្ថាបត្យកម្មប្រាសាទអង្គរវត្ត និងអត្ថន័យនៃក្បាច់ខ្មែរ។",
      },
      {
        title: "ម្ហូបអាហារខ្មែរ",
        subtitle: "របៀបធ្វើអាម៉ុកត្រីប្រពៃណី",
        prompt:
          "តើអាម៉ុកត្រីមានគ្រឿងផ្សំ និងវិធីធ្វើបែបណាខ្លះដើម្បីឱ្យមានរសជាតិឈ្ងុយឆ្ងាញ់?",
      },
      {
        title: "Bilingual Writing",
        subtitle: "Translate & polish English ↔ Khmer",
        prompt:
          "Help me write a warm, professional welcome message in English for guests visiting Phnom Penh.",
      },
    ],
    settingsTitle: "ការកំណត់ (Settings)",
    settingsVoiceLabel: "សំឡេងអាន (TTS Voice)",
    settingsVoiceDesc: "ជ្រើសរើសសំឡេង និងសាកល្បងស្តាប់",
    previewVoiceSample: "សួស្តី! នេះជាសំឡេងសាកល្បងរបស់ខ្ញុំ។",
    settingsSearchLabel: "ការស្វែងរក Google (Google Search Grounding)",
    settingsSearchDesc: "ប្រើប្រាស់ព័ត៌មានថ្មីៗពី Google Search ក្នុងចម្លើយ",
    settingsLangLabel: "ភាសាចំណុចប្រទាក់ (UI Language)",
    settingsLangDesc: "ប្តូរពាក្យបញ្ជារវាងភាសាខ្មែរ និងអង់គ្លេស",
    settingsFontSizeLabel: "ទំហំអក្សរ (Font Size)",
    settingsFontSizeDesc: "កែសម្រួលទំហំអក្សរក្នុងការសន្ទនា",
    fontSizes: { sm: "តូច", md: "មធ្យម", lg: "ធំ" },
    tones: {
      casual: "មិត្តភក្តិ",
      formal: "ផ្លូវការ",
      translator: "អ្នកបកប្រែ",
      coder: "សរសេរកូដ",
    },
    close: "បិទ",
    deleteChat: "លុបការសន្ទនា",
    renameChat: "ប្តូរឈ្មោះ",
    pinChat: "ខ្ទាស់នៅខាងលើ",
    unpinChat: "ដកខ្ទាស់",
    collapseSidebar: "បង្រួមរបារចំហៀង",
    expandSidebar: "ពង្រីករបារចំហៀង",
    errorGeneric: "សូមអភ័យទោស មានបញ្ហាក្នុងការតភ្ជាប់។ សូមព្យាយាមម្តងទៀត។",
    voices: {
      Aoede: { label: "Aoede", desc: "សំឡេងស្រី ស្រទន់ និងធម្មជាតិ" },
      Kore: { label: "Kore", desc: "សំឡេងស្រី ច្បាស់លាស់ និងរួសរាយ" },
      Puck: { label: "Puck", desc: "សំឡេងប្រុស ស្វាហាប់ និងរស់រវើក" },
      Charon: { label: "Charon", desc: "សំឡេងប្រុស ធ្ងន់ធ្លាក់ និងស្ងប់ស្ងាត់" },
    },
  },
  en: {
    appName: "Gemini ខ្មែរ",
    appSubtitle: "Daxx · Gemini Khmer",
    newChat: "New Chat",
    history: "History",
    noHistory: "No conversations yet",
    settings: "Settings",
    searchActive: "Google Search On",
    searchInactive: "Google Search Off",
    listen: "Listen",
    loadingAudio: "Generating audio...",
    stopAudio: "Stop",
    copyCode: "Copy",
    copyMessage: "Copy",
    copied: "Copied",
    regenerate: "Regenerate",
    stopGenerating: "Stop generating",
    sourcesLabel: "Sources",
    inputPlaceholder: "Message Daxx...",
    uploadImage: "Upload image",
    voiceInput: "Voice typing",
    listeningMic: "Listening...",
    send: "Send",
    emptyGreeting: "សួស្តី! How can I help you today?",
    emptySubtitle:
      "Chat naturally in Cambodian Khmer or English, analyze images, and listen with native Khmer voice.",
    starters: [
      {
        title: "Khmer Heritage",
        subtitle: "Angkor Wat & traditional Kbach art",
        prompt:
          "Explain the symbolism of traditional Khmer Kbach floral motifs and Angkor Wat architecture.",
      },
      {
        title: "មុខម្ហូបខ្មែរ",
        subtitle: "Traditional Fish Amok recipe",
        prompt:
          "តើអាម៉ុកត្រីមានគ្រឿងផ្សំ និងវិធីធ្វើបែបណាខ្លះដើម្បីឱ្យមានរសជាតិឈ្ងុយឆ្ងាញ់?",
      },
      {
        title: "Bilingual Assistant",
        subtitle: "Draft a warm welcome message",
        prompt:
          "Help me write a warm, professional welcome message in English for guests visiting Phnom Penh.",
      },
    ],
    settingsTitle: "Settings",
    settingsVoiceLabel: "TTS Voice",
    settingsVoiceDesc: "Choose and preview the voice for Listen",
    previewVoiceSample: "Hello! This is a preview of my voice.",
    settingsSearchLabel: "Google Search Grounding",
    settingsSearchDesc: "Ground responses with up-to-date Google Search results",
    settingsLangLabel: "UI Language",
    settingsLangDesc: "Switch interface labels between Khmer and English",
    settingsFontSizeLabel: "Text Size",
    settingsFontSizeDesc: "Adjust message reading size",
    fontSizes: { sm: "Small", md: "Normal", lg: "Large" },
    tones: {
      casual: "Casual",
      formal: "Formal",
      translator: "Translator",
      coder: "Coder",
    },
    close: "Close",
    deleteChat: "Delete conversation",
    renameChat: "Rename",
    pinChat: "Pin to top",
    unpinChat: "Unpin",
    collapseSidebar: "Collapse sidebar",
    expandSidebar: "Expand sidebar",
    errorGeneric:
      "Sorry, something went wrong while connecting. Please try again.",
    voices: {
      Aoede: { label: "Aoede", desc: "Warm, natural female voice" },
      Kore: { label: "Kore", desc: "Clear, friendly female voice" },
      Puck: { label: "Puck", desc: "Upbeat, expressive male voice" },
      Charon: { label: "Charon", desc: "Deep, calm male voice" },
    },
  },
};
