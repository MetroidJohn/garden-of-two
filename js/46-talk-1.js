/* Garden of Two — what people say, part 1: ideas, asking for help, being stuck, thanks, news, dreams, and what wears on them.
   Each topic has six lists, one for each way of speaking, from the first grunts to today. See design/TALK.md.
   The first line of a conversation belongs to the one who started it, then they take turns. */

/* ------------------------------------------------------------ somebody has just thought of something */
G.TALK.idea = [
  [ /* 0, the first days */
    ['Oh! Oh!', 'Bee? Where?', 'No bee. {thing}.', 'Hm. Good. No bee.'],
    ['Look. Look here.', 'Dirt.', 'No. Me draw {thing}.', 'Ah. Nice dirt.'],
    ['{thing}.', '{thing}?', '{thing}.', 'Not know word.', 'New word.'],
    ['Eyes shut. See {thing}.', 'Me shut. See dark.', 'Shut more.'],
    ['Hm.', 'Hm?', 'Hm! Make {thing}!', 'Ohh. Hm.'],
    ['Sit. Me show {thing}.', 'Where?', 'Not here yet.', 'Me sit long?'],
    ['Head loud.', 'Hurt?', 'No. Good loud. Say {thing}.', 'Me hear nothing. Tell.'],
    ['Me want {thing}.', 'Where is?', 'Nowhere. Me make.', 'From nowhere?', 'From hands.']
  ],
  [ /* 1, the Stone Age */
    ['No sleep. Me think of {thing}.', 'Me hear you think. Very loud.', 'Good loud?', 'Ask in morning.'],
    ['You laugh, me stop talking.', 'Me not laugh.', '{thing}.', 'Ha.', 'Me stop talking.'],
    ['What if {thing}?', 'What if nap?', 'First {thing}. Then nap.', 'Other way better.'],
    ['Me see {thing}. In head only.', 'Take out. Show me.', 'Need two moons.', 'Must be big head.'],
    ['Old way bad. Me try {thing}.', 'Old way fine.', 'Look at hands. Fine?', 'Ow. Show me new way.'],
    ['Duck give me idea.', 'Duck talk?', 'Duck sit. Me look. Me think {thing}.', 'Good duck.'],
    ['Hold this. Now hold this.', 'Why me hold?', 'Me busy. Me think of {thing}.', 'Think with own hands.'],
    ['Me think of {thing}.', 'Last time you think, me get wet.', 'This time dry.', 'You say that last time.']
  ],
  [ /* 2, first farmers and potters */
    ['I have thought of {athing}.', 'Is it heavy?', 'It is only a thought so far.', 'Good. Then I can help you carry it.'],
    ['My hands woke me. They want to make {athing}.', 'My hands want to sleep.', 'Lend them to me in the morning.'],
    ['Do not laugh. I want to make {athing}.', 'I am not laughing.', 'Your mouth is.', 'My mouth likes the idea.'],
    ['I drew {athing} in the mud. Come and look.', 'A goat has walked over it.', 'Then I will tell you with my hands.'],
    ['Put that down. I know what we need.', 'Somebody to help me hold this?', 'Better. We need {athing}.', 'Can I pick it up again now?'],
    ['While you talked, I thought of {athing}.', 'So you did not hear me.', 'I heard the start.', 'The start was the dull part.'],
    ['I want to try to make {athing}.', 'Who else can do that?', 'Nobody. I would be the first.', 'Then nobody can say you did it wrong.'],
    ['How would you make {athing}?', 'I do not know what that is.', 'Nobody does. I made it up this morning.', 'Before you ate? That explains it.']
  ],
  [ /* 3, bronze and iron */
    ['An idea sat down beside me: {athing}.', 'Feed it, or it will go to a neighbor.', 'I have been feeding it all night.', 'That explains your face.'],
    ['My mother said a good idea itches.', 'Nettles itch too.', 'Nettles never told me how to make {athing}.'],
    ['Picture {athing}. Here, by the wall.', 'I picture you asking me to lift something.', 'You have the gift of sight, my friend.'],
    ['I will say it once: {athing}.', 'Say it again. The hammering ate it.', 'You heard me.', 'I did. I wanted to hear it again.'],
    ['What if I told you I could make {athing}?', 'I would ask what you had been drinking.', 'Water.', 'Then I would ask where to stand.'],
    ['The fire showed me {athing} last night.', 'It only ever shows me my supper.', 'Look longer.', 'If I look longer, supper burns.'],
    ['For three winters I walked right past it.', 'Past what?', 'How to make {athing}. So simple.', 'We find most doors with our foreheads.'],
    ['I have a plan for {athing}.', 'My hens roost on your last plan.', 'Do they like it?', 'They have never laid better.']
  ],
  [ /* 4, gears, steam and electricity */
    ['It came to me on the stairs: {athing}.', 'You came down them rather fast.', 'I fell the last four. It was worth it.'],
    ['I sat up all night drawing {athing}.', 'You are holding it upside down.', 'Good heavens. So that was the trouble.', 'I am glad I called.'],
    ['Permit me one word: {thing}.', 'I permit it. What does it do?', 'I had only prepared the one word.'],
    ['They will all laugh at me, I suppose.', 'Whatever for?', 'I mean to make {athing}.', 'Then I shall hold the lamp and not laugh.'],
    ['Imagine {athing}, my friend.', 'I am trying. Does it smoke?', 'Only if I get it wrong.', 'I shall open a window, then.'],
    ['I wrote it on my cuff, so as not to lose it.', 'It says eggs. Below that, {athing}.', 'The eggs were yesterday.'],
    ['I could make {athing} within the year.', 'You said that of the chimney.', 'The chimney draws.', 'It draws a crowd, certainly.'],
    ['What would you say to {athing}?', 'I should say good morning, and stand well back.', 'A very sound beginning.']
  ],
  [ /* 5, today */
    ['Okay, hear me out: {athing}.', 'I’m listening.', 'That’s it. That’s the whole pitch.', 'Honestly? I’m in.'],
    ['I had an idea in the shower: {athing}.', 'Did you write it down?', 'On the mirror. It’s gone.', 'You just told me. I’ve got it.'],
    ['What if we had {athing}?', 'Do we need that?', 'Nobody needed chairs either. Until chairs.', 'I hate that this is working on me.'],
    ['Don’t say no yet.', 'No.', 'I want to make {athing}.', 'Hm. A slower no.', 'So basically a yes.'],
    ['I’m going to make {athing}.', 'You were going to do the gutters.', 'The gutters are forever. This is now.'],
    ['I sketched something. Be nice.', 'Is it a goat?', 'It’s {athing}.', 'It’s a very good goat.'],
    ['I can’t stop thinking about {athing}.', 'I know. You drew it on my napkin.', 'Sorry about that.', 'I kept the napkin.'],
    ['Random thought: {athing}.', 'That’s not random. That’s terrifying.', 'Good terrifying?', 'Ask me when it works.']
  ]
];

/* ------------------------------------------------------------ a part is missing, and somebody will go and get it */
G.TALK.help = [
  [ /* 0 */
    ['Need {part}. You get?', 'Where?', 'There, {place}.', 'Me go.'],
    ['Need {part}. Two hands full.', 'Me have two hands.', 'Good hands. Go {place}.', 'Hands go. Me go too.'],
    ['You see {part}?', 'See. Eat?', 'No eat! For {thing}.', 'Ah. Me bring.'],
    ['Get {part}. Please.', 'What is please?', 'Please is: you nice.', 'Me nice. Me go.'],
    ['No {part}. No {thing}.', 'Sad.', 'You go {place}?', 'Go. Not sad now.'],
    ['Legs good?', 'Very good.', 'Good. Go {place}. Get {part}.', 'Hm. Trick. Me go.'],
    ['Me stay. You go {place}.', 'And do what?', 'Pick {part}. Come back.', 'Pick. Come back. Yes.']
  ],
  [ /* 1 */
    ['Me need {part} for {thing}.', 'How much?', 'Until arms say no.', 'Me go {place}. Arms strong.'],
    ['You busy?', 'Very. Me watch cloud.', 'Cloud wait. Me need {part}.', 'Cloud not wait. But me go {place}.'],
    ['Good {part} {place}.', 'Angry duck there too.', 'You afraid of duck?', 'Me go. We see who afraid.'],
    ['Me make {thing}. You get {part}?', 'What me get?', 'You see it first. Before all.', 'Me run.'],
    ['For {thing} me need {part}.', 'All you make need something.', 'This is last thing.', 'You lie. But me go {place}.'],
    ['Back bad today. You get {part}?', 'Back good when food come.', 'Food not heavy.', 'Ha. Sit. Me go {place}.'],
    ['Go {place}. Get {part}.', 'Say it nice.', 'Go {place}. Get {part}. Nice.', 'Good. Me go.']
  ],
  [ /* 2 */
    ['I need {part} for {athing}.', 'I was about to sit down.', 'There are good stones to sit on {place}.', 'You planned this. I will go.'],
    ['Is your basket empty?', 'It was full of lunch. Now it is empty.', 'Then bring me {part}. Look {place}.', 'I will go now, before I want a nap.'],
    ['I have all I need for {athing} but {part}.', 'I saw some {place}.', 'I would go, but the fire will go out.', 'Stay with your fire. I will go.'],
    ['We are out of {part}.', 'I brought some two days ago.', 'I know. I made a mistake. A big one.', 'Show me later. I will go {place} now.'],
    ['Can I ask you something?', 'No. Yes. What is it?', 'I need {part}. I would look {place}.', 'That is all? I am already walking.'],
    ['If you go {place}, bring back {part}.', 'I am not going {place}.', 'I am making {athing}.', 'Then I am going {place}.'],
    ['Who is faster, you or the children?', 'I am, of course.', 'Then bring me {part} before they do.', 'That was a trap. I am going.']
  ],
  [ /* 3 */
    ['Without {part} I have half of {athing}.', 'Which half?', 'The half that falls over.', 'I will go {place} before it does.'],
    ['Nobody knows the paths {place} like you.', 'What do you want carried?', 'Only {part}. As much as you like.', 'You put honey on the spoon. I will go.'],
    ['A favor is a small debt, my father said.', 'Mine said to run when you hear that.', 'I only need {part}. Look {place}.', 'I am running, then. That way.'],
    ['Lend me your legs.', 'Only if I may stay on top of them.', 'Take them {place} and bring me {part}.', 'All three of us are on our way.'],
    ['I promised everyone {athing} by full moon.', 'And what is missing?', 'Only {part}. And sleep.', 'You sleep. I will go {place}.'],
    ['Would you fetch a load of {part}?', 'Is it far?', 'Not far. Nearly not far. Look {place}.', 'I will go for supper and a straight answer.'],
    ['The fire is hot and I am out of {part}.', 'You say that as if it were my fire.', 'It will be your {thing} as much as mine.', 'Then I will fetch our {part}.']
  ],
  [ /* 4 */
    ['Might I trouble you for some {part}?', 'Do. I have been idle since noon.', 'You will find plenty {place}.', 'I shall take a sack and a sandwich.'],
    ['I am one armful of {part} short of glory.', 'Glory looks rather untidy.', 'That is {athing}, seen from behind.', 'I shall fetch your {part} directly.'],
    ['My dear friend, how are your boots?', 'Quite sound. Why do you ask?', 'I need {part}, and it is a long walk.', 'I knew it was not the boots. I am off.'],
    ['The work has stopped for want of {part}.', 'Then it shall start again by supper.', 'You would go {place} for me?', 'For you, and to get out of the smoke.'],
    ['I have written down precisely what I need.', 'It says {part}, and then it says hurry.', 'Both are important.', 'I shall go {place} and see to both.'],
    ['Could you spare an hour for {athing}?', 'I have an hour and a strong back.', 'I need {part}. There is plenty {place}.', 'Keep my tea warm. I am gone.'],
    ['It cannot be done without {part}, they say.', 'I expect they are right.', 'Quite. So would you mind going {place}?', 'Not at all. I was hoping for an adventure.']
  ],
  [ /* 5 */
    ['Are you doing anything?', 'Depends what you say next.', 'I need {part} for {athing}.', 'Then no, I’m free. Heading out.'],
    ['Quick favor.', 'It’s never quick.', 'Can you grab some {part} {place}?', 'See? Fine. I’m getting my shoes.'],
    ['We’re out of {part}.', 'Who used up the last?', 'Me. That’s why I’m asking nicely.', 'I’ll go. You’re doing the dishes.'],
    ['How do you feel about a walk?', 'Suspicious.', 'I need {part}. Try {place}.', 'I’ll go. But I want credit.'],
    ['I’m this close to finishing {athing}.', 'What’s missing?', 'Some {part}. And the will to get up.', 'Stay there. I’ll go {place}.'],
    ['You’re going out anyway, right?', 'I am literally in my socks.', 'But if you were, I need {part}.', 'Ugh. Okay. Boots on.'],
    ['Can you get some {part} {place}?', 'How much is enough?', 'When your arms hurt, that’s enough.', 'Inspiring. Back in an hour.']
  ]
];
