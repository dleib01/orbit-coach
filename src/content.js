export const PILLAR_META = {
  rhythm: {
    id: 'rhythm',
    title: 'Own Your Rhythm',
    shortTitle: 'Rhythm',
    tagline: 'Real space & independence—not fake mind games.',
    leakSummary: 'Being constantly on-call removes the healthy breathing room she needs to wonder about you and miss your presence.',
    recommendedCourseId: 'rhythm',
    recommendedSimId: 'sim-last-minute',
    recommendedLessonId: 'rhythm-1',
    svgKey: 'rhythm_orbit'
  },
  peak_end: {
    id: 'peak_end',
    title: 'The Peak-End Rule',
    shortTitle: 'Peak-End',
    tagline: 'Leave chats and hangouts while the energy is still warm.',
    leakSummary: 'Letting conversations drag past their fun peak into dry "haha yeah" replies leaves a flat last impression instead of anticipation.',
    recommendedCourseId: 'peak_end',
    recommendedSimId: 'sim-fizzle',
    recommendedLessonId: 'peak_end-2',
    svgKey: 'peak_curve'
  },
  moments: {
    id: 'moments',
    title: 'Memorable Moments',
    shortTitle: 'Moments',
    tagline: 'Shift from predictable background friend to distinct, energizing presence.',
    leakSummary: 'Routine, low-energy hangouts and overly safe politeness make time together blur into the background instead of feeling exciting.',
    recommendedCourseId: 'moments',
    recommendedSimId: 'sim-upgrade',
    recommendedLessonId: 'moments-1',
    svgKey: 'moments_spark'
  },
  reciprocity: {
    id: 'reciprocity',
    title: 'Reciprocity & Signals',
    shortTitle: 'Reciprocity',
    tagline: 'Create room for mutual investment and read interest honestly.',
    leakSummary: 'Doing nearly all the initiating never gives her space to step forward—and makes it harder to tell genuine pull from polite habit.',
    recommendedCourseId: 'reciprocity',
    recommendedSimId: 'sim-reciprocity',
    recommendedLessonId: 'reciprocity-1',
    svgKey: 'reciprocity_scale'
  }
};

export const DIAGNOSTIC_QUESTIONS = [
  {
    id: 'rhythm_1',
    pillar: 'rhythm',
    prompt: 'She texts out of the blue asking if you are free right now, right as you are about to work out or see other friends.',
    options: [
      { label: 'Drop my plans immediately so I do not miss the chance.', score: 1 },
      { label: 'Cut my plans short and rush over half-distracted.', score: 2 },
      { label: 'Pretend I am busy even when I am not, just to seem scarce.', score: 2 },
      { label: 'Keep my plans warmly and suggest a concrete time tomorrow or this weekend.', score: 4 }
    ]
  },
  {
    id: 'rhythm_2',
    pillar: 'rhythm',
    prompt: 'How does your week usually look when you are not texting or hanging out with her?',
    options: [
      { label: 'Mostly open—I keep my schedule clear in case she wants to hang.', score: 1 },
      { label: 'I have things going on, but I check my phone constantly waiting for her.', score: 2 },
      { label: 'Fairly full, though I occasionally bend my routine around her.', score: 3 },
      { label: 'Genuinely full with hobbies, friends, and goals I am excited about.', score: 4 }
    ]
  },
  {
    id: 'peak_end_1',
    pillar: 'peak_end',
    prompt: 'You two are having a great text exchange and she sends a laughing reaction or a short "haha so true." What do you usually do?',
    options: [
      { label: 'Scramble to start a new topic immediately so the chat does not die.', score: 1 },
      { label: 'Send two or three more messages hoping to keep the spark alive.', score: 1 },
      { label: 'Reply with "yeah haha" and let it slowly fade out awkwardly.', score: 2 },
      { label: 'Let it end on the laugh—or wrap warmly with "Catch you later, heading out."', score: 4 }
    ]
  },
  {
    id: 'peak_end_2',
    pillar: 'peak_end',
    prompt: 'When you hang out in person, how do your goodbyes usually feel?',
    options: [
      { label: 'I linger until we run out of things to say and both get tired.', score: 1 },
      { label: 'We usually only stop because she says she has to go.', score: 2 },
      { label: 'Pretty normal, though rarely memorable.', score: 3 },
      { label: 'Warm and upbeat—we wrap while we are still having fun.', score: 4 }
    ]
  },
  {
    id: 'moments_1',
    pillar: 'moments',
    prompt: 'What do your one-on-one hangouts with her typically look like?',
    options: [
      { label: 'Mostly passive stuff—scrolling, errands, or venting about life.', score: 1 },
      { label: 'Usually only in group settings; rarely intentional 1-on-1 plans.', score: 2 },
      { label: 'Same familiar coffee or food spot almost every time.', score: 3 },
      { label: 'A mix of comfort and distinct, fun things we actually remember afterward.', score: 4 }
    ]
  },
  {
    id: 'moments_2',
    pillar: 'moments',
    prompt: 'How would she probably describe your vibe when you two talk?',
    options: [
      { label: 'Super agreeable, careful not to tease or rock the boat.', score: 1 },
      { label: 'Reliable sounding board, mostly serious or logistical.', score: 2 },
      { label: 'Warm and funny occasionally, but still pretty safe.', score: 3 },
      { label: 'Playful, grounded, genuinely curious, and fun to be around.', score: 4 }
    ]
  },
  {
    id: 'reciprocity_1',
    pillar: 'reciprocity',
    prompt: 'Over the last two weeks, who initiated most texts and hangout plans?',
    options: [
      { label: 'Almost always me (80–100% of the time).', score: 1 },
      { label: 'Mostly me, with lots of "no worries if you are busy!" caveats.', score: 2 },
      { label: 'Maybe 65/35—I still nudge more than she does.', score: 3 },
      { label: 'Pretty balanced—she reaches out and suggests plans too.', score: 4 }
    ]
  },
  {
    id: 'reciprocity_2',
    pillar: 'reciprocity',
    prompt: 'If she goes quiet for a couple of days, what is your default instinct?',
    options: [
      { label: 'Double-text to check if she is mad or forgot about me.', score: 1 },
      { label: 'Act cold on purpose when she finally texts back.', score: 2 },
      { label: 'Stress over it privately, then reply way too fast when she pings.', score: 2 },
      { label: 'Go enjoy my own week, stay warm when she checks in, and notice the pattern honestly.', score: 4 }
    ]
  }
];

export const COURSES = [
  {
    id: 'rhythm',
    title: 'Own Your Rhythm',
    subtitle: 'Real space & independence—never fake mind games.',
    svgKey: 'rhythm_orbit',
    lessons: [
      {
        id: 'rhythm-1',
        courseId: 'rhythm',
        number: '1.1',
        title: 'The Always-Available Trap',
        durationMin: 4,
        svgKey: 'rhythm_orbit',
        storyCard: {
          headline: 'Why being on-call quietly flattens attraction',
          body: 'You genuinely care about her, so whenever her name lights up your phone you drop what you are doing and reply in ten seconds. It feels kind and attentive—yet somehow she treats your time like background Wi-Fi: appreciated only if it ever goes out, rarely wondered about.'
        },
        psychologyCard: {
          concept: 'Contrast & Psychological Space',
          body: 'Missing someone requires a gap where they notice your absence. When you orbit her schedule 24/7, there is no contrast between when you are around and when you are off living your life. The cure is not faking busyness—it is actually honoring your own time.'
        },
        drill1: {
          prompt: 'She texts at 5:30 PM: "Omg wanna grab food right now?" You already planned a 6:00 PM run and dinner with a buddy. Best move?',
          options: [
            {
              text: 'Cancel on your buddy so you can see her tonight.',
              correct: false,
              feedback: 'Dropping your own life signals that your calendar revolves around hers—warm in the short term, flattening over time.'
            },
            {
              text: 'Ignore the text until 11 PM so you look mysteriously busy.',
              correct: false,
              feedback: 'That is a fake mind game. Delaying just to punish or manipulate creates awkwardness, not genuine pull.'
            },
            {
              text: '"Ah I\'m locked in with Sam tonight, otherwise I\'d be down—how\'s Thursday after work for that ramen place?"',
              correct: true,
              feedback: 'Warm, grounded, and clear. You kept your plans without guilt and offered a concrete alternative.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Keeping your phone in another room while you focus on a hobby for two hours, then replying warmly after.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'Not over-chasing—you are investing in your own focus first.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Spot on. Real focus creates natural breathing room without playing games.' },
            { label: 'Mind Game', correct: false, feedback: 'Only a game if you are staring at the clock trying to make her anxious.' }
          ]
        },
        takeaway: 'People miss someone who has a rich orbit of their own—not someone who pretends to be busy, and not someone sitting on standby.',
        quest: {
          id: 'quest-rhythm-1',
          pillar: 'rhythm',
          title: 'Protect One Personal Block',
          prompt: 'Put your phone on Do Not Disturb during one workout, hobby, or friend hangout today, and reply warmly once you finish.'
        }
      },
      {
        id: 'rhythm-2',
        courseId: 'rhythm',
        number: '1.2',
        title: 'Fill Your Own Calendar First',
        durationMin: 4,
        svgKey: 'rhythm_calendar',
        storyCard: {
          headline: 'Bring stories back instead of waiting for hers',
          body: 'Notice what happens when your whole week revolves around waiting for her to be free: when you finally talk, you have less spark, less novelty, and way more pressure riding on that one hangout.'
        },
        psychologyCard: {
          concept: 'Self-Expansion & Magnetic Energy',
          body: 'Humans are drawn to people who have momentum of their own. Doing things that genuinely energize you—a sport, cooking a new recipe, seeing other friends, building a side project—lowers your anxiety and gives you naturally interesting energy when you reconnect.'
        },
        drill1: {
          prompt: 'It is Tuesday and your weekend is totally empty. What builds the healthiest momentum?',
          options: [
            {
              text: 'Leave Friday through Sunday open just in case she asks to hang out.',
              correct: false,
              feedback: 'Holding your whole weekend hostage creates quiet resentment if she makes other plans.'
            },
            {
              text: 'Book two fun things for yourself first, then see if she wants to join or grab a specific slot.',
              correct: true,
              feedback: 'Yes. A full week makes you happier either way and makes time with you feel intentional.'
            },
            {
              text: 'Post vague stories pretending you are at a huge party to make her jealous.',
              correct: false,
              feedback: 'Manufactured jealousy erodes trust and feels transparent fast.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Texting "I am free literally whenever this week, just let me know!" every Monday.',
          options: [
            { label: 'Over-Chasing', correct: true, feedback: 'Yes—leaving zero structure puts all the planning weight on her and signals zero personal rhythm.' },
            { label: 'Healthy Pull', correct: false, feedback: 'Healthy pull proposes a concrete option that fits around your real week.' },
            { label: 'Mind Game', correct: false, feedback: 'Not manipulative, just overly accommodating.' }
          ]
        },
        takeaway: 'Build a week you actually enjoy on its own—then invite her into a piece of it.',
        quest: {
          id: 'quest-rhythm-2',
          pillar: 'rhythm',
          title: 'Schedule One Non-Negotiable Plan',
          prompt: 'Put one fun plan on your calendar for the next 5 days that has nothing to do with her (other friends, a class, or a solo outing).'
        }
      },
      {
        id: 'rhythm-3',
        courseId: 'rhythm',
        number: '1.3',
        title: 'Letting Silence Breathe',
        durationMin: 5,
        svgKey: 'rhythm_pause',
        storyCard: {
          headline: 'Quiet hours are not an emergency',
          body: 'You sent a fun message at 2 PM. By 6 PM, no reply. Your brain starts writing stories: "Did I say something weird? Should I send a funny meme to smooth it over?" That panic-text is usually what breaks the natural rhythm.'
        },
        psychologyCard: {
          concept: 'Anxious Pursuing vs. Secure Calm',
          body: 'When silence makes you chase harder, the other person subtly feels pressure instead of curiosity. Staying relaxed during normal gaps communicates emotional steadiness—one of the most attractive traits in any close relationship.'
        },
        drill1: {
          prompt: 'You sent a light text 5 hours ago and she has not replied yet. What is the strongest move?',
          options: [
            {
              text: 'Send "Haha sorry random text, hope your day is going okay!"',
              correct: false,
              feedback: 'Apologizing for a totally normal text adds nervous energy and invites pity rather than pull.'
            },
            {
              text: 'Do nothing—go enjoy your evening and let her reply on her own time.',
              correct: true,
              feedback: 'Calm, confident, and respectful. Silence does not need rescuing.'
            },
            {
              text: 'Leave her on read for 24 hours once she finally replies to "even the score."',
              correct: false,
              feedback: 'Score-keeping turns warmth into a cold war. Match energy naturally without punishing.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Waiting an artificial 4 hours while staring at her message just to look unbothered.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'It is the opposite overcorrection—still centered on anxiety.' },
            { label: 'Healthy Pull', correct: false, feedback: 'Healthy pull comes from genuine focus, not running a timer.' },
            { label: 'Mind Game', correct: true, feedback: 'Exactly. Timing replies artificially keeps you anxious inside while acting stiff outside.' }
          ]
        },
        takeaway: 'Never rescue normal silence with an apology text—and never punish it with a timer.',
        quest: {
          id: 'quest-rhythm-3',
          pillar: 'rhythm',
          title: 'Zero Rescue Texts Today',
          prompt: 'After you send a message today, put the phone down and resist sending any follow-up "just checking" or filler text.'
        }
      }
    ]
  },
  {
    id: 'peak_end',
    title: 'The Peak-End Rule',
    subtitle: 'Leave chats and hangouts while the spark is still alive.',
    svgKey: 'peak_curve',
    lessons: [
      {
        id: 'peak_end-1',
        courseId: 'peak_end',
        number: '2.1',
        title: 'Why Good Hangouts Fizzle',
        durationMin: 4,
        svgKey: 'peak_curve',
        storyCard: {
          headline: 'The last 15 minutes rewrite the whole memory',
          body: 'You two had an awesome two-hour dinner full of laughs. Then you sat on the couch for another awkward hour scrolling phones until both of you felt drained. Which feeling lingers in her mind the next morning?'
        },
        psychologyCard: {
          concept: 'Daniel Kahneman\'s Peak-End Rule',
          body: 'Memory does not average an experience minute by minute—it remembers the emotional peak and how it ended. Ending while energy is still high leaves an open loop of warmth and makes her genuinely look forward to seeing you again.'
        },
        drill1: {
          prompt: 'You have been hanging out for 90 minutes and just shared a huge laugh. Energy is great. When should you think about wrapping up?',
          options: [
            {
              text: 'Stay another two hours until there is literally nothing left to talk about.',
              correct: false,
              feedback: 'Dragging past the peak replaces excitement with mild fatigue.'
            },
            {
              text: 'Ride the good energy for another 10–15 minutes, then wrap warmly before it dips.',
              correct: true,
              feedback: 'Classic Peak-End mastery. She remembers laughing with you, not running out of steam.'
            },
            {
              text: 'Stand up abruptly mid-sentence without explaining to seem mysterious.',
              correct: false,
              feedback: 'Abruptness just feels strange. Warmth + clean timing is the combo.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Wrapping up a great coffee walk at 75 minutes while you are both still smiling, saying "This was way too fun—I\'ve gotta run to meet my brother, let\'s do that bakery spot next week."',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'Not at all—you led a clean, warm close.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Yes! Warmth, real life, and a light forward hook.' },
            { label: 'Mind Game', correct: false, feedback: 'You actually had plans and left her feeling good.' }
          ]
        },
        takeaway: 'End on warmth, not exhaustion. Leaving 15 minutes early beats staying 45 minutes too long.',
        quest: {
          id: 'quest-peak-1',
          pillar: 'peak_end',
          title: 'Notice the Peak',
          prompt: 'In your next hangout or phone call, actively notice the high-energy peak and wrap up warmly before the energy fades.'
        }
      },
      {
        id: 'peak_end-2',
        courseId: 'peak_end',
        number: '2.2',
        title: 'Exiting a Text Thread on a High Note',
        durationMin: 4,
        svgKey: 'peak_text',
        storyCard: {
          headline: 'Stop rescuing dead threads with "haha yeah"',
          body: 'Most friendships get trapped in endless low-grade texting that slowly turns into a chore. When a thread has already peaked with a funny exchange, stretching it another 10 messages kills the anticipation for next time.'
        },
        psychologyCard: {
          concept: 'The Zeigarnik Effect (Open Warm Loops)',
          body: 'Unfinished, positive interactions stay gently active in memory far longer than conversations run completely dry. Stepping out warmly right after a fun beat makes texting you feel like a treat instead of an obligation.'
        },
        drill1: {
          prompt: 'You have been bantering for 15 minutes and she replies: "Hahaha okay fair, you definitely win that round." Best move?',
          options: [
            {
              text: '"Haha thanks! So anyway what are you eating for dinner tonight?"',
              correct: false,
              feedback: 'Forcing a random small-talk pivot right after a funny high note deflates the spark.'
            },
            {
              text: '"I\'ll accept my trophy later. Gotta dive into dinner—talk soon!" (or simply tapback a laugh and pause)',
              correct: true,
              feedback: 'Clean, playful, and leaves her smiling. Zero drag.'
            },
            {
              text: 'Send a 5-sentence paragraph explaining why you actually think she had a good point too.',
              correct: false,
              feedback: 'Over-explaining turns playful banter into an essay.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Sending three random follow-up topics in a row after she replied "haha nice".',
          options: [
            { label: 'Over-Chasing', correct: true, feedback: 'Yes—trying to force momentum after a thread naturally ended creates subtle pressure.' },
            { label: 'Healthy Pull', correct: false, feedback: 'Healthy pull lets a natural pause happen.' },
            { label: 'Mind Game', correct: false, feedback: 'Not a game, just anxious over-pursuing.' }
          ]
        },
        takeaway: 'Texting is a bridge to great real-life moments—not a marathon you have to keep alive all night.',
        quest: {
          id: 'quest-peak-2',
          pillar: 'peak_end',
          title: 'Make One High-Note Exit',
          prompt: 'End your next good text exchange right after a funny or warm beat instead of letting it trail off.'
        }
      },
      {
        id: 'peak_end-3',
        courseId: 'peak_end',
        number: '2.3',
        title: 'The Clean Goodbye in Person',
        durationMin: 4,
        svgKey: 'peak_door',
        storyCard: {
          headline: 'Warm eyes, short exit, subtle hook',
          body: 'How you say goodbye sets the emotional echo until you see each other again. A rushed "alright see ya" feels flat; hovering for 20 minutes feels needy. A grounded, genuinely warm goodbye lands differently.'
        },
        psychologyCard: {
          concept: 'Warmth + Clear Closure',
          body: 'Brief eye contact, a sincere specific callback ("Still laughing about your story—really glad we did this"), and stepping away cleanly blends warmth with confidence. It lingers in her mind after you leave.'
        },
        drill1: {
          prompt: 'You are walking her to her car after a fun mini-golf outing. Which goodbye lands strongest?',
          options: [
            {
              text: '"Okay cool, text me whenever you\'re bored again, I\'m usually around."',
              correct: false,
              feedback: 'Too flat and signals "call me when you have nothing better to do."'
            },
            {
              text: 'Hold warm eye contact, smile, give a real hug: "That was honestly a blast—next time you owe me a rematch. Get home safe."',
              correct: true,
              feedback: 'Warm, specific, confident, and plants a playful mental hook for next time.'
            },
            {
              text: 'Stand by her car door for 25 more minutes nervously making small talk.',
              correct: false,
              feedback: 'Lingering erodes the crisp energy you just built.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Acting weirdly distant during goodbye so she wonders if she upset you.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'No, this pulls back in an unhealthy way.' },
            { label: 'Healthy Pull', correct: false, feedback: 'Healthy pull always leaves warmth, never confusion.' },
            { label: 'Mind Game', correct: true, feedback: 'Correct. Making someone anxious on purpose damages safety and trust.' }
          ]
        },
        takeaway: 'A great goodbye is warm, specific, and cleanly timed—never cold and never dragged out.',
        quest: {
          id: 'quest-peak-3',
          pillar: 'peak_end',
          title: 'Upgrade Your Next Goodbye',
          prompt: 'Next time you leave her, give one specific warm callback about the hangout and leave cleanly on that smile.'
        }
      }
    ]
  },
  {
    id: 'moments',
    title: 'Memorable Moments',
    subtitle: 'Move beyond routine "background friend" hangouts.',
    svgKey: 'moments_spark',
    lessons: [
      {
        id: 'moments-1',
        courseId: 'moments',
        number: '3.1',
        title: 'Breaking the Background-Friend Pattern',
        durationMin: 4,
        svgKey: 'moments_spark',
        storyCard: {
          headline: 'Comfort alone creates fondness—novelty creates spark',
          body: 'If every hangout is the exact same routine—sitting on a couch scrolling or grabbing the usual takeout—you become deeply familiar, like a favorite hoodie. Comfortable, yes, but easy to take for granted.'
        },
        psychologyCard: {
          concept: 'Aron\'s Self-Expansion Theory',
          body: 'Psychologist Arthur Aron found that sharing slightly novel, active, or playful experiences together boosts dopamine and makes people associate that fresh excitement with *you*. You do not need expensive dates—just distinct, shared moments.'
        },
        drill1: {
          prompt: 'You want to see her this weekend. Which invite breaks the background-friend autopilot?',
          options: [
            {
              text: '"Hey wanna just chill or do whatever sometime this weekend?"',
              correct: false,
              feedback: 'Vague and routine—feels indistinguishable from every other hangout.'
            },
            {
              text: '"There\'s a night market with ridiculously good dumplings Saturday—wanna go test them with me around 6:30?"',
              correct: true,
              feedback: 'Specific, visual, playful, and easy to say yes to. Instantly feels like an event.'
            },
            {
              text: '"Are you free Saturday? No worries at all if not, we can literally do whatever you want."',
              correct: false,
              feedback: 'Heavy hedging and zero direction puts all the creative work on her.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Suggesting a quick 45-minute sunset walk to a new neighborhood bakery you have wanted to try.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'Low-pressure and bounded—nothing pushy about it.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Yes! Novel, specific, easy to picture, and naturally time-boxed.' },
            { label: 'Mind Game', correct: false, feedback: 'Completely genuine and thoughtful.' }
          ]
        },
        takeaway: 'Trade vague "wanna hang?" invites for small, vivid, shared experiences.',
        quest: {
          id: 'quest-moments-1',
          pillar: 'moments',
          title: 'Pick One Vivid Idea',
          prompt: 'Think of one specific, fun 60-minute spot or activity you actually want to try this week (taco truck, trivia, sunset overlook, arcade) instead of default hanging out.'
        }
      },
      {
        id: 'moments-2',
        courseId: 'moments',
        number: '3.2',
        title: 'Playful Warmth & Light Teasing',
        durationMin: 5,
        svgKey: 'moments_banter',
        storyCard: {
          headline: 'Being endlessly agreeable feels safe—not electric',
          body: 'When you really like a friend, it is tempting to agree with everything she says and filter out all playfulness so you never risk offending her. Ironically, smoothing out all your edges removes the exact spark that makes her laugh and think of you.'
        },
        psychologyCard: {
          concept: 'Playful Tension vs. Politeness',
          body: 'Light, affectionate teasing (never cruel, never about insecurities) paired with genuine compliments creates warm romantic tension. It signals confidence: you enjoy her, and you are comfortable having your own opinions.'
        },
        drill1: {
          prompt: 'She confesses she watched four episodes of a cheesy reality show instead of folding laundry. Best playful reply?',
          options: [
            {
              text: '"Haha that\'s totally okay, everyone needs rest!"',
              correct: false,
              feedback: 'Kind, but sounds like a supportive coworker—zero spark.'
            },
            {
              text: '"Four episodes?? That\'s honestly impressive commitment. I\'m judging you a little, mostly because you didn\'t tell me which show."',
              correct: true,
              feedback: 'Playful, warm, curious, and invites banter right back.'
            },
            {
              text: '"Wow you\'re actually so lazy lol."',
              correct: false,
              feedback: 'Too sharp without warmth—crosses from teasing into putting her down.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Giving a backhanded compliment to "keep her on her toes."',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'No, this is adversarial rather than over-eager.' },
            { label: 'Healthy Pull', correct: false, feedback: 'Real teasing makes her laugh and feel seen, never small.' },
            { label: 'Mind Game', correct: true, feedback: 'Right—negging is manipulation and kills genuine warmth.' }
          ]
        },
        takeaway: 'Tease playfully about harmless quirks, hold your own opinion with a smile, and mix in real warmth.',
        quest: {
          id: 'quest-moments-2',
          pillar: 'moments',
          title: 'Add One Playful Beat',
          prompt: 'In your next conversation, skip one overly polite "totally agree!" reply and offer a playful, warm tease or honest opinion instead.'
        }
      },
      {
        id: 'moments-3',
        courseId: 'moments',
        number: '3.3',
        title: 'Inside Jokes & Callback Anchors',
        durationMin: 4,
        svgKey: 'moments_compass',
        storyCard: {
          headline: 'Give her brain effortless reminders of you',
          body: 'Why do people randomly miss someone on a Tuesday afternoon? Because something in their day triggered a shared memory or inside joke that only the two of you get.'
        },
        psychologyCard: {
          concept: 'Shared Reality & Associative Cues',
          body: 'Relationship researchers call inside jokes "idioms of closeness"—micro-signals of a private world shared just by two people. Noticing a funny moment and giving it a playful nickname turns a random day into a memory anchor.'
        },
        drill1: {
          prompt: 'Three days after you both laughed at a painfully overconfident barista, you walk past a goofy coffee sign. Best low-pressure ping?',
          options: [
            {
              text: 'Snap a quick photo: "Found our guy\'s rival." (no pressure to reply right away)',
              correct: true,
              feedback: 'Effortless, specific to the two of you, fun to receive, and zero pressure.'
            },
            {
              text: '"Hey!! Just thinking about you, how is your week going so far??"',
              correct: false,
              feedback: 'Generic check-in that feels like small talk homework.'
            },
            {
              text: 'Send five memes in a row until she laughs at one.',
              correct: false,
              feedback: 'Flooding dilutes the charm of one sharp, personal callback.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Dropping one thoughtful callback to an inside joke when you genuinely see something that reminds you of her, then going about your day.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'One sharp, zero-pressure callback is light and confident.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Yes—builds a shared world while keeping your own rhythm.' },
            { label: 'Mind Game', correct: false, feedback: 'Completely authentic.' }
          ]
        },
        takeaway: 'One personal callback beats ten generic "how\'s your week?" texts.',
        quest: {
          id: 'quest-moments-3',
          pillar: 'moments',
          title: 'Spot a Callback Moment',
          prompt: 'During your next hangout, notice one funny shared detail you can playfully call back to later.'
        }
      }
    ]
  },
  {
    id: 'reciprocity',
    title: 'Reciprocity & Signals',
    subtitle: 'Let her step forward too—and read the truth clearly.',
    svgKey: 'reciprocity_scale',
    lessons: [
      {
        id: 'reciprocity-1',
        courseId: 'reciprocity',
        number: '4.1',
        title: 'The 50/50 Invitation Shift',
        durationMin: 4,
        svgKey: 'reciprocity_scale',
        storyCard: {
          headline: 'If you always walk 100% of the bridge, she never gets to take a step',
          body: 'Every time you text first, suggest every plan, and fill every silence, you accidentally block her from ever feeling the nudge to reach out to you. Stepping back to 50/50 is not cold—it is how mutual pull gets room to grow.'
        },
        psychologyCard: {
          concept: 'Effort Justification & Mutual Investment',
          body: 'People value connections they actively invest in. When you step back from doing 100% of the initiating, two valuable things happen: if she likes having you around, she notices the quiet and reaches out; if she never does, you get honest clarity instead of burning months guessing.'
        },
        drill1: {
          prompt: 'You initiated the last three hangouts and the last four text threads. What is your healthiest next step?',
          options: [
            {
              text: 'Initiate a fifth time with "Hey stranger, haven\'t heard from you!"',
              correct: false,
              feedback: 'Adds subtle guilt and keeps the 90/10 imbalance locked in place.'
            },
            {
              text: 'Enjoy your week and leave open space for her to initiate the next ping or plan.',
              correct: true,
              feedback: 'Healthy, respectful, and gives her real room to notice she misses your energy.'
            },
            {
              text: 'Block or mute her so she panics and chases you.',
              correct: false,
              feedback: 'Manipulative and destructive to a real friendship.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Letting 3–4 days pass naturally after you initiated the last two plans, staying totally warm when she texts.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'This is the exact antidote to over-chasing.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Spot on—creates room for reciprocity without any coldness.' },
            { label: 'Mind Game', correct: false, feedback: 'No cold shoulder, no punishment—just balanced space.' }
          ]
        },
        takeaway: 'Leave space on the bridge. Mutual pull only shows up when both people get to walk toward each other.',
        quest: {
          id: 'quest-reciprocity-1',
          pillar: 'reciprocity',
          title: 'Pass the Ball Once',
          prompt: 'If you initiated the last two interactions, leave open room for her to send the next first text while you focus on your own week.'
        }
      },
      {
        id: 'reciprocity-2',
        courseId: 'reciprocity',
        number: '4.2',
        title: 'Real Pull vs. Polite Habit',
        durationMin: 5,
        svgKey: 'reciprocity_signal',
        storyCard: {
          headline: 'Kindness is not always romantic interest—and that clarity protects you',
          body: 'Friends are often warm, responsive, and happy to chat when you reach out. Reading the difference between polite habit and growing pull keeps you grounded instead of spiraling over every emoji.'
        },
        psychologyCard: {
          concept: 'Active vs. Passive Signals',
          body: 'Passive signals (replying nicely when you text, saying yes when convenient) show she enjoys your friendship. Active pull signals look different: she initiates unprompted, remembers small details about you, proposes alternative times when busy, asks curious questions back, and finds excuses to extend 1-on-1 time.'
        },
        drill1: {
          prompt: 'Which combination is the clearest real-world sign that she is actively missing you and leaning in?',
          options: [
            {
              text: 'She replies "haha yeah totally!" quickly whenever you text first, but never initiates.',
              correct: false,
              feedback: 'Warm friendship, but mostly passive—not yet strong active pull.'
            },
            {
              text: 'She says she is busy Friday, then immediately offers "Can we do Sunday afternoon instead?" and sends a random callback mid-week.',
              correct: true,
              feedback: 'Clear active investment—she is protecting time with you and thinking of you unprompted.'
            },
            {
              text: 'She views your Instagram story within 5 minutes.',
              correct: false,
              feedback: 'Story views mostly measure phone-scrolling habits, not real-life investment.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Honestly noticing whether she offers an alternate day when she turns down a plan, instead of making excuses for 4 straight rainchecks.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'Seeing reality clearly prevents over-chasing.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Yes—self-respect and honest signal reading are foundational.' },
            { label: 'Mind Game', correct: false, feedback: 'Not a game at all; it is grounded self-awareness.' }
          ]
        },
        takeaway: 'Look at active investment—counter-offers, curiosity, and unprompted pings—not polite replies alone.',
        quest: {
          id: 'quest-reciprocity-2',
          pillar: 'reciprocity',
          title: 'Run an Honest Signal Check',
          prompt: 'Paste a recent text thread into the Review tab and look objectively at question balance and who initiates.'
        }
      },
      {
        id: 'reciprocity-3',
        courseId: 'reciprocity',
        number: '4.3',
        title: 'Being Direct with Grace',
        durationMin: 5,
        svgKey: 'reciprocity_direct',
        storyCard: {
          headline: 'Eventually, clarity beats subtle hints',
          body: 'Healthy space, great moments, and reciprocity build genuine attraction—but you cannot stay in hints forever. Once you feel real warmth and mutual momentum, calm directness is what actually shifts friendship into romance.'
        },
        psychologyCard: {
          concept: 'Low-Pressure Vulnerability',
          body: 'Heavy "I\'ve been secretly in love with you for a year" speeches put massive pressure on the other person. A light, honest, grounded expression ("I\'ve been having way too much fun with you lately—I\'d love to take you on an actual date Friday") gives clarity while keeping both people comfortable.'
        },
        drill1: {
          prompt: 'Momentum has been strong—she has been initiating, laughing, and making 1-on-1 time. How do you bridge into romance cleanly?',
          options: [
            {
              text: 'Send a 4-paragraph midnight confession pouring out every unspoken feeling from the past year.',
              correct: false,
              feedback: 'Too heavy all at once—it can overwhelm even someone who already likes you.'
            },
            {
              text: '"Hey, I\'ve really loved spending time with you lately, and honestly I\'m into you as more than just a friend. Want to let me take you out on a real date this Friday?"',
              correct: true,
              feedback: 'Clear, warm, confident, and zero guilt-tripping. Respects her choice either way.'
            },
            {
              text: 'Keep hinting for six more months hoping she brings it up first.',
              correct: false,
              feedback: 'Endless ambiguity usually cools off mutual sparks.'
            }
          ]
        },
        drill2: {
          prompt: 'Classify this instinct: Telling her clearly you would love to take her on a real date, and staying calm and respectful whether she says yes or needs to keep things platonic.',
          options: [
            { label: 'Over-Chasing', correct: false, feedback: 'Clear, grounded honesty is the opposite of chasing.' },
            { label: 'Healthy Pull', correct: true, feedback: 'Exactly—courage plus grace is the highest form of confidence.' },
            { label: 'Mind Game', correct: false, feedback: 'Zero games—pure honesty and self-respect.' }
          ]
        },
        takeaway: 'Courage is asking cleanly for a real date once momentum is mutual—and honoring her answer with grace.',
        quest: {
          id: 'quest-reciprocity-3',
          pillar: 'reciprocity',
          title: 'Write Your Grounded Line',
          prompt: 'Draft one calm, low-pressure sentence in your notes that sounds like *you* for when the moment feels genuinely mutual.'
        }
      }
    ]
  }
];

export const SIMULATORS = [
  {
    id: 'sim-fizzle',
    title: 'The Fizzling Text Thread',
    pillar: 'peak_end',
    subtitle: 'Practice leaving a good chat on a high note instead of dragging it dry.',
    initialMessages: [
      { sender: 'her', text: 'Hahaha okay you definitely cannot tell anyone I tripped in front of the whole coffee shop 😂' },
      { sender: 'me', text: 'Your secret is safe for a small fee of one croissant.' },
      { sender: 'her', text: 'Deal 😂 honestly best laugh I\'ve had all week' }
    ],
    startNode: 'turn1',
    nodes: {
      turn1: {
        prompt: 'The energy just peaked! What do you send next?',
        choices: [
          {
            text: '"I\'ll collect that croissant soon. Gotta run into a workout—have a good night!"',
            reply: 'Haha deal, have a good workout! Talk soon 🙂',
            deltas: { warmth: 15, space: 20, clarity: 15 },
            coachNote: 'Textbook Peak-End exit. Warm, playful, shows you have your own rhythm, and leaves her smiling.',
            nextNode: 'turn2_strong'
          },
          {
            text: '"Haha glad I could help! So anyway what else are you up to tonight? Did you finish that project?"',
            reply: 'Just watching tv, yeah mostly finished it',
            deltas: { warmth: 0, space: -15, clarity: -5 },
            coachNote: 'You jumped right from a funny peak into flat small-talk interview questions. Notice how her energy immediately cooled.',
            nextNode: 'turn2_flat'
          },
          {
            text: 'Leave her on read with zero reaction so she wonders why you stopped talking.',
            reply: '(Silence for 2 days)',
            deltas: { warmth: -20, space: 10, clarity: -15 },
            coachNote: 'Going suddenly cold right after she shared a sweet compliment feels awkward, not magnetic.',
            nextNode: 'turn2_cold'
          }
        ]
      },
      turn2_strong: {
        prompt: 'Two days later, she texts you first: "Walked past a bakery and remembered I owe you a croissant."',
        choices: [
          {
            text: '"Good memory. How about Saturday morning at 10—that little spot on Oak St?"',
            reply: 'Ooh yes I\'ve been wanting to try that one! Saturday at 10 works 🙌',
            deltas: { warmth: 15, space: 10, clarity: 20 },
            coachNote: 'She initiated because you left an open warm loop! Turning it into a concrete 1-on-1 plan locks in real momentum.',
            nextNode: 'end_great'
          },
          {
            text: '"Haha omg no worries you don\'t actually have to, I was just joking! Whenever you\'re free though!"',
            reply: 'Haha okay maybe sometime!',
            deltas: { warmth: 0, space: -10, clarity: -20 },
            coachNote: 'Backtracking with "no worries" deflated an easy, enthusiastic opening she handed you.',
            nextNode: 'end_mixed'
          }
        ]
      },
      turn2_flat: {
        prompt: 'Her reply ("Just watching tv, yeah mostly finished it") is noticeably drier. How do you recover?',
        choices: [
          {
            text: '"Nice, well I\'ll let you unwind—gotta cook dinner anyway. Catch you later!"',
            reply: 'Sounds good, enjoy dinner!',
            deltas: { warmth: 10, space: 15, clarity: 10 },
            coachNote: 'Good recovery! Recognizing a cool-down early and exiting warmly beats digging deeper.',
            nextNode: 'end_recovered'
          },
          {
            text: '"What show are you watching? Is it good? I need new recs lol"',
            reply: 'Just some random show haha',
            deltas: { warmth: -5, space: -20, clarity: -10 },
            coachNote: 'Stacking questions on a cooling thread turns texting into a chore she wants to escape.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      turn2_cold: {
        prompt: 'She felt slightly brushed off after her sweet message. Next move?',
        choices: [
          {
            text: 'Send a natural, warm callback when something genuinely reminds you of her—no awkward apology needed.',
            reply: 'Haha okay fair, hope your week has been good!',
            deltas: { warmth: 15, space: 5, clarity: 10 },
            coachNote: 'Warmth resets the vibe cleanly. Next time, just send a short warm sign-off instead of vanishing abruptly.',
            nextNode: 'end_recovered'
          },
          {
            text: 'Wait another full week to "hold frame."',
            reply: '(Momentum fades out completely)',
            deltas: { warmth: -15, space: 5, clarity: -15 },
            coachNote: 'Holding artificial distance after a warm bid cools genuine closeness fast.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      end_great: {
        terminal: true,
        outcome: 'Magnetic Momentum',
        debrief: {
          summary: 'You exited right at the emotional peak, left space for her to remember you, and turned her unprompted callback into a specific 1-on-1 plan.',
          takeaway: 'High-note exits are the fastest way to make her genuinely look forward to your next message.'
        }
      },
      end_recovered: {
        terminal: true,
        outcome: 'Solid Recovery',
        debrief: {
          summary: 'You caught the dip before it spiraled and stepped out warmly. Next round, trust the peak a beat earlier.',
          takeaway: 'Notice the laugh—that is usually your cue to wrap up warm.'
        }
      },
      end_mixed: {
        terminal: true,
        outcome: 'Missed Opening',
        debrief: {
          summary: 'Your exit created real pull and made her reach out—just avoid hedging with "no worries" when she opens the door.',
          takeaway: 'Accept playful bids with warmth and a concrete time/place.'
        }
      },
      end_fizzled: {
        terminal: true,
        outcome: 'Momentum Leaked',
        debrief: {
          summary: 'Either pushing a cooling chat too far or going artificially cold drained the spark that was already there.',
          takeaway: 'Warmth + clean timing beats both over-texting and cold games.'
        }
      }
    }
  },
  {
    id: 'sim-last-minute',
    title: 'The Last-Minute "Free Right Now?" Ping',
    pillar: 'rhythm',
    subtitle: 'Honor your own schedule warmly without acting cold or dropping everything.',
    initialMessages: [
      { sender: 'her', text: 'Hey! My evening plans just fell through—any chance you\'re free to hang out right now?' }
    ],
    startNode: 'turn1',
    nodes: {
      turn1: {
        prompt: 'You are halfway to your friend Alex\'s place for game night. How do you respond?',
        choices: [
          {
            text: '"Bummer yours fell through! I\'m actually heading to Alex\'s for the night, otherwise I\'d be in. Wanna grab tacos Thursday around 7?"',
            reply: 'Aw have fun! Thursday at 7 sounds awesome actually',
            deltas: { warmth: 15, space: 20, clarity: 20 },
            coachNote: 'Grounded and warm. You protected your plans without guilt and pivoted smoothly into a planned 1-on-1.',
            nextNode: 'turn2_grounded'
          },
          {
            text: '"Yeah give me 15 minutes I can tell Alex I\'m not feeling great and head over!"',
            reply: 'Oh you don\'t have to cancel on Alex! We can just do another time',
            deltas: { warmth: 0, space: -25, clarity: -10 },
            coachNote: 'Bailing on friends last-minute puts uncomfortable pressure on her and signals you have no boundaries.',
            nextNode: 'turn2_bailed'
          },
          {
            text: '"Nope, busy."',
            reply: 'Okay no worries',
            deltas: { warmth: -25, space: 10, clarity: -10 },
            coachNote: 'Being curt feels defensive or annoyed—independence should feel easy and warm, never icy.',
            nextNode: 'turn2_curt'
          }
        ]
      },
      turn2_grounded: {
        prompt: 'Thursday is locked in! Do you keep texting her all night while at Alex\'s?',
        choices: [
          {
            text: 'Reply "Sweet, it\'s a plan! Catch you Thursday" and put your phone away to enjoy Alex\'s.',
            reply: 'Can\'t wait, have fun tonight!',
            deltas: { warmth: 15, space: 15, clarity: 15 },
            coachNote: 'Presence in your real life builds genuine anticipation for Thursday.',
            nextNode: 'end_great'
          },
          {
            text: 'Keep texting her play-by-play updates every 10 minutes all night.',
            reply: 'Haha nice',
            deltas: { warmth: -5, space: -15, clarity: -5 },
            coachNote: 'Staying glued to your phone undercuts the independence you just showed.',
            nextNode: 'end_mixed'
          }
        ]
      },
      turn2_bailed: {
        prompt: 'She politely pushed back ("You don\'t have to cancel on Alex!"). Recover cleanly:',
        choices: [
          {
            text: '"Haha fair point, I shouldn\'t ditch him. Let\'s do Thursday at 7 instead—my treat on the first round?"',
            reply: 'Yes! Much better plan, see you Thursday 🙂',
            deltas: { warmth: 15, space: 15, clarity: 15 },
            coachNote: 'Great course correction—owning it with humor restores self-respect right away.',
            nextNode: 'end_recovered'
          },
          {
            text: '"No seriously it\'s fine I barely even wanted to go anyway, I\'m already turning around."',
            reply: 'Um okay I guess',
            deltas: { warmth: -10, space: -20, clarity: -15 },
            coachNote: 'Insisting after she declined creates awkward guilt instead of excitement.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      turn2_curt: {
        prompt: 'The vibe just got chilly. Soften it without over-apologizing:',
        choices: [
          {
            text: '"Sorry that sounded rushed—driving to Alex\'s! Would love to catch up Thursday if you\'re around?"',
            reply: 'Haha all good! Yeah Thursday works!',
            deltas: { warmth: 15, space: 10, clarity: 15 },
            coachNote: 'Warmth + directness repairs the tone instantly.',
            nextNode: 'end_recovered'
          },
          {
            text: 'Leave it at "Okay no worries" so you look tough.',
            reply: '(She stops reaching out last-minute or at all)',
            deltas: { warmth: -20, space: 5, clarity: -15 },
            coachNote: 'Being cold when someone reaches out teaches them not to reach out.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      end_great: {
        terminal: true,
        outcome: 'Grounded & Magnetic',
        debrief: {
          summary: 'You held your own plans warmly, offered a specific 1-on-1 counter-plan, and stayed present in your own evening.',
          takeaway: 'Real boundaries paired with real warmth create the exact mix of respect and anticipation.'
        }
      },
      end_recovered: {
        terminal: true,
        outcome: 'Clean Course-Correction',
        debrief: {
          summary: 'You steered back to warmth and clear planning without making things weird.',
          takeaway: 'Never choose between being a doormat and being cold—warm + firm is the sweet spot.'
        }
      },
      end_mixed: {
        terminal: true,
        outcome: 'Halfway There',
        debrief: {
          summary: 'Great plan-making, just remember to actually unplug and enjoy your own plans afterward.',
          takeaway: 'Let the anticipation build until Thursday.'
        }
      },
      end_fizzled: {
        terminal: true,
        outcome: 'Energy Drained',
        debrief: {
          summary: 'Either bailing on your own life or shutting her down coldly undercut the connection.',
          takeaway: 'Keep your schedule AND keep your warmth.'
        }
      }
    }
  },
  {
    id: 'sim-upgrade',
    title: 'Upgrading a Routine Hangout',
    pillar: 'moments',
    subtitle: 'Turn a vague "bored" ping into a distinct, memorable 1-on-1 plan.',
    initialMessages: [
      { sender: 'her', text: 'Ugh this week has been so long, I feel like my brain is mush' }
    ],
    startNode: 'turn1',
    nodes: {
      turn1: {
        prompt: 'She opened a door. How do you respond with playful warmth instead of generic advice?',
        choices: [
          {
            text: '"Emergency brain-reset protocol required. Come with me to that rooftop taco spot tomorrow at 6—strictly zero work talk allowed."',
            reply: 'Hahaha okay honestly that sounds amazing, I\'m in',
            deltas: { warmth: 20, space: 10, clarity: 20 },
            coachNote: 'Playful framing + specific spot + clear time + light "rule" = instant anticipation.',
            nextNode: 'turn2_playful'
          },
          {
            text: '"Aw I\'m sorry! Make sure you drink water and get some sleep tonight. Let me know if you ever wanna chill."',
            reply: 'Thanks! Yeah will do',
            deltas: { warmth: 5, space: -5, clarity: -15 },
            coachNote: 'Sweet, but very "supportive coworker." Nothing distinct or memorable to look forward to.',
            nextNode: 'turn2_safe'
          },
          {
            text: '"Same lol wanna just come sit on my couch and scroll TikTok?"',
            reply: 'Maybe, I\'ll see how tired I am',
            deltas: { warmth: 0, space: -10, clarity: -5 },
            coachNote: 'Low-effort routine hangouts feel easy to postpone because there is no spark to look forward to.',
            nextNode: 'turn2_safe'
          }
        ]
      },
      turn2_playful: {
        prompt: 'She\'s in! Keep the banter light and close cleanly:',
        choices: [
          {
            text: '"Perfect. If you mention work even once you\'re buying the churros. See you at 6!"',
            reply: 'Deal, challenge accepted 😂 see you tomorrow!',
            deltas: { warmth: 20, space: 15, clarity: 15 },
            coachNote: 'Playful stakes + clean exit = an instant inside joke before the hangout even starts.',
            nextNode: 'end_great'
          },
          {
            text: '"Awesome! Are you sure 6 works? We can do 6:30 or 7 or somewhere closer to your place if you want, no pressure!"',
            reply: '6 is totally fine haha',
            deltas: { warmth: -5, space: -15, clarity: -15 },
            coachNote: 'Over-hedging after she already said yes chips away at the confident energy you just created.',
            nextNode: 'end_mixed'
          }
        ]
      },
      turn2_safe: {
        prompt: 'The vibe stayed pretty flat. Want to pivot into a specific, energizing invite?',
        choices: [
          {
            text: '"Actually—I\'m grabbing street tacos at that new spot tomorrow at 6 to escape my own week. Come join?"',
            reply: 'Ooh wait yes, that sounds way better than staying home!',
            deltas: { warmth: 15, space: 15, clarity: 15 },
            coachNote: 'Nice save! Inviting her into a concrete plan you are already excited about feels effortless and magnetic.',
            nextNode: 'end_recovered'
          },
          {
            text: '"Okay cool well hope you feel better!"',
            reply: 'Thanks!',
            deltas: { warmth: 5, space: 5, clarity: -10 },
            coachNote: 'Polite, safe, and keeps everything parked right where it already was.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      end_great: {
        terminal: true,
        outcome: 'Distinct & Exciting',
        debrief: {
          summary: 'You turned a routine vent into a specific, playful 1-on-1 plan with an inside joke already rolling.',
          takeaway: 'Confidence is proposing one vivid plan and letting her say yes without ten disclaimers.'
        }
      },
      end_recovered: {
        terminal: true,
        outcome: 'Strong Pivot',
        debrief: {
          summary: 'Moving from vague empathy to a concrete, fun plan instantly lifted her energy.',
          takeaway: 'Specificity beats "let me know if you want to chill" every single time.'
        }
      },
      end_mixed: {
        terminal: true,
        outcome: 'Over-Hedged at the Finish',
        debrief: {
          summary: 'Your invite landed great—just stop selling once she already says yes!',
          takeaway: 'Drop the "no worries if not" habit; trust your plan.'
        }
      },
      end_fizzled: {
        terminal: true,
        outcome: 'Stayed in Safe Autopilot',
        debrief: {
          summary: 'Nothing went "wrong," which is exactly why nothing shifted either.',
          takeaway: 'Memorable pull needs small, intentional upgrades over polite autopilot.'
        }
      }
    }
  },
  {
    id: 'sim-reciprocity',
    title: 'After a Great Hangout: Space & Reciprocity',
    pillar: 'reciprocity',
    subtitle: 'Give room for her to reach out, read her signal, and express interest clearly.',
    initialMessages: [
      { sender: 'me', text: 'Still laughing about that trivia tiebreaker—had a blast tonight.' },
      { sender: 'her', text: 'Me too!! Honestly didn\'t want tonight to end 😊' }
    ],
    startNode: 'turn1',
    nodes: {
      turn1: {
        prompt: 'That is a genuinely warm signal ("didn\'t want tonight to end 😊"). What now?',
        choices: [
          {
            text: 'Reply warmly ("Same here—sleep well!") and give a day or two of breathing room to see if she reaches out.',
            reply: '(Next afternoon, she texts first) "Hey! I keep thinking about last night—what does your week look like?"',
            deltas: { warmth: 15, space: 20, clarity: 15 },
            coachNote: 'You matched her warmth without overwhelming it, and gave just enough space for her to step forward first!',
            nextNode: 'turn2_mutual'
          },
          {
            text: '"Really?? Wait what are you doing tomorrow and Saturday and Sunday? We should hang out all weekend!"',
            reply: 'Haha let me check my schedule, I\'ve got a few things going on',
            deltas: { warmth: 5, space: -25, clarity: -10 },
            coachNote: 'Flooding the whole weekend right away adds pressure and kills the nice glow from tonight.',
            nextNode: 'turn2_rushed'
          }
        ]
      },
      turn2_mutual: {
        prompt: 'She reached out first and clearly signaled mutual interest. Ready to be direct with grace?',
        choices: [
          {
            text: '"Honestly I\'ve been having way too much fun with you lately—let me take you on an actual date Friday night?"',
            reply: 'I was literally hoping you\'d say that 😊 Friday sounds perfect.',
            deltas: { warmth: 20, space: 10, clarity: 25 },
            coachNote: 'Clear, warm, zero pressure, zero guessing games. That is how friendship shifts cleanly into romance.',
            nextNode: 'end_great'
          },
          {
            text: '"Pretty busy haha maybe sometime next month if schedules align!"',
            reply: 'Oh okay haha no problem',
            deltas: { warmth: -20, space: 10, clarity: -25 },
            coachNote: 'Playing hard-to-get when she is clearly leaning in punishes vulnerability and cools real interest.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      turn2_rushed: {
        prompt: 'She stepped back slightly to catch her breath. Re-center with calm warmth:',
        choices: [
          {
            text: '"Haha got ahead of myself—let me know once you see your week, no rush. I\'m busy tomorrow anyway!"',
            reply: 'Haha all good! How about Friday evening?',
            deltas: { warmth: 15, space: 20, clarity: 15 },
            coachNote: 'Self-aware, light, and instantly restores easy breathing room.',
            nextNode: 'end_recovered'
          },
          {
            text: '"Oh sorry did I come on too strong? I just really like hanging out with you, sorry if that was weird."',
            reply: 'No it\'s fine haha',
            deltas: { warmth: -5, space: -20, clarity: -15 },
            coachNote: 'Over-apologizing turns a tiny moment into heavy tension.',
            nextNode: 'end_fizzled'
          }
        ]
      },
      end_great: {
        terminal: true,
        outcome: 'Clear Mutual Momentum',
        debrief: {
          summary: 'You paired warmth with healthy space, let her invest back, and bridged directly into a real date with zero pressure.',
          takeaway: 'Space creates curiosity; warmth + honest clarity turns curiosity into something real.'
        }
      },
      end_recovered: {
        terminal: true,
        outcome: 'Composed Reset',
        debrief: {
          summary: 'You caught yourself rushing, laughed it off lightly, and let her step back in on Friday.',
          takeaway: 'Light self-awareness always beats heavy apologies.'
        }
      },
      end_fizzled: {
        terminal: true,
        outcome: 'Signal Misread',
        debrief: {
          summary: 'Either playing hard-to-get during a genuine green light or over-apologizing disrupted the natural rhythm.',
          takeaway: 'Meet genuine warmth with warmth and clarity—never games and never panic.'
        }
      }
    }
  }
];

export const RAPID_FIRE_CARDS = [
  {
    id: 'rf-1',
    scenario: 'Wait exactly 3 hours to reply while staring at her message so she thinks you do not care.',
    answer: 'mind_game',
    explanation: 'Manufactured delay keeps you anxious inside and creates fake distance rather than real independence.'
  },
  {
    id: 'rf-2',
    scenario: 'Leave your phone in your gym bag during a 90-minute workout, then reply warmly afterward.',
    answer: 'healthy_pull',
    explanation: 'Real focus on your own life naturally creates breathing room without playing games.'
  },
  {
    id: 'rf-3',
    scenario: 'Send "Haha sorry to bug you! Totally fine if you\'re busy, no pressure at all!" after one normal invite.',
    answer: 'over_chasing',
    explanation: 'Triple-hedging shrinks your confidence and makes a simple invite feel heavy.'
  },
  {
    id: 'rf-4',
    scenario: 'Wrap up a really fun text thread right after a big laugh: "Alright I\'m off to cook dinner—catch you later!"',
    answer: 'healthy_pull',
    explanation: 'Peak-End Rule in action: leaves a warm memory and makes her look forward to next time.'
  },
  {
    id: 'rf-5',
    scenario: 'Casually mention another girl who was "super into you" just to make her jealous.',
    answer: 'mind_game',
    explanation: 'Manufacturing jealousy damages trust and usually makes a close friend pull away.'
  },
  {
    id: 'rf-6',
    scenario: 'You initiated the last 4 hangouts, so you enjoy your own week and leave room for her to reach out next.',
    answer: 'healthy_pull',
    explanation: 'Balanced space gives her room to notice your absence and show mutual investment.'
  },
  {
    id: 'rf-7',
    scenario: 'She replies "haha nice" and you immediately fire off three new questions to keep the chat alive.',
    answer: 'over_chasing',
    explanation: 'Forcing a cooling thread turns texting into an interview instead of a spark.'
  },
  {
    id: 'rf-8',
    scenario: 'Cancel plans with your best friend 20 minutes before because she texted asking what you\'re up to.',
    answer: 'over_chasing',
    explanation: 'Dropping your own commitments signals you are always on standby—keep your plans warmly and offer another day.'
  }
];

export const SAMPLE_THREADS = [
  {
    id: 'sample-fizzle',
    title: 'Sample 1: Full Multi-Day Thread (Fizzle)',
    context: 'Hung out Saturday; felt warm at first, then cooled off when I followed up.',
    raw: `[12/18/26, 7:10:00 PM] Me: Hey!! Had such a good time Saturday, hope your week started off great!
[12/18/26, 7:18:00 PM] Her: Thanks!! Honestly I had so much fun too, still laughing about that trivia round 😂
[12/18/26, 7:22:00 PM] Me: Right?? We should totally try that ramen spot sometime this week if you want, no worries if you're super busy though! Totally fine if not
[12/18/26, 7:35:00 PM] Her: Haha yeah that ramen place is great!
[12/19/26, 8:05:00 PM] Me: What does your week look like?
[12/19/26, 8:20:00 PM] Me: Oh also did you finish that show you were watching?
[12/19/26, 10:40:00 PM] Her: haha yeah it was pretty good`
  },
  {
    id: 'sample-warm',
    title: 'Sample 2: Warm & Balanced Pull',
    context: 'Playful banter mid-week after a coffee walk.',
    raw: `[12/20/26, 5:12:00 PM] Her: Walked past that coffee shop and immediately thought of your terrible latte art review 😂
[12/20/26, 5:28:00 PM] Me: Hey I stand by my 4/10 rating. Are you defending burnt foam right now?
[12/20/26, 5:33:00 PM] Her: Haha okay fair, maybe a 5/10. What are you up to this weekend?
[12/20/26, 5:45:00 PM] Me: Hitting a trail Saturday morning with Jake, then free Sunday afternoon—want to go prove me wrong at that bakery on 4th around 2?
[12/20/26, 5:50:00 PM] Her: Ooh yes, Sunday at 2 is a deal!`
  }
];
