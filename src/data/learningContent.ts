export type SpeakerRole = 'teacher' | 'student';
export type RegisterStyle = 'informal' | 'formal';

export interface DialogueTurn {
  id: string;
  index: number;
  speaker: SpeakerRole;
  speakerLabel: 'Teacher' | 'Student';
  text: string;
  registerNote?: string;
}

export interface ComparisonPair {
  id: string;
  informal: string;
  formal: string;
  category: string;
  explanation: string;
  speakerSample: SpeakerRole;
}

export interface StyleIdentifyItem {
  id: string;
  sentence: string;
  answer: RegisterStyle;
  cue: string;
  explanation: string;
}

export interface ConversionExerciseItem {
  id: string;
  direction: 'to-formal' | 'to-informal';
  sourceText: string;
  context: string;
  hint: string;
  modelAnswer: string;
  acceptableKeywords: string[][];
  speaker: SpeakerRole;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  number: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ListeningQuestion {
  id: string;
  conversation: RegisterStyle;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SpeakingPrompt {
  id: string;
  register: RegisterStyle;
  speaker: SpeakerRole;
  situation: string;
  text: string;
  pronunciationTip: string;
}

export const VOICE_PROFILES = {
  teacher: {
    name: 'Sonia',
    voiceId: 'en-GB-SoniaNeural',
    roleLabel: 'Teacher',
    accent: 'British English (Female)',
    avatar: '/src/assets/images/teacher_sonia_portrait_1796974985687.jpg',
  },
  student: {
    name: 'Ryan',
    voiceId: 'en-GB-RyanNeural',
    roleLabel: 'Student',
    accent: 'British English (Male)',
    avatar: '/src/assets/images/student_ryan_portrait_1796974987395.jpg',
  },
} as const;

export const HERO_ILLUSTRATION =
  '/src/assets/images/hero_english_dialogue_1796974984555.jpg';

export const INFORMAL_CONVERSATION_TITLE =
  'Informal Conversation Between a Teacher and a Student';

export const INFORMAL_CONVERSATION: DialogueTurn[] = [
  {
    id: 'inf-1',
    index: 0,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Hey! Haven't seen you talking much in class lately. Everything okay?",
    registerNote: 'Uses casual greeting "Hey!" and drops subject pronoun ("Haven\'t seen... Everything okay?").',
  },
  {
    id: 'inf-2',
    index: 1,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Yeah, miss, I'm fine. I'm just a bit nervous about speaking in front of everyone.",
    registerNote: 'Uses conversational "Yeah" and soft quantifier "a bit".',
  },
  {
    id: 'inf-3',
    index: 2,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "No worries! Just give it a shot. So, how'd your last test go?",
    registerNote: 'Idiomatic phrases ("No worries!", "give it a shot") and contracted "how\'d".',
  },
  {
    id: 'inf-4',
    index: 3,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'Honestly, miss, not that well. I studied, but I got stuck on a few questions.',
    registerNote: 'Conversational adverb "Honestly" and phrasal expression "got stuck".',
  },
  {
    id: 'inf-5',
    index: 4,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Don't let it get you down. Keep practising!",
    registerNote: 'Warm phrasal verb idiom ("get you down").',
  },
  {
    id: 'inf-6',
    index: 5,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Yeah, you're right. Btw there's one topic I still don't get. Can you explain it again?",
    registerNote: 'Chat abbreviation "Btw", informal verb "don\'t get", and direct request "Can you...".',
  },
  {
    id: 'inf-7',
    index: 6,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Sure! Let's go through it together.",
    registerNote: 'Casual agreement "Sure!" and phrasal verb "go through".',
  },
  {
    id: 'inf-8',
    index: 7,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Thanks! Also, what's the homework again? I missed some of the instructions.",
    registerNote: 'Short "Thanks!" and direct wh-question with "again".',
  },
  {
    id: 'inf-9',
    index: 8,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Just do the exercises on page 25.',
    registerNote: 'Relaxed imperative softened by "Just".',
  },
  {
    id: 'inf-10',
    index: 9,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Got it! And could you give me a hand with my assignment? I'm stuck on the introduction.",
    registerNote: 'Casual acknowledgement "Got it!" and idiom "give me a hand".',
  },
  {
    id: 'inf-11',
    index: 10,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Of course! Write down your main ideas first, then put them in order.',
    registerNote: 'Clear everyday phrasing ("Write down", "put them in order").',
  },
  {
    id: 'inf-12',
    index: 11,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Oh, I see! That's helpful. One more thing, I've been really busy this week, so I haven't finished the assignment. Can I hand it in tomorrow?",
    registerNote: 'Phrasal verb "hand it in" instead of "submit", plus "really busy".',
  },
  {
    id: 'inf-13',
    index: 12,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "That's fine, but try not to leave everything till the last minute next time.",
    registerNote: 'Colloquial "till" and idiom "leave everything till the last minute".',
  },
  {
    id: 'inf-14',
    index: 13,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "I'll keep that in mind. BTW, I missed yesterday's class 'cause I wasn't feeling well.",
    registerNote: 'Abbreviation "BTW" and spoken contraction "\'cause" for "because".',
  },
  {
    id: 'inf-15',
    index: 14,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Oh, hope you're feeling better now! Make sure you catch up on what you missed.",
    registerNote: 'Elliptical opening "hope you\'re..." and phrasal verb "catch up on".',
  },
  {
    id: 'inf-16',
    index: 15,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Yeah, I'm much better now, thanks! I'll ask my classmates for their notes.",
    registerNote: 'Friendly "Yeah... thanks!" at end of clause.',
  },
  {
    id: 'inf-17',
    index: 16,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Sounds good! Keep it up, and don't be afraid to ask questions.",
    registerNote: 'Conversational response "Sounds good!" and idiom "Keep it up".',
  },
  {
    id: 'inf-18',
    index: 17,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'I will! Thanks for your help, miss. CYA!',
    registerNote: 'Informal sign-off "CYA!" (short for "See you!").',
  },
  {
    id: 'inf-19',
    index: 18,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'CYA! Take care.',
    registerNote: 'Reciprocates warm, casual farewell.',
  },
];

export const FORMAL_CONVERSATION_TITLE =
  'Formal Conversation Between a Teacher and a Student';

export const FORMAL_CONVERSATION: DialogueTurn[] = [
  {
    id: 'frm-1',
    index: 0,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Good morning! I noticed that you haven't participated much in class recently. Is everything alright?",
    registerNote: 'Full polite greeting "Good morning!", academic verb "participated", and complete question structure.',
  },
  {
    id: 'frm-2',
    index: 1,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'Good morning, Miss. Yes, everything is fine. I just feel a little nervous about speaking in front of the class.',
    registerNote: 'Respectful greeting, uncontracted "Yes, everything is fine", and polite phrasing.',
  },
  {
    id: 'frm-3',
    index: 2,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "I understand. Please don't worry about making mistakes. You should try to participate more. How did your last test go?",
    registerNote: 'Polite reassurance ("Please don\'t worry") and full auxiliary "How did...".',
  },
  {
    id: 'frm-4',
    index: 3,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'Unfortunately, it did not go very well. I studied, but I had difficulty answering some questions.',
    registerNote: 'Formal discourse marker "Unfortunately", uncontracted "did not", and "had difficulty".',
  },
  {
    id: 'frm-5',
    index: 4,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Do not be discouraged. You just need to practise more and improve your weak areas.',
    registerNote: 'Full negative imperative "Do not be discouraged" and constructive academic vocabulary.',
  },
  {
    id: 'frm-6',
    index: 5,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "You're right, sir. There is also one topic I haven't fully understood. Could you please explain it again?",
    registerNote: 'Uses "also", "fully understood", and polite modal request "Could you please...".',
  },
  {
    id: 'frm-7',
    index: 6,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Certainly! I will be happy to explain it.',
    registerNote: 'Formal affirmative "Certainly!" and complete future expression "I will be happy to...".',
  },
  {
    id: 'frm-8',
    index: 7,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'Thank you. Also, could you remind me of the homework? I did not hear all the instructions.',
    registerNote: 'Polite "Thank you", indirect request "could you remind me", and full "did not".',
  },
  {
    id: 'frm-9',
    index: 8,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Please complete the exercises on page 25.',
    registerNote: 'Polite instruction using "Please complete" rather than "Just do".',
  },
  {
    id: 'frm-10',
    index: 9,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Understood. I would also appreciate some help with my assignment. I'm having difficulty writing the introduction.",
    registerNote: 'Formal acknowledgement "Understood" and polite request "I would also appreciate...".',
  },
  {
    id: 'frm-11',
    index: 10,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'Of course. Start by writing down your main ideas and organising them clearly.',
    registerNote: 'Structured academic guidance ("organising them clearly").',
  },
  {
    id: 'frm-12',
    index: 11,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Thank you. That is very helpful. I also wanted to ask whether I could submit the assignment tomorrow. I have been quite busy this week and haven't finished it yet.",
    registerNote: 'Indirect embedded question ("whether I could submit"), "submit", and "quite busy".',
  },
  {
    id: 'frm-13',
    index: 12,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: 'That is acceptable, but please try to manage your time better in the future.',
    registerNote: 'Formal approval ("That is acceptable") and professional phrase "manage your time better".',
  },
  {
    id: 'frm-14',
    index: 13,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "I understand. I would also like to explain that I missed yesterday's class because I wasn't feeling well.",
    registerNote: 'Polite framing "I would also like to explain that..." and complete conjunction "because".',
  },
  {
    id: 'frm-15',
    index: 14,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "I am sorry to hear that. I hope you're feeling better now. Please make sure you catch up on the lesson.",
    registerNote: 'Formal expression of empathy ("I am sorry to hear that") and polite reminder.',
  },
  {
    id: 'frm-16',
    index: 15,
    speaker: 'student',
    speakerLabel: 'Student',
    text: "Thank you, sir. I'm feeling much better. I will ask my classmates for their notes.",
    registerNote: 'Respectful address and clear full statement.',
  },
  {
    id: 'frm-17',
    index: 16,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "Very good. Keep working hard, and don't hesitate to ask questions whenever you need help.",
    registerNote: 'Formal encouragement ("Very good", "don\'t hesitate to...").',
  },
  {
    id: 'frm-18',
    index: 17,
    speaker: 'student',
    speakerLabel: 'Student',
    text: 'Thank you for your time and support, Miss. Have a nice day!',
    registerNote: 'Gracious closing expressing appreciation and a polite farewell.',
  },
  {
    id: 'frm-19',
    index: 18,
    speaker: 'teacher',
    speakerLabel: 'Teacher',
    text: "You're welcome. Have a nice day too!",
    registerNote: 'Standard polite response and farewell.',
  },
];

export const COMPARISON_PAIRS: ComparisonPair[] = [
  {
    id: 'cmp-1',
    informal: 'Hey!',
    formal: 'Good morning.',
    category: 'Greetings',
    explanation:
      '"Hey!" is friendly and spontaneous, best suited to friends, peers, or close acquaintances. "Good morning." (or "Good afternoon.") establishes polite respect in classrooms, offices, and formal meetings.',
    speakerSample: 'teacher',
  },
  {
    id: 'cmp-2',
    informal: "How'd your test go?",
    formal: 'How did your test go?',
    category: 'Grammar & Contractions',
    explanation:
      'Informal speech often merges auxiliary verbs ("How\'d" for "How did"). In formal speech and academic writing, pronouncing the full auxiliary "did" sounds clearer, more deliberate, and more polished.',
    speakerSample: 'teacher',
  },
  {
    id: 'cmp-3',
    informal: 'No worries!',
    formal: "Please don't worry.",
    category: 'Reassurance',
    explanation:
      '"No worries!" is an idiomatic, relaxed way to put someone at ease. "Please don\'t worry." uses the polite marker "Please" and avoids slang, making it appropriate for teacher–student or professional support.',
    speakerSample: 'teacher',
  },
  {
    id: 'cmp-4',
    informal: 'Give it a shot.',
    formal: 'You should try.',
    category: 'Idioms vs Direct Advice',
    explanation:
      '"Give it a shot" is a casual idiom meaning "attempt something". Formal English prefers direct, literal phrasing like "You should try" so the guidance remains unambiguous.',
    speakerSample: 'teacher',
  },
  {
    id: 'cmp-5',
    informal: 'Btw',
    formal: 'Additionally / Also',
    category: 'Transitions & Abbreviations',
    explanation:
      '"Btw" (By the way) is a text/chat abbreviation and conversational aside used when shifting topics casually. "Additionally" or "Also" introduces a new point cleanly in formal speech and academic writing.',
    speakerSample: 'student',
  },
  {
    id: 'cmp-6',
    informal: 'I got stuck.',
    formal: 'I had difficulty.',
    category: 'Vocabulary Choice',
    explanation:
      'Phrasal expressions with "get" ("got stuck") are very common in everyday conversation. Formal English replaces them with precise noun/verb phrases such as "I had difficulty" or "I encountered challenges".',
    speakerSample: 'student',
  },
  {
    id: 'cmp-7',
    informal: 'Can you explain it again?',
    formal: 'Could you please explain it again?',
    category: 'Polite Requests',
    explanation:
      '"Can you...?" is direct and fine in casual exchanges. Switching to the modal "Could you" and adding "please" softens the request and shows deference to a lecturer, supervisor, or stranger.',
    speakerSample: 'student',
  },
  {
    id: 'cmp-8',
    informal: 'Give me a hand.',
    formal: 'Assist me.',
    category: 'Idioms vs Formal Verbs',
    explanation:
      '"Give me a hand" is a warm everyday idiom for asking for help. In formal requests, letters, or academic emails, verbs like "assist me" or phrases like "I would appreciate your assistance" are preferred.',
    speakerSample: 'student',
  },
  {
    id: 'cmp-9',
    informal: 'Got it!',
    formal: 'Understood.',
    category: 'Acknowledgements',
    explanation:
      '"Got it!" signals quick, casual comprehension. "Understood." (or "I understand.") is concise, composed, and professional when receiving instructions from a teacher or manager.',
    speakerSample: 'student',
  },
  {
    id: 'cmp-10',
    informal: "I'm gonna...",
    formal: 'I am going to...',
    category: 'Pronunciation & Reduced Forms',
    explanation:
      '"Gonna" is a relaxed spoken reduction of "going to". While common in casual conversation, it should be avoided in formal presentations, interviews, and all formal writing, where "I am going to..." is expected.',
    speakerSample: 'student',
  },
  {
    id: 'cmp-11',
    informal: 'CYA!',
    formal: 'Have a nice day.',
    category: 'Farewells',
    explanation:
      '"CYA!" (phonetic shorthand for "See you!") belongs strictly to casual messages and informal goodbyes among peers. "Have a nice day." offers a courteous, respectful closing in any formal setting.',
    speakerSample: 'student',
  },
];

export const STYLE_IDENTIFY_ITEMS: StyleIdentifyItem[] = [
  {
    id: 'id-1',
    sentence: "Hey! Haven't seen you talking much in class lately. Everything okay?",
    answer: 'informal',
    cue: '"Hey!" and dropped subject ("Everything okay?")',
    explanation:
      'Casual greeting ("Hey!") and shortened grammar without auxiliary verbs ("Is everything okay?" -> "Everything okay?") are hallmarks of informal speech.',
  },
  {
    id: 'id-2',
    sentence: 'Unfortunately, it did not go very well. I had difficulty answering some questions.',
    answer: 'formal',
    cue: '"Unfortunately", uncontracted "did not", and "had difficulty"',
    explanation:
      'The formal transition "Unfortunately", the full uncontracted verb "did not", and the academic phrase "had difficulty" create a measured, formal tone.',
  },
  {
    id: 'id-3',
    sentence: "Btw there's one topic I still don't get. Can you explain it again?",
    answer: 'informal',
    cue: '"Btw", "don\'t get", and direct "Can you..."',
    explanation:
      'Text abbreviation "Btw", informal verb "don\'t get" (instead of "haven\'t understood"), and direct "Can you" are clearly informal.',
  },
  {
    id: 'id-4',
    sentence: 'Could you please explain it again?',
    answer: 'formal',
    cue: 'Polite modal "Could you" + "please"',
    explanation:
      'Using the modal "Could you" paired with "please" shows respectful politeness appropriate for speaking to a teacher or lecturer.',
  },
  {
    id: 'id-5',
    sentence: 'Please complete the exercises on page 25.',
    answer: 'formal',
    cue: '"Please complete" instead of "Just do"',
    explanation:
      'Polite verb choice ("complete" rather than "do") combined with "Please" gives clear, formal classroom direction.',
  },
  {
    id: 'id-6',
    sentence: "I missed yesterday's class 'cause I wasn't feeling well.",
    answer: 'informal',
    cue: 'Colloquial contraction "\'cause"',
    explanation:
      'Shortening "because" to "\'cause" is distinctly conversational and should be replaced by full "because" in formal speech or writing.',
  },
  {
    id: 'id-7',
    sentence: 'I also wanted to ask whether I could submit the assignment tomorrow.',
    answer: 'formal',
    cue: 'Indirect question ("whether I could submit")',
    explanation:
      'Indirect framing ("wanted to ask whether...") and formal vocabulary ("submit" instead of "hand in") reflect a polite, formal register.',
  },
  {
    id: 'id-8',
    sentence: "Got it! And could you give me a hand with my assignment?",
    answer: 'informal',
    cue: '"Got it!" and idiom "give me a hand"',
    explanation:
      'Even though "could you" is polite, "Got it!" and the everyday idiom "give me a hand" keep the sentence in an informal register.',
  },
];

export const CONVERSION_TO_FORMAL_ITEMS: ConversionExerciseItem[] = [
  {
    id: 'tf-1',
    direction: 'to-formal',
    sourceText: "Hey! How'd your test go?",
    context: 'A teacher greeting a student at the start of a tutorial.',
    hint: 'Replace "Hey!" with "Good morning." and expand "How\'d" to "How did".',
    modelAnswer: 'Good morning! How did your test go?',
    acceptableKeywords: [['good morning', 'good afternoon', 'hello'], ['how did']],
    speaker: 'teacher',
    explanation:
      'In formal British English, replace "Hey!" with a time-appropriate greeting ("Good morning!") and avoid merging "How did" into "How\'d".',
  },
  {
    id: 'tf-2',
    direction: 'to-formal',
    sourceText: 'I got stuck on a few questions.',
    context: 'Explaining exam performance to a university tutor.',
    hint: 'Replace the phrasal expression "got stuck" with "had difficulty".',
    modelAnswer: 'I had difficulty answering some questions.',
    acceptableKeywords: [['difficulty', 'trouble', 'hard time', 'challenges', 'difficult']],
    speaker: 'student',
    explanation:
      '"Had difficulty (answering)" expresses the exact same idea without using the casual idiom "got stuck".',
  },
  {
    id: 'tf-3',
    direction: 'to-formal',
    sourceText: 'Btw, can you explain it again?',
    context: 'Asking a lecturer to review a concept after class.',
    hint: 'Change "Btw" to "Also" or "Additionally", and use "Could you please...".',
    modelAnswer: 'Additionally, could you please explain it again?',
    acceptableKeywords: [['also', 'additionally', 'furthermore', 'moreover'], ['could you', 'would you']],
    speaker: 'student',
    explanation:
      'Replacing "Btw" with "Also" or "Additionally" and upgrading "Can you" to "Could you please" makes the request respectful and clear.',
  },
  {
    id: 'tf-4',
    direction: 'to-formal',
    sourceText: 'Could you give me a hand with my assignment?',
    context: 'Asking for academic support during office hours.',
    hint: 'Replace the idiom "give me a hand" with "assist me" or "appreciate some help".',
    modelAnswer: 'I would appreciate some help with my assignment.',
    acceptableKeywords: [['assist', 'assistance', 'help', 'appreciate']],
    speaker: 'student',
    explanation:
      'Formal English avoids physical idioms like "give me a hand", preferring "assist me" or "I would appreciate some help".',
  },
  {
    id: 'tf-5',
    direction: 'to-formal',
    sourceText: "Got it! Thanks for your help, miss. CYA!",
    context: 'Ending a conversation with a teacher politely.',
    hint: 'Use "Understood.", "Thank you for your help/support", and "Have a nice day."',
    modelAnswer: 'Understood. Thank you for your time and support, Miss. Have a nice day!',
    acceptableKeywords: [['understood', 'understand'], ['thank you'], ['have a nice day', 'goodbye', 'good day']],
    speaker: 'student',
    explanation:
      'Replacing "Got it!" with "Understood.", "Thanks" with "Thank you", and "CYA!" with "Have a nice day!" creates a polished farewell.',
  },
];

export const CONVERSION_TO_INFORMAL_ITEMS: ConversionExerciseItem[] = [
  {
    id: 'ti-1',
    direction: 'to-informal',
    sourceText: 'Good morning! Is everything alright?',
    context: 'Chatting casually with a classmate or friendly teacher.',
    hint: 'Use a casual greeting like "Hey!" and shorten to "Everything okay?".',
    modelAnswer: 'Hey! Everything okay?',
    acceptableKeywords: [['hey', 'hi'], ['okay', 'ok', 'alright']],
    speaker: 'teacher',
    explanation:
      'Friendly, everyday English drops unnecessary words and uses relaxed greetings like "Hey!" and "Everything okay?".',
  },
  {
    id: 'ti-2',
    direction: 'to-informal',
    sourceText: "Please don't worry. You should try.",
    context: 'Encouraging a friend who feels nervous before a presentation.',
    hint: 'Use "No worries!" and the friendly idiom "give it a shot".',
    modelAnswer: 'No worries! Just give it a shot.',
    acceptableKeywords: [['no worries', 'don\'t worry', 'never mind'], ['shot', 'try', 'go']],
    speaker: 'teacher',
    explanation:
      '"No worries!" and "give it a shot" immediately make the encouragement sound warm, conversational, and natural.',
  },
  {
    id: 'ti-3',
    direction: 'to-informal',
    sourceText: 'Please complete the exercises on page 25.',
    context: 'A teacher giving a quick, friendly reminder at the end of class.',
    hint: 'Use "Just do..." instead of "Please complete...".',
    modelAnswer: 'Just do the exercises on page 25.',
    acceptableKeywords: [['just', 'do'], ['25']],
    speaker: 'teacher',
    explanation:
      'Using "Just do" instead of "Please complete" keeps the instruction accurate while sounding relaxed and conversational.',
  },
  {
    id: 'ti-4',
    direction: 'to-informal',
    sourceText: 'I also wanted to ask whether I could submit the assignment tomorrow.',
    context: 'Asking a teacher informally after a lesson.',
    hint: 'Replace "submit" with the phrasal verb "hand in" and ask directly: "Can I...".',
    modelAnswer: 'Can I hand it in tomorrow?',
    acceptableKeywords: [['hand', 'turn'], ['tomorrow']],
    speaker: 'student',
    explanation:
      'Informal speech favours phrasal verbs ("hand in") and direct questions ("Can I...?") over longer embedded clauses.',
  },
  {
    id: 'ti-5',
    direction: 'to-informal',
    sourceText: 'Thank you for your time and support. Have a nice day!',
    context: 'Saying goodbye casually after a quick chat.',
    hint: 'Use "Thanks for your help" and a brief sign-off like "CYA!" or "See you!".',
    modelAnswer: 'Thanks for your help! CYA!',
    acceptableKeywords: [['thanks'], ['cya', 'see ya', 'see you', 'bye', 'take care']],
    speaker: 'student',
    explanation:
      '"Thanks" and "CYA!" / "See you!" feel natural and effortless in casual everyday exchanges.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    number: 1,
    question: 'Which greeting is most appropriate when starting a formal conversation with your university lecturer?',
    options: [
      'Hey! Everything okay?',
      'Good morning, Miss.',
      'CYA!',
      'Yo, what is up?',
    ],
    correctIndex: 1,
    explanation:
      '"Good morning, Miss." is polite and respectful for an academic setting, whereas "Hey!" and "CYA!" are informal.',
  },
  {
    id: 'q2',
    number: 2,
    question: 'What is the formal equivalent of the informal expression "No worries!"?',
    options: [
      'Give it a shot.',
      "Please don't worry.",
      'Got it!',
      'Not that well.',
    ],
    correctIndex: 1,
    explanation:
      'In the comparison pair, "No worries!" corresponds to the polite reassurance "Please don\'t worry."',
  },
  {
    id: 'q3',
    number: 3,
    question: 'Which sentence correctly converts "I got stuck on a few questions." into formal English?',
    options: [
      'I got jammed on a few questions.',
      'I had difficulty answering some questions.',
      "I didn't get the questions at all.",
      'I was stuck, btw.',
    ],
    correctIndex: 1,
    explanation:
      '"I had difficulty answering some questions." replaces the casual phrasal expression "got stuck" with clear academic vocabulary.',
  },
  {
    id: 'q4',
    number: 4,
    question: 'Which formal transition should replace "Btw" in an academic email or formal conversation?',
    options: [
      'CYA',
      'Additionally / Also',
      "I'm gonna",
      "'cause",
    ],
    correctIndex: 1,
    explanation:
      '"Btw" (By the way) is a casual chat abbreviation; formal English uses "Additionally" or "Also".',
  },
  {
    id: 'q5',
    number: 5,
    question: 'How does the student ask for help formally instead of saying "Give me a hand"?',
    options: [
      'Assist me / I would also appreciate some help',
      'Give it a shot',
      'Got it',
      'Just do it',
    ],
    correctIndex: 0,
    explanation:
      '"Assist me" (or "I would also appreciate some help") replaces the everyday idiom "Give me a hand".',
  },
  {
    id: 'q6',
    number: 6,
    question: 'Which option is the formal equivalent of "How\'d your test go?"?',
    options: [
      'How did your test go?',
      'How was your test, btw?',
      'Did you get stuck on the test?',
      "Hope you're feeling better now!",
    ],
    correctIndex: 0,
    explanation:
      'Formal English avoids contracted question forms like "How\'d" and uses the full auxiliary "How did your test go?".',
  },
  {
    id: 'q7',
    number: 7,
    question: 'In formal English, which expression should replace "I\'m gonna..."?',
    options: [
      "I'm gonna try...",
      'I am going to...',
      "I'll give it a shot...",
      'Got it...',
    ],
    correctIndex: 1,
    explanation:
      '"Gonna" is a relaxed spoken reduction; formal speech and writing require the full form "I am going to...".',
  },
  {
    id: 'q8',
    number: 8,
    question: 'Which polite request is formal?',
    options: [
      'Can you explain it again?',
      'Explain it again, please.',
      'Could you please explain it again?',
      "Btw, I still don't get it.",
    ],
    correctIndex: 2,
    explanation:
      '"Could you please explain it again?" combines a polite modal verb ("Could") with "please" for a courteous formal tone.',
  },
  {
    id: 'q9',
    number: 9,
    question: 'When acknowledging instructions formally, which response replaces "Got it!"?',
    options: [
      'Sure!',
      'Understood.',
      'Sounds good!',
      'No worries!',
    ],
    correctIndex: 1,
    explanation:
      '"Understood." is crisp, respectful, and formal, whereas "Got it!", "Sure!", and "Sounds good!" are conversational.',
  },
  {
    id: 'q10',
    number: 10,
    question: 'Which closing replaces "CYA!" in a formal conversation with a teacher?',
    options: [
      'See ya later!',
      'Take it easy!',
      'Have a nice day.',
      'Catch you soon!',
    ],
    correctIndex: 2,
    explanation:
      '"Have a nice day." (as in "Thank you for your time and support, Miss. Have a nice day!") is the formal counterpart to "CYA!".',
  },
];

export const LISTENING_QUESTIONS: ListeningQuestion[] = [
  // Informal conversation questions
  {
    id: 'lq-inf-1',
    conversation: 'informal',
    question: 'Why has the student been quiet in class lately?',
    options: [
      'He forgot to bring his textbook.',
      'He feels a bit nervous about speaking in front of everyone.',
      'He did not understand the homework.',
      'He dislikes the subject.',
    ],
    correctIndex: 1,
    explanation:
      'In Turn 2, the student says: "I\'m just a bit nervous about speaking in front of everyone."',
  },
  {
    id: 'lq-inf-2',
    conversation: 'informal',
    question: 'Which page are the homework exercises on?',
    options: ['Page 15', 'Page 20', 'Page 25', 'Page 35'],
    correctIndex: 2,
    explanation:
      'In Turn 9, the teacher replies: "Just do the exercises on page 25."',
  },
  {
    id: 'lq-inf-3',
    conversation: 'informal',
    question: 'What advice does the teacher give for writing the assignment introduction?',
    options: [
      'Copy an example from the textbook.',
      'Write down the main ideas first, then put them in order.',
      'Ask classmates to write it together.',
      'Skip the introduction and start with the conclusion.',
    ],
    correctIndex: 1,
    explanation:
      'In Turn 11, the teacher advises: "Write down your main ideas first, then put them in order."',
  },
  {
    id: 'lq-inf-4',
    conversation: 'informal',
    question: 'Why did the student miss yesterday\'s class?',
    options: [
      'He missed the morning bus.',
      'He was finishing another assignment.',
      "He wasn't feeling well.",
      'He had a doctor appointment in another city.',
    ],
    correctIndex: 2,
    explanation:
      'In Turn 14, the student says: "BTW, I missed yesterday\'s class \'cause I wasn\'t feeling well."',
  },
  // Formal conversation questions
  {
    id: 'lq-frm-1',
    conversation: 'formal',
    question: 'How does the student describe his performance on the last test?',
    options: [
      'He says it was easy and he finished early.',
      'He says it did not go very well because he had difficulty answering some questions.',
      'He says he forgot to study for the test.',
      'He says he missed the test completely.',
    ],
    correctIndex: 1,
    explanation:
      'In Turn 4, the student says: "Unfortunately, it did not go very well. I studied, but I had difficulty answering some questions."',
  },
  {
    id: 'lq-frm-2',
    conversation: 'formal',
    question: 'When does the student ask to submit the assignment, and how does the teacher respond?',
    options: [
      'Next week; the teacher refuses.',
      'Tomorrow; the teacher accepts but asks him to manage his time better in the future.',
      'Later tonight; the teacher asks him to email it immediately.',
      'On Monday; the teacher deducts marks.',
    ],
    correctIndex: 1,
    explanation:
      'In Turns 12–13, the student asks to submit it tomorrow, and the teacher replies: "That is acceptable, but please try to manage your time better in the future."',
  },
  {
    id: 'lq-frm-3',
    conversation: 'formal',
    question: 'How does the student plan to catch up on the lesson he missed?',
    options: [
      'By reading an online blog.',
      'By asking his classmates for their notes.',
      'By retaking yesterday\'s quiz.',
      'By attending an evening workshop.',
    ],
    correctIndex: 1,
    explanation:
      'In Turn 16, the student says: "I will ask my classmates for their notes."',
  },
  {
    id: 'lq-frm-4',
    conversation: 'formal',
    question: 'How does the student politely end the formal conversation?',
    options: [
      'Thanks! CYA!',
      'See you tomorrow, miss!',
      'Thank you for your time and support, Miss. Have a nice day!',
      'Got it, bye!',
    ],
    correctIndex: 2,
    explanation:
      'In Turn 18, the student says: "Thank you for your time and support, Miss. Have a nice day!"',
  },
];

export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: 'spk-1',
    register: 'informal',
    speaker: 'teacher',
    situation: 'Casual classroom check-in',
    text: "Hey! Haven't seen you talking much in class lately. Everything okay?",
    pronunciationTip:
      'Keep your intonation friendly and rising slightly on "Everything okay?"',
  },
  {
    id: 'spk-2',
    register: 'formal',
    speaker: 'teacher',
    situation: 'Formal academic check-in',
    text: "Good morning! I noticed that you haven't participated much in class recently. Is everything alright?",
    pronunciationTip:
      'Articulate "participated" and "recently" clearly with steady, reassuring British intonation.',
  },
  {
    id: 'spk-3',
    register: 'informal',
    speaker: 'student',
    situation: 'Asking for help casually',
    text: "Got it! And could you give me a hand with my assignment? I'm stuck on the introduction.",
    pronunciationTip:
      'Link "give me a hand" smoothly and emphasise "introduction".',
  },
  {
    id: 'spk-4',
    register: 'formal',
    speaker: 'student',
    situation: 'Asking for help politely',
    text: "Understood. I would also appreciate some help with my assignment. I'm having difficulty writing the introduction.",
    pronunciationTip:
      'Pause briefly after "Understood." and give clear stress to "appreciate" and "difficulty".',
  },
  {
    id: 'spk-5',
    register: 'informal',
    speaker: 'student',
    situation: 'Asking to hand in work late (casual)',
    text: "One more thing, I've been really busy this week, so I haven't finished the assignment. Can I hand it in tomorrow?",
    pronunciationTip:
      'Join "hand it in" smoothly as a single connected phrase.',
  },
  {
    id: 'spk-6',
    register: 'formal',
    speaker: 'student',
    situation: 'Requesting an extension formally',
    text: "I also wanted to ask whether I could submit the assignment tomorrow. I have been quite busy this week and haven't finished it yet.",
    pronunciationTip:
      'Speak "whether I could submit" cleanly without rushing, keeping a polite upward inflection.',
  },
  {
    id: 'spk-7',
    register: 'informal',
    speaker: 'student',
    situation: 'Casual goodbye',
    text: 'I will! Thanks for your help, miss. CYA!',
    pronunciationTip:
      'Warm, upbeat delivery on "Thanks for your help, miss."',
  },
  {
    id: 'spk-8',
    register: 'formal',
    speaker: 'student',
    situation: 'Formal closing and gratitude',
    text: 'Thank you for your time and support, Miss. Have a nice day!',
    pronunciationTip:
      'Speak at a calm, measured pace, stressing "time", "support", and "nice day".',
  },
];
