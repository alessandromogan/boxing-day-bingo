// Pool of bingo moments. Keep text short so it fits a phone-width square.
export const POOL = [
  // Batting
  'Six into the crowd', 'Crowd catches a six', 'Four through the covers', 'Edge flies past slip for 4',
  'Reverse sweep', 'Ramp or scoop shot', 'Batter reaches 50', 'Century!', 'Duck', 'Golden duck',
  'Big leave, just misses off', 'Batter wears one on the body', 'Bat breaks', 'Overthrows',
  'Byes to the rope', '50 partnership', 'Batter walks', 'Batter charges the spinner',
  // Bowling & fielding
  'Clean bowled', 'LBW given', 'Caught behind', 'Stumping', 'Caught on the boundary', 'Diving catch',
  'Dropped catch', 'Run out', 'Direct hit at the stumps', 
  'Bowler bowls 5 maidens', 'Bouncer barrage', 'Toe-crushing yorker', 'Hat-trick ball', 'Wicket first ball of a spell',
  'Wicket straight after drinks', 'Wicket just before a break', 'Spinner on before lunch',
  'Nightwatchman', 'Bowler celebrates too early', 'Bowler on knees appealing', 'Leg slip in place',
  'Short leg takes cover', 'Field moved 3× in an over', 'Ball change requested',
  'New ball taken', '155+ km/h on speed gun',
  // Umpiring & tech
  'DRS review overturned', 'DRS review wasted', "Umpire's call", 'Third umpire run-out check',
  'Helmet check after a blow', 'Snicko shown on big screen', 'Umpire hit by the ball',
  // Crowd & ground
  'Mexican wave', 'Beach ball confiscated', 'Beer snake', 'Bay 13 chant',
  'Fielder signs autographs', 'Fancy dress on big screen', 'Santa hat on big screen',
  'Seagull stops play', 'Drink spilled on a six',
  'Crowd sings a fielder\'s name', 'Dance cam during drinks', 'Sight-screen delay',
  'Kid on shoulders on screen', 'Covers come on',
  'Famous face on big screen', 'Hat blows onto the ground', 'Crowd over 80,000',
  'Security breaks up the beer snake', 'Christmas jumper on big screen', 'Fan dressed in full whites',
  'Fielder plays along with Bay 13', 'Pie or hot dog cam'
];

// Squares that were renamed or dropped, so cards saved by an older version can be fixed.
export const RENAMED = {
  'Maiden over': 'Bowler bowls 5 maidens',
  '145 km/h on speed gun': '155+ km/h on speed gun',
  'Commentator on screen': 'Famous face on big screen',
  'Streaker / pitch invader': 'Beer snake'
};
export const REMOVED = ['Free hit', 'No-ball wicket chalked off', 'Barmy Army trumpet', 'Crowd boos a slow over'];

export const FREE = "FREE ⭐ You're at the 'G";

export const SESSIONS = [
  { id: 'morning', label: 'Morning', short: 'AM', emoji: '🌅' },
  { id: 'afternoon', label: 'Afternoon', short: 'PM', emoji: '☀️' },
  { id: 'evening', label: 'Evening', short: 'EVE', emoji: '🌇' }
];

export const DAYS = [1, 2, 3, 4, 5];

export const OUTCOMES = [
  { id: 'dot', label: 'Dot', emoji: '⚫', short: '•' },
  { id: 'run', label: 'Run', emoji: '🏃', short: 'R' },
  { id: 'boundary', label: 'Boundary', emoji: '💥', short: '4/6' },
  { id: 'wicket', label: 'Wicket', emoji: '🎯', short: 'W' }
];

export const LOG_TAGS = ['🔥', '🏏', '🎯', '💥', '😱', '🙌', '😂', '🍺', '🌧️', '🦆', '🐦', '📺'];

export const LOG_QUICK = ['WICKET!', 'SIX!', 'Drinks', 'Review!', 'Dropped!', 'Milestone', 'Wave started'];

export const WILDCARD_IDEAS = [
  'A six is hit', 'DRS overturned', '50 partnership', 'Spinner takes a wicket',
  'Someone makes 50', 'Mexican wave', 'Dropped catch', 'Run out'
];

// Soft hyphens so long words break cleanly inside small squares.
const SOFT = {
  Nightwatchman: 'Night\u00ADwatch\u00ADman', Commentator: 'Commen\u00ADtator', partnership: 'partner\u00ADship',
  autographs: 'auto\u00ADgraphs', celebrates: 'cele\u00ADbrates', confiscated: 'confis\u00ADcated',
  overturned: 'over\u00ADturned', Overthrows: 'Over\u00ADthrows', shoulders: 'shoul\u00ADders',
  requested: 're\u00ADquested', boundary: 'bound\u00ADary', 'Toe-crushing': 'Toe-crush\u00ADing',
  Stumping: 'Stump\u00ADing', invader: 'in\u00ADvader', evasive: 'eva\u00ADsive', spinner: 'spin\u00ADner'
};
export const soft = (text) => text.replace(/[A-Za-z-]+/g, (w) => SOFT[w] || w);
