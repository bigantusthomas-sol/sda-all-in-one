// SAMPLE SABBATH SCHOOL CONTENT — original placeholder text written for the prototype.
// It follows the structure of a quarterly (divisions → quarter → week → day) but is NOT
// official General Conference Sabbath School material. Real lessons need a source agreement (PRD §14.3).
// Inline Bible references use [[Book c:v]]. Memory texts are pulled live from the KJV data.

export type LessonDay = {
  title: string;
  read?: string[];          // "Read for this week's study" / passages for the day
  body: string[];           // paragraphs; may contain [[refs]]
  questions?: string[];
  egw?: { book: 'ed' | 'gc'; chapter: number; label: string; note: string };
};

export type LessonWeek = {
  number: number;
  title: string;
  memoryText?: string;      // reference only
  days?: LessonDay[];       // 7 days: Sabbath afternoon → Friday. Missing = not written in sample.
};

export type Quarter = {
  id: string;
  title: string;
  subtitle: string;
  year: number;
  q: number;
  start: string;            // ISO date of the first Sabbath
  cover: string;            // cover colour key (see COVERS in ui/theme)
  weeks: LessonWeek[];
};

export type Division = { id: string; name: string; ages: string; quarter?: Quarter };

export const DAY_NAMES = ['Sabbath', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const DAY_SHORT = ['Sab', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const adultQuarter: Quarter = {
  id: 'adult-2026-q4', title: 'Living by Faith', subtitle: 'Sample quarterly · Adult', year: 2026, q: 4,
  start: '2026-09-26', cover: 'primary',
  weeks: [
    { number: 1, title: 'What Is Faith?' },
    { number: 2, title: 'Abel and the Better Sacrifice' },
    { number: 3, title: 'Enoch Walked with God' },
    { number: 4, title: 'Noah: Building on a Promise' },
    { number: 5, title: 'Abraham: Going Out Not Knowing' },
    { number: 6, title: 'Sarah and the God of the Impossible' },
    { number: 7, title: 'Moses: Seeing the Invisible' },
    { number: 8, title: 'Rahab: Faith from the Outside' },
    { number: 9, title: 'Faith Under Fire' },
    { number: 10, title: 'The Faith of Jesus' },
    { number: 11, title: 'Faith and the Word' },
    {
      number: 12, title: 'Faith That Works', memoryText: 'Hebrews 11:6',
      days: [
        {
          title: 'Sabbath Afternoon',
          read: ['Hebrews 11:1-6', 'Genesis 15:1-6', 'Romans 4:18-22', 'Mark 9:17-24', 'James 2:14-26', 'Ephesians 2:8-10'],
          body: [
            'Faith is one of the most used and least examined words in the Christian vocabulary. We speak of "having faith," "losing faith," and "the faith," often without pausing to ask what Scripture means by it.',
            'This week we look at faith from several sides: as trust in a Person rather than a feeling, as the means by which God counts us righteous, as something that can grow even while it struggles, and as a living confidence that shows itself in what we do.',
            'Throughout the week, notice how often faith in the Bible is a response to something God has already said or done. Faith does not create the promise; it takes hold of it.',
          ],
        },
        {
          title: 'The Substance of Things Hoped For',
          read: ['Hebrews 11:1-3'],
          body: [
            'Read [[Hebrews 11:1-3]]. The writer does not give an abstract definition so much as a description of what faith does: it gives present reality to what is promised and certainty about what is not yet seen.',
            'Notice that verse 3 connects faith with creation itself. The same word that called the worlds into being is the word faith rests on. To believe God is to take His word as the most solid thing there is.',
            'Faith, then, is not wishful thinking. It is a reasoned trust in the character of the One who has spoken. Compare [[Romans 10:17]]: faith comes by hearing, and hearing by the word of God.',
          ],
          questions: ['What is the difference between hoping something is true and having "the substance of things hoped for"?', 'How does knowing who God is shape how you trust what He says?'],
        },
        {
          title: 'Counted for Righteousness',
          read: ['Genesis 15:1-6', 'Romans 4:3'],
          body: [
            'Read [[Genesis 15:1-6]]. Abram had a promise but no son, and the years were passing. God took him outside and pointed to the stars.',
            'Verse 6 is one of the most important sentences in the Old Testament: "And he believed in the LORD; and he counted it to him for righteousness." Paul quotes it in [[Romans 4:3]] to show that God has always accepted people on the basis of faith.',
            'Abram did not earn God\'s approval by believing hard enough. He simply trusted the One who promised, and God credited that trust as righteousness.',
          ],
          questions: ['Why do you think God chose the stars as a sign for Abram?', 'What promise of God are you being asked to trust today without yet seeing it fulfilled?'],
        },
        {
          title: 'Fully Persuaded',
          read: ['Romans 4:18-22'],
          body: [
            'Read [[Romans 4:18-22]]. Paul says Abraham "considered not his own body now dead" and "staggered not at the promise of God through unbelief."',
            'This does not mean Abraham ignored the facts. He knew exactly how old he was. But he weighed those facts against the power and faithfulness of God, and God weighed more.',
            'Being "fully persuaded" (verse 21) is the fruit of looking steadily at God rather than at the obstacles. Faith grows as we give glory to God, remembering what He has already done.',
          ],
          questions: ['What "facts" in your life seem to argue against God\'s promises?', 'How does giving glory to God strengthen faith?'],
        },
        {
          title: 'Help Thou Mine Unbelief',
          read: ['Mark 9:17-24'],
          body: [
            'Read [[Mark 9:17-24]]. A desperate father brings his son to the disciples, who cannot help. When he finally reaches Jesus, his request is tentative: "If thou canst do any thing."',
            'Jesus turns the "if" around: "If thou canst believe, all things are possible to him that believeth." The father\'s reply is one of the most honest prayers in Scripture: "Lord, I believe; help thou mine unbelief."',
            'Jesus did not reject this mixed and struggling faith. He healed the boy. Faith does not have to be perfect to be real; it has to be directed toward Him.',
          ],
          questions: ['Why is the father\'s prayer such an encouragement to people who struggle with doubt?', 'How can a church community make room for honest, struggling faith?'],
        },
        {
          title: 'Faith Made Perfect',
          read: ['James 2:14-26', 'Ephesians 2:8-10'],
          body: [
            'Read [[James 2:14-26]]. James asks what good it is to say we have faith if nothing in our lives shows it. "Faith, if it hath not works, is dead, being alone" ([[James 2:17]]).',
            'Some have thought James contradicts Paul. But read [[Ephesians 2:8-10]]: we are saved by grace through faith, not of works, and we are "created in Christ Jesus unto good works." Paul and James describe the same living faith from two sides.',
            'Works are not the root of salvation but the fruit of it. A tree is not made alive by its apples, yet a living tree bears them.',
          ],
          questions: ['How would you explain the relationship between faith and works to a new believer?', 'What "works" would naturally flow from trusting God more fully this week?'],
        },
        {
          title: 'Further Thought',
          body: [
            'Faith is not an achievement we present to God but a hand we hold out to receive what He freely gives. It begins with hearing His word, it is credited as righteousness, it can grow through honest struggle, and it shows itself in a changed life.',
            'Read the chapter "Faith and Prayer" in Education, especially the opening section "What Is Faith?"',
          ],
          egw: { book: 'ed', chapter: 30, label: 'Education, “Faith and Prayer”', note: 'Opening section: “What Is Faith?”' },
          questions: [
            'Discuss: Is it possible to have faith and still have questions? Use the story of the father in Mark 9 in your answer.',
            'How does the example of Abraham help us when God\'s promises seem slow to be fulfilled?',
            'In what practical ways can your Sabbath School class "show" its faith in the community this week?',
          ],
        },
      ],
    },
    {
      number: 13, title: 'The Just Shall Live by Faith', memoryText: 'Habakkuk 2:4',
      days: [
        {
          title: 'Sabbath Afternoon',
          read: ['Habakkuk 1:2-4', 'Habakkuk 2:1-4', 'Romans 1:16-17', 'Galatians 2:20', 'Hebrews 12:1-2'],
          body: [
            'One short phrase from a little-read prophet has echoed through history: "the just shall live by his faith." Paul built on it, and centuries later it changed the life of a troubled monk named Martin Luther.',
            'This week we follow that phrase from Habakkuk\'s watchtower to the cross, and finally to our own daily walk.',
          ],
        },
        {
          title: 'How Long, O Lord?',
          read: ['Habakkuk 1:2-4'],
          body: [
            'Read [[Habakkuk 1:2-4]]. The prophet begins not with praise but with a complaint. He sees violence and injustice and asks why God seems silent.',
            'Scripture does not hide these questions. Faith in the Bible often speaks with God about what it does not understand.',
          ],
          questions: ['Why do you think God included Habakkuk\'s complaint in Scripture?'],
        },
        {
          title: 'The Watchtower',
          read: ['Habakkuk 2:1-4'],
          body: [
            'Read [[Habakkuk 2:1-4]]. Habakkuk decides to wait and watch for God\'s answer. God tells him to write the vision plainly, because it will surely come, "though it tarry."',
            'In the middle of this answer stands the great contrast of verse 4: the proud soul is not upright, "but the just shall live by his faith."',
          ],
          questions: ['What does it look like to "stand upon the watch" in prayer today?'],
        },
        {
          title: 'The Power of God unto Salvation',
          read: ['Romans 1:16-17'],
          body: [
            'Read [[Romans 1:16-17]]. Paul quotes Habakkuk at the very start of his greatest letter. The gospel reveals "the righteousness of God," received from faith to faith.',
            'What Habakkuk held on to in a time of crisis, Paul presents as the heart of the good news for everyone who believes.',
          ],
          questions: ['Why is Paul "not ashamed" of the gospel?'],
        },
        {
          title: 'Christ Liveth in Me',
          read: ['Galatians 2:20'],
          body: [
            'Read [[Galatians 2:20]]. Living by faith is not only a moment of conversion; it is a way of life. "The life which I now live in the flesh I live by the faith of the Son of God."',
            'Faith unites us with Christ so that His life becomes the source of ours.',
          ],
          questions: ['What changes when we see faith as a relationship rather than a transaction?'],
        },
        {
          title: 'Looking unto Jesus',
          read: ['Hebrews 12:1-2'],
          body: [
            'Read [[Hebrews 12:1-2]]. After the long list of faithful men and women in chapter 11, the writer points to Jesus, "the author and finisher of our faith."',
            'The race of faith is run by looking away from ourselves and toward Him.',
          ],
          questions: ['Which person from Hebrews 11 encourages you most, and why?'],
        },
        {
          title: 'Further Thought',
          body: [
            'Read how this text transformed Martin Luther in The Great Controversy, chapter "Luther\'s Separation from Rome."',
          ],
          egw: { book: 'gc', chapter: 7, label: 'The Great Controversy, “Luther’s Separation from Rome”', note: 'Luther discovers “the just shall live by faith.”' },
          questions: ['How might the truth of righteousness by faith change the way we treat others?', 'Share a time when waiting on God was rewarded.'],
        },
      ],
    },
  ],
};

const primaryQuarter: Quarter = {
  id: 'primary-2026-q4', title: 'Jesus Helps Us', subtitle: 'Sample quarterly · Primary', year: 2026, q: 4,
  start: '2026-09-26', cover: 'tertiary',
  weeks: [
    ...Array.from({ length: 11 }, (_, i) => ({ number: i + 1, title: ['Jesus Loves Children', 'A Boy Shares His Lunch', 'Calm in the Storm', 'Ten Lepers', 'Zacchaeus Climbs a Tree', 'The Lost Sheep', 'A Widow\'s Gift', 'Jairus\'s Daughter', 'Blind Bartimaeus', 'The Good Samaritan', 'Mary Listens'][i] })),
    {
      number: 12, title: 'A Worried Dad Trusts Jesus', memoryText: 'Mark 9:23',
      days: [
        { title: 'Sabbath', body: ['A dad had a son who was very sick. He wanted help so much! Who do you think he went to? This week we will learn that Jesus can help us even when we feel worried.'] },
        { title: 'Sunday', read: ['Mark 9:17-18'], body: ['Read [[Mark 9:17-18]] with your family. The dad asked Jesus\' helpers first, but they could not help. Draw a picture of someone you go to when you need help.'] },
        { title: 'Monday', read: ['Mark 9:19-22'], body: ['Read [[Mark 9:19-22]]. Jesus said, "Bring him unto me." Jesus wants us to come to Him with everything. Tell Jesus about something that worries you.'] },
        { title: 'Tuesday', read: ['Mark 9:23'], body: ['Say the memory verse together: [[Mark 9:23]]. Clap once for each word you remember!'] },
        { title: 'Wednesday', read: ['Mark 9:24'], body: ['The dad said, "Lord, I believe; help thou mine unbelief." Read [[Mark 9:24]]. It is OK to ask Jesus to help us trust Him more.'] },
        { title: 'Thursday', read: ['Mark 9:25-27'], body: ['Read [[Mark 9:25-27]]. Jesus made the boy well and helped him stand up. Act out the story with your family.'] },
        { title: 'Friday', body: ['Sing "Jesus Loves Me" together. Thank Jesus for always listening and always helping.'], questions: ['What can you tell Jesus about tonight?'] },
      ],
    },
    { number: 13, title: 'Jesus Is Coming Again' },
  ],
};

export const DIVISIONS: Division[] = [
  { id: 'adult', name: 'Adult', ages: '18+', quarter: adultQuarter },
  { id: 'youth', name: 'Youth', ages: '18–35' },
  { id: 'teen', name: 'Teen', ages: '13–18' },
  { id: 'junior', name: 'Junior', ages: '10–12' },
  { id: 'primary', name: 'Primary', ages: '6–9', quarter: primaryQuarter },
  { id: 'kindergarten', name: 'Kindergarten', ages: '3–5' },
  { id: 'beginners', name: 'Beginners', ages: '0–2' },
];

export const LESSONS_META = {
  id: 'sabbath-school-sample',
  contentType: 'sabbath-school',
  source: 'Original placeholder text written for the prototype',
  edition: 'Sample Q4 2026',
  importedOn: '2026-12-18',
  rights: 'original-placeholder',
  offline: true,
};

export const getDivision = (id: string) => DIVISIONS.find((d) => d.id === id);

export function dayDate(q: Quarter, week: number, day: number): Date {
  const d = new Date(q.start + 'T12:00:00');
  d.setDate(d.getDate() + (week - 1) * 7 + day);
  return d;
}

/** Current week/day for a quarter based on today. Falls back to the latest written week. */
export function currentPosition(q: Quarter, today = new Date()): { week: number; day: number } {
  const start = new Date(q.start + 'T00:00:00');
  const diff = Math.floor((today.getTime() - start.getTime()) / 86400000);
  const week = Math.floor(diff / 7) + 1;
  if (diff >= 0 && week <= q.weeks.length && q.weeks[week - 1].days) return { week, day: diff % 7 };
  const last = [...q.weeks].reverse().find((w) => w.days);
  return { week: last?.number ?? 1, day: 0 };
}

/** Splits text into plain and [[ref]] segments. */
export function splitRefs(text: string): { text: string; ref?: string }[] {
  const out: { text: string; ref?: string }[] = [];
  const re = /\[\[([^\]]+)\]\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], ref: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}
