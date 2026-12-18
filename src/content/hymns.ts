// SAMPLE HYMNAL DATA — public-domain hymn texts only (all written before 1900).
// Numbers are sample numbers for the prototype and do NOT follow the official
// Seventh-day Adventist Hymnal (1985). Real hymnal content needs permission (PRD §14.2).

export type Hymn = {
  number: number;
  title: string;
  author: string;
  year: number;
  verses: string[][]; // each verse is a list of lines
  refrain?: string[];
  topics: string[];
};

export const HYMNAL_META = {
  id: 'hymnal-sample',
  title: 'Sample Hymnal (public-domain texts)',
  contentType: 'hymnal',
  source: 'Public-domain hymn texts (pre-1900), entered for the prototype',
  edition: 'Prototype sample — not the official SDA Hymnal numbering',
  importedOn: '2026-12-18',
  rights: 'public-domain',
  offline: true,
};

const v = (s: string) => s.split(' / ');

export const HYMNS: Hymn[] = [
  { number: 12, title: 'O Worship the King', author: 'Robert Grant', year: 1833, topics: ['praise', 'majesty'],
    verses: [
      v('O worship the King, all glorious above, / O gratefully sing His power and His love; / Our Shield and Defender, the Ancient of Days, / Pavilioned in splendor, and girded with praise.'),
      v('O tell of His might, O sing of His grace, / Whose robe is the light, whose canopy space; / His chariots of wrath the deep thunderclouds form, / And dark is His path on the wings of the storm.'),
    ] },
  { number: 23, title: 'Holy, Holy, Holy', author: 'Reginald Heber', year: 1826, topics: ['worship', 'trinity', 'morning'],
    verses: [
      v('Holy, holy, holy! Lord God Almighty! / Early in the morning our song shall rise to Thee; / Holy, holy, holy! merciful and mighty! / God in three Persons, blessed Trinity!'),
      v('Holy, holy, holy! all the saints adore Thee, / Casting down their golden crowns around the glassy sea; / Cherubim and seraphim falling down before Thee, / Which wert, and art, and evermore shalt be.'),
      v('Holy, holy, holy! though the darkness hide Thee, / Though the eye of sinful man Thy glory may not see; / Only Thou art holy; there is none beside Thee, / Perfect in power, in love, and purity.'),
      v('Holy, holy, holy! Lord God Almighty! / All Thy works shall praise Thy name, in earth, and sky, and sea; / Holy, holy, holy! merciful and mighty! / God in three Persons, blessed Trinity!'),
    ] },
  { number: 46, title: 'All Hail the Power of Jesus’ Name', author: 'Edward Perronet', year: 1779, topics: ['praise', 'christ'],
    verses: [
      v('All hail the power of Jesus’ name! / Let angels prostrate fall; / Bring forth the royal diadem, / And crown Him Lord of all; / Bring forth the royal diadem, / And crown Him Lord of all.'),
      v('Ye chosen seed of Israel’s race, / Ye ransomed from the fall, / Hail Him who saves you by His grace, / And crown Him Lord of all; / Hail Him who saves you by His grace, / And crown Him Lord of all.'),
      v('Let every kindred, every tribe, / On this terrestrial ball, / To Him all majesty ascribe, / And crown Him Lord of all; / To Him all majesty ascribe, / And crown Him Lord of all.'),
    ] },
  { number: 91, title: 'Crown Him with Many Crowns', author: 'Matthew Bridges', year: 1851, topics: ['praise', 'christ', 'kingship'],
    verses: [
      v('Crown Him with many crowns, / The Lamb upon His throne; / Hark! how the heavenly anthem drowns / All music but its own! / Awake, my soul, and sing / Of Him who died for thee, / And hail Him as thy matchless King / Through all eternity.'),
    ] },
  { number: 122, title: 'Joy to the World', author: 'Isaac Watts', year: 1719, topics: ['advent', 'joy', 'christ'],
    verses: [
      v('Joy to the world! the Lord is come; / Let earth receive her King; / Let every heart prepare Him room, / And heaven and nature sing, / And heaven and nature sing, / And heaven, and heaven, and nature sing.'),
      v('Joy to the earth! the Saviour reigns; / Let men their songs employ; / While fields and floods, rocks, hills, and plains / Repeat the sounding joy, / Repeat the sounding joy, / Repeat, repeat the sounding joy.'),
      v('He rules the world with truth and grace, / And makes the nations prove / The glories of His righteousness, / And wonders of His love, / And wonders of His love, / And wonders, wonders of His love.'),
    ] },
  { number: 150, title: 'A Mighty Fortress Is Our God', author: 'Martin Luther; tr. Frederick H. Hedge', year: 1853, topics: ['trust', 'protection', 'faith'],
    verses: [
      v('A mighty fortress is our God, / A bulwark never failing; / Our helper He, amid the flood / Of mortal ills prevailing. / For still our ancient foe / Doth seek to work us woe; / His craft and power are great, / And, armed with cruel hate, / On earth is not his equal.'),
      v('Did we in our own strength confide, / Our striving would be losing; / Were not the right Man on our side, / The Man of God’s own choosing. / Dost ask who that may be? / Christ Jesus, it is He; / Lord Sabaoth His name, / From age to age the same, / And He must win the battle.'),
    ] },
  { number: 172, title: 'Come, Thou Fount of Every Blessing', author: 'Robert Robinson', year: 1758, topics: ['grace', 'praise'],
    verses: [
      v('Come, Thou Fount of every blessing, / Tune my heart to sing Thy grace; / Streams of mercy, never ceasing, / Call for songs of loudest praise. / Teach me some melodious sonnet, / Sung by flaming tongues above; / Praise the mount! I’m fixed upon it, / Mount of Thy redeeming love.'),
      v('Here I raise mine Ebenezer; / Hither by Thy help I’m come; / And I hope, by Thy good pleasure, / Safely to arrive at home. / Jesus sought me when a stranger, / Wandering from the fold of God; / He, to rescue me from danger, / Interposed His precious blood.'),
      v('O to grace how great a debtor / Daily I’m constrained to be! / Let Thy goodness, like a fetter, / Bind my wandering heart to Thee. / Prone to wander, Lord, I feel it, / Prone to leave the God I love; / Here’s my heart, O take and seal it, / Seal it for Thy courts above.'),
    ] },
  { number: 199, title: 'Rock of Ages', author: 'Augustus M. Toplady', year: 1776, topics: ['grace', 'salvation', 'cross'],
    verses: [
      v('Rock of Ages, cleft for me, / Let me hide myself in Thee; / Let the water and the blood, / From Thy wounded side which flowed, / Be of sin the double cure, / Save from wrath and make me pure.'),
      v('Not the labors of my hands / Can fulfill Thy law’s demands; / Could my zeal no respite know, / Could my tears forever flow, / All for sin could not atone; / Thou must save, and Thou alone.'),
      v('Nothing in my hand I bring, / Simply to Thy cross I cling; / Naked, come to Thee for dress; / Helpless, look to Thee for grace; / Foul, I to the fountain fly; / Wash me, Saviour, or I die.'),
      v('While I draw this fleeting breath, / When mine eyes shall close in death, / When I soar to worlds unknown, / See Thee on Thy judgment throne, / Rock of Ages, cleft for me, / Let me hide myself in Thee.'),
    ] },
  { number: 233, title: 'Just As I Am', author: 'Charlotte Elliott', year: 1835, topics: ['invitation', 'surrender'],
    verses: [
      v('Just as I am, without one plea, / But that Thy blood was shed for me, / And that Thou bidd’st me come to Thee, / O Lamb of God, I come! I come!'),
      v('Just as I am, and waiting not / To rid my soul of one dark blot, / To Thee whose blood can cleanse each spot, / O Lamb of God, I come! I come!'),
      v('Just as I am, though tossed about / With many a conflict, many a doubt, / Fightings and fears within, without, / O Lamb of God, I come! I come!'),
      v('Just as I am, Thou wilt receive, / Wilt welcome, pardon, cleanse, relieve; / Because Thy promise I believe, / O Lamb of God, I come! I come!'),
    ] },
  { number: 250, title: 'Jesus Loves Me', author: 'Anna B. Warner', year: 1860, topics: ['children', 'love'],
    verses: [v('Jesus loves me! this I know, / For the Bible tells me so; / Little ones to Him belong; / They are weak, but He is strong.')],
    refrain: v('Yes, Jesus loves me! / Yes, Jesus loves me! / Yes, Jesus loves me! / The Bible tells me so.') },
  { number: 278, title: 'Softly and Tenderly', author: 'Will L. Thompson', year: 1880, topics: ['invitation', 'appeal'],
    verses: [
      v('Softly and tenderly Jesus is calling, / Calling for you and for me; / See, on the portals He’s waiting and watching, / Watching for you and for me.'),
      v('Why should we tarry when Jesus is pleading, / Pleading for you and for me? / Why should we linger and heed not His mercies, / Mercies for you and for me?'),
    ],
    refrain: v('Come home, come home, / Ye who are weary, come home; / Earnestly, tenderly, Jesus is calling, / Calling, O sinner, come home!') },
  { number: 305, title: 'Faith of Our Fathers', author: 'Frederick W. Faber', year: 1849, topics: ['faith', 'faithfulness'],
    verses: [v('Faith of our fathers! living still / In spite of dungeon, fire, and sword: / O how our hearts beat high with joy / Whene’er we hear that glorious word! / Faith of our fathers, holy faith! / We will be true to thee till death!')] },
  { number: 330, title: 'Amazing Grace', author: 'John Newton', year: 1779, topics: ['grace', 'salvation'],
    verses: [
      v('Amazing grace! how sweet the sound / That saved a wretch like me! / I once was lost, but now am found, / Was blind, but now I see.'),
      v('’Twas grace that taught my heart to fear, / And grace my fears relieved; / How precious did that grace appear / The hour I first believed!'),
      v('Through many dangers, toils, and snares, / I have already come; / ’Tis grace hath brought me safe thus far, / And grace will lead me home.'),
      v('When we’ve been there ten thousand years, / Bright shining as the sun, / We’ve no less days to sing God’s praise / Than when we’d first begun.'),
    ] },
  { number: 341, title: 'To God Be the Glory', author: 'Fanny J. Crosby', year: 1875, topics: ['praise', 'salvation'],
    verses: [v('To God be the glory, great things He hath done; / So loved He the world that He gave us His Son, / Who yielded His life an atonement for sin, / And opened the life gate that all may go in.')],
    refrain: v('Praise the Lord, praise the Lord, / Let the earth hear His voice! / Praise the Lord, praise the Lord, / Let the people rejoice! / O come to the Father, through Jesus the Son, / And give Him the glory, great things He hath done.') },
  { number: 362, title: 'Blessed Assurance', author: 'Fanny J. Crosby', year: 1873, topics: ['assurance', 'faith', 'testimony'],
    verses: [
      v('Blessed assurance, Jesus is mine! / O what a foretaste of glory divine! / Heir of salvation, purchase of God, / Born of His Spirit, washed in His blood.'),
      v('Perfect submission, perfect delight, / Visions of rapture now burst on my sight; / Angels descending bring from above / Echoes of mercy, whispers of love.'),
      v('Perfect submission, all is at rest, / I in my Saviour am happy and blest; / Watching and waiting, looking above, / Filled with His goodness, lost in His love.'),
    ],
    refrain: v('This is my story, this is my song, / Praising my Saviour all the day long; / This is my story, this is my song, / Praising my Saviour all the day long.') },
  { number: 388, title: 'Trust and Obey', author: 'John H. Sammis', year: 1887, topics: ['faith', 'obedience', 'trust'],
    verses: [v('When we walk with the Lord / In the light of His word, / What a glory He sheds on our way! / While we do His good will, / He abides with us still, / And with all who will trust and obey.')],
    refrain: v('Trust and obey, for there’s no other way / To be happy in Jesus, but to trust and obey.') },
  { number: 405, title: '’Tis So Sweet to Trust in Jesus', author: 'Louisa M. R. Stead', year: 1882, topics: ['faith', 'trust'],
    verses: [
      v('’Tis so sweet to trust in Jesus, / Just to take Him at His word; / Just to rest upon His promise; / Just to know, “Thus saith the Lord.”'),
      v('O how sweet to trust in Jesus, / Just to trust His cleansing blood; / Just in simple faith to plunge me / ’Neath the healing, cleansing flood!'),
    ],
    refrain: v('Jesus, Jesus, how I trust Him! / How I’ve proved Him o’er and o’er! / Jesus, Jesus, precious Jesus! / O for grace to trust Him more!') },
  { number: 420, title: 'I Need Thee Every Hour', author: 'Annie S. Hawks', year: 1872, topics: ['prayer', 'dependence'],
    verses: [
      v('I need Thee every hour, / Most gracious Lord; / No tender voice like Thine / Can peace afford.'),
      v('I need Thee every hour; / Stay Thou nearby; / Temptations lose their power / When Thou art nigh.'),
    ],
    refrain: v('I need Thee, O I need Thee; / Every hour I need Thee! / O bless me now, my Saviour, / I come to Thee.') },
  { number: 441, title: 'What a Friend We Have in Jesus', author: 'Joseph M. Scriven', year: 1855, topics: ['prayer', 'comfort'],
    verses: [
      v('What a friend we have in Jesus, / All our sins and griefs to bear! / What a privilege to carry / Everything to God in prayer! / O what peace we often forfeit, / O what needless pain we bear, / All because we do not carry / Everything to God in prayer!'),
      v('Have we trials and temptations? / Is there trouble anywhere? / We should never be discouraged; / Take it to the Lord in prayer. / Can we find a friend so faithful / Who will all our sorrows share? / Jesus knows our every weakness; / Take it to the Lord in prayer.'),
      v('Are we weak and heavy laden, / Cumbered with a load of care? / Precious Saviour, still our refuge— / Take it to the Lord in prayer. / Do thy friends despise, forsake thee? / Take it to the Lord in prayer; / In His arms He’ll take and shield thee, / Thou wilt find a solace there.'),
    ] },
  { number: 470, title: 'Sweet Hour of Prayer', author: 'William W. Walford', year: 1845, topics: ['prayer'],
    verses: [
      v('Sweet hour of prayer! sweet hour of prayer! / That calls me from a world of care, / And bids me at my Father’s throne / Make all my wants and wishes known. / In seasons of distress and grief, / My soul has often found relief, / And oft escaped the tempter’s snare / By thy return, sweet hour of prayer!'),
      v('Sweet hour of prayer! sweet hour of prayer! / The joys I feel, the bliss I share, / Of those whose anxious spirits burn / With strong desires for thy return! / With such I hasten to the place / Where God my Saviour shows His face, / And gladly take my station there, / And wait for thee, sweet hour of prayer!'),
    ] },
  { number: 486, title: 'Nearer, My God, to Thee', author: 'Sarah F. Adams', year: 1841, topics: ['devotion', 'nearness'],
    verses: [
      v('Nearer, my God, to Thee, nearer to Thee! / E’en though it be a cross that raiseth me, / Still all my song shall be, nearer, my God, to Thee, / Nearer, my God, to Thee, nearer to Thee!'),
      v('Though like the wanderer, the sun gone down, / Darkness be over me, my rest a stone; / Yet in my dreams I’d be nearer, my God, to Thee, / Nearer, my God, to Thee, nearer to Thee!'),
      v('There let the way appear, steps unto heaven; / All that Thou sendest me, in mercy given; / Angels to beckon me nearer, my God, to Thee, / Nearer, my God, to Thee, nearer to Thee!'),
    ] },
  { number: 503, title: 'It Is Well with My Soul', author: 'Horatio G. Spafford', year: 1873, topics: ['peace', 'assurance', 'second coming'],
    verses: [
      v('When peace, like a river, attendeth my way, / When sorrows like sea billows roll; / Whatever my lot, Thou hast taught me to say, / It is well, it is well with my soul.'),
      v('Though Satan should buffet, though trials should come, / Let this blest assurance control, / That Christ hath regarded my helpless estate, / And hath shed His own blood for my soul.'),
      v('My sin—oh, the bliss of this glorious thought!— / My sin, not in part but the whole, / Is nailed to the cross, and I bear it no more, / Praise the Lord, praise the Lord, O my soul!'),
      v('And, Lord, haste the day when my faith shall be sight, / The clouds be rolled back as a scroll; / The trump shall resound, and the Lord shall descend, / Even so, it is well with my soul.'),
    ],
    refrain: v('It is well with my soul, / It is well, it is well with my soul.') },
  { number: 530, title: 'Abide with Me', author: 'Henry F. Lyte', year: 1847, topics: ['evening', 'comfort'],
    verses: [
      v('Abide with me; fast falls the eventide; / The darkness deepens; Lord, with me abide; / When other helpers fail and comforts flee, / Help of the helpless, O abide with me.'),
      v('Swift to its close ebbs out life’s little day; / Earth’s joys grow dim; its glories pass away; / Change and decay in all around I see; / O Thou who changest not, abide with me.'),
      v('I need Thy presence every passing hour; / What but Thy grace can foil the tempter’s power? / Who, like Thyself, my guide and stay can be? / Through cloud and sunshine, Lord, abide with me.'),
    ] },
  { number: 548, title: 'Stand Up, Stand Up for Jesus', author: 'George Duffield Jr.', year: 1858, topics: ['courage', 'service'],
    verses: [v('Stand up, stand up for Jesus, / Ye soldiers of the cross; / Lift high His royal banner, / It must not suffer loss. / From victory unto victory / His army shall He lead, / Till every foe is vanquished, / And Christ is Lord indeed.')] },
  { number: 590, title: 'Shall We Gather at the River', author: 'Robert Lowry', year: 1864, topics: ['heaven', 'hope'],
    verses: [
      v('Shall we gather at the river, / Where bright angel feet have trod, / With its crystal tide forever / Flowing by the throne of God?'),
      v('On the margin of the river, / Washing up its silver spray, / We will walk and worship ever, / All the happy golden day.'),
    ],
    refrain: v('Yes, we’ll gather at the river, / The beautiful, the beautiful river; / Gather with the saints at the river / That flows by the throne of God.') },
];

export const hymnByNumber = (n: number) => HYMNS.find((h) => h.number === n);
export const hymnIndex = (n: number) => HYMNS.findIndex((h) => h.number === n);
