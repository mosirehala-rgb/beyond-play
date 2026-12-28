import files from '../generated/game-shots.json'

export type CaseImageData = {
  src: string
  width: number
  height: number
  game: string
  alt: string
  source: string
  url: string
  credit: string
  kind?: string
  license?: string
  reference?: boolean
}

const photos: Record<string, CaseImageData> = files

// 左侧是正文所述作品或项目，~ 表示用于说明同类机制的实机参考。
const classics: Record<string, string> = {
  'tic-tac-toe': 'tic', 'guess-scoring': 'rps', 'falling-blocks': 'tetris',
  'maze-pursuit': 'pac', 'invader-pressure': 'invaders',
}
const courses: Record<string, string> = {
  'C00-L01':'mario-0', 'C00-L02':'~baba-0 ~casegame-0 ~studygame-0',
  'C01-L01':'chess toy', 'C01-L02':'tetris', 'C01-L03':'mc-1 civil-2', 'C01-L04':'mario-0',
  'C02-L01':'mario-0', 'C02-L02':'stardew-6', 'C02-L03':'celeste-2', 'C02-L04':'mario-0',
  'C02-L05':'civil-3', 'C02-L06':'tetris', 'C03-L01':'mc-2', 'C03-L02':'portal-1',
  'C03-L03':'journey-4', 'C03-L04':'slay-1', 'C03-L05':'wow-0', 'C03-L06':'celeste-5',
  'C04-L01':'journey-2', 'C04-L02':'detroit-1 botw-0', 'C04-L03':'monument-2', 'C04-L04':'portal-4',
  'C04-L05':'~theRoom-1', 'C04-L06':'last-access', 'C04-L07':'botw-1',
  'C05-L01':'~banished-0', 'C05-L02':'~donot-3', 'C05-L03':'~banished-4', 'C05-L04':'~boardgame-0',
  'C05-L05':'~donot-1', 'C05-L06':'~banished-6', 'C06-L01':'duolingo', 'C06-L02':'~museum2-0',
  'C06-L03':'foldit', 'C06-L04':'~museum2-2', 'C06-L05':'~duolingo', 'C06-L06':'~studygame-2',
}
const articleGroups: Record<string, string> = {
  '001 003 006 075':'rps', '002':'golf', '004 005 009 012 021 024':'tic',
  '007':'toy', '008 029 030 031 032 034 036 037 039 042 070':'chess',
  '010':'mc-3', '011':'mc-1', '013':'mc-4', '014':'pokego',
  '015':'senet touhu', '016':'tennis pong', '017':'wii', '018':'wow-0', '019':'snake angry', '020':'cysee', '022':'touhu',
  '023':'dice', '025':'sims', '026':'~baba-1', '027':'~museum2-1', '028':'mc-2',
  '035':'mc-5', '038':'mc-1',
  '040':'celeste-1', '041':'celeste-2', '043':'celeste-assist', '044':'celeste-4',
  '045':'trophies', '046':'stardew-2', '047':'stardew-6', '048':'~poe-1', '049':'mc-3 stardew-0',
  '050':'gw-6', '051':'poe-2', '052':'gw-4', '053':'mc-2', '054':'gw-7', '055':'mc-3', '056':'mc-4',
  '057':'dice', '058':'~gw-6', '059':'eve-4', '060':'eve-market eve-3', '061 062':'eve-market',
  '063':'~civil-2', '064 066 067':'tetris99', '065':'destiny-2', '068':'destiny-3',
  '069':'keep-1', '071':'cyber', '072':'gw-2', '073':'apex-2', '074':'kart-0',
  '076':'~baba-2', '077':'~factorio-3', '078':'~museum2-3', '079':'mc-1', '080':'mc-3', '081':'mc-4',
  '082':'~baba-3', '083':'wilds-2', '084':'~unpack-0', '085':'~unpack-1', '086':'pikmin-0',
  '087':'~boardgame-4', '088':'~museum2-4', '089':'pikmin-1', '090':'~boardgame-5', '091':'~baba-4',
  '092':'celeste-0', '093':'celeste-8', '094':'celeste-7', '095':'celeste-10', '096':'~theRoom-3',
  '097':'celeste-6', '098':'~stardew-0', '099':'~stardew-4', '100':'~stardew-6',
  '101':'~slay-1', '102':'~studygame-6', '103':'~ring-1', '104':'~slay-3',
  '105':'kart-2', '106':'sea-0', '107':'sea-3', '108':'sea-5', '109':'steam-review', '110':'sea-4',
  '111':'mc-2', '112':'~studygame-1', '113':'~golfgame-0', '114':'~baba-5', '115':'~festival-0',
  '116':'celeste-assist', '117':'mud', '118':'profile', '119':'~baba-4', '120':'~gw-7',
  '121':'~factorio-4', '122':'~timber-1', '123':'~casegame-2',
  '124':'hades-1', '125':'wilds-3', '126':'hades-1', '127':'hades-4', '128':'days-1', '129':'gone-1',
  '130':'rim-1', '131':'hades-0', '132':'~museum2-5', '133':'~gone-0', '134':'monument-1',
  '135':'monument-2', '136':'hades-7', '137':'hades-2', '138':'portal-2', '139':'botw-0',
  '140':'botw-1', '141':'portal-4', '142':'gone-3', '143':'botw-2',
  '144 145 146':'last-access', '147':'~museum2-6', '148':'~studygame-5', '149':'portal-1',
  '150':'~gone-2', '151':'~baba-2', '152':'joycon', '153':'dualSense', '154':'ring-0', '155':'ring-1',
  '156':'monument-3', '157':'portal-6', '158':'moon-0', '159':'wilds-0', '160':'alyx-1', '161':'detroit-2',
  '162':'two-2', '163':'disco-2', '164':'war-1', '165':'last-access', '166':'last-contrast',
  '167':'last-listen ~forza-subtitles', '168':'last-access celeste-assist', '169':'last-access', '170':'last-listen',
  '171':'last-access', '172':'~banished-0', '173':'celeste-assist', '174':'~timber-2', '175':'mc-4', '176':'mc-subtitles',
  '178':'tetris', '179':'invaders', '180':'~banished-1', '181':'~monument-0',
  '182':'~donot-1', '183':'~banished-3', '184':'~boardgame-0', '185':'~timber-0', '186':'~islanders-0',
  '187':'~timber-3', '189':'~boardgame-5', '190':'~forest-0', '191':'~forest-3', '192':'~donot-2',
  '193':'~islanders-1', '194':'~forest-1', '195':'~forest-4', '196':'~hike-2', '197':'~forest-5',
  '198':'~portal-2', '199':'~hike-3', '200':'~donot-4', '201':'~hike-1',
  '202':'~banished-5', '203':'~banished-6', '204':'~timber-4', '206':'~timber-5',
  '207':'~casegame-0', '208':'~theRoom-2', '209':'~gallery-0', '210':'~hunt-1', '211':'~portal-7',
  '212':'~alyx-0', '213':'~disco-2', '214':'~civil-4', '215':'~theRoom-0', '216':'~casegame-1',
  '217':'~celeste-9', '218':'gw-0', '219':'~celeste-11', '220':'~portal-1', '221':'~puzzle-0',
  '222':'~casegame-2', '223':'~duolingo', '224':'~celeste-10', '225':'~portal-6', '226':'~casegame-3', '227':'~museum2-7',
  '230':'~duolingo', '231':'~studygame-5', '232':'~museum2-8', '233':'~baba-3 ~duolingo',
  '234':'~duolingo ~baba-0', '235':'~museum2-0', '236':'~museum2-1', '237':'~museum2-2', '238':'~museum2-3',
  '239':'~museum2-4', '240':'~museum2-5', '241':'~museum2-6', '242':'~museum2-7',
  '243':'~museum2-8', '244':'~museum2-9', '245':'~museum2-1', '246':'~duolingo ~museum2-2',
  '247':'~studygame-3', '248':'~studygame-2', '249':'foldit', '250':'~banished-4',
  '251':'~mini-0', '252':'~cities-0', '253':'~museum2-5', '254':'~eco-2', '255':'~museum2-3',
  '256':'~casegame-1', '257':'~banished-6', '258':'~timber-6', '259':'~museum2-2', '260':'~duolingo',
  '262':'~museum2-8', '263':'duolingo', '264':'~zoo-1', '265':'museum-study vr-study ~last-access',
  '269':'~studygame-6', '270':'vr-study', '274':'never-0', '275':'never-6', '276':'papers-1',
  '277':'journey-0 papers-2 never-3', '278':'genshin-0', '279':'genshin-1', '280':'genshin-2', '281':'genshin-3',
  '282':'never-2', '283':'~never-4', '284':'never-6', '287':'~islanders-0', '288':'~baba-0',
  '289':'stardew-0 hades-1 gamepass honor', '291':'~days-1', '294':'~days-3', '295':'resident5 hoi', '296':'~two-2', '298':'~sea-3', '299':'destiny-0',
  '308':'~studygame-6', '310':'~duolingo', '311':'~duolingo', '313':'~studygame-2', '316':'~studygame-5', '317':'~celeste-assist',
}
const articles = Object.fromEntries(Object.entries(articleGroups).flatMap(([ids, photos]) =>
  ids.split(' ').map(id => ['KN' + id.padStart(3, '0'), photos])))
const index: Record<string, string> = { ...articles, ...courses, ...classics,
  'KN279-2': 'wukong-2', 'report-lab': '~museum2-5', 'report-journal': '~studygame-5',
  'KN246-1': '~duolingo', 'KN246-2': '~museum2-2',
  'genre-action':'mario-0', 'genre-adventure':'monkey-1', 'genre-rpg':'ff-1', 'genre-strategy':'civil-2',
  'genre-simulation':'cities-1', 'genre-puzzle':'portal2-1', 'genre-sandbox':'mc-2', 'genre-casual':'candy',
  'case-KN233-a':'~baba-3', 'case-KN233-b':'~museum2-8', 'case-KN233-c':'~museum2-4',
  'case-KN265-a':'museum-study', 'case-KN265-b':'vr-study', 'case-KN265-c':'~last-access',
  'case-KN277-a':'journey-0', 'case-KN277-b':'papers-2', 'case-KN277-c':'never-3',
  'case-KN289-buy':'stardew-0 hades-1', 'case-KN289-free':'honor', 'case-KN289-subscription':'gamepass',
}

export const hasCasePhotoPlan = (id: string) => Object.hasOwn(index, id)

export function caseImages(id: string): CaseImageData[] {
  return (index[id] ?? '').split(' ').flatMap(key => {
    const reference = key.startsWith('~')
    const image = photos[reference ? key.slice(1) : key]
    return image ? [{ ...image, reference }] : []
  })
}
