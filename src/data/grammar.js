// More topics for the Grammar group (B1–B2): subject–verb agreement, countable and
// uncountable nouns, and irregular verbs in the simple past.
//
// How to add a question: copy a line below. In "mc" and "odd" lists, write the
// CORRECT answer first. The code mixes the order.
//   mc:    question, [right, wrong, wrong], why
//   tf:    sentence, true or false, why
//   rule:  statement about grammar, true or false, why
//   err:   sentence with one wrong word, wrong word, right word, why
//   spot:  wrong sentence, corrected sentence, a different correct sentence, why
//   words: sentence (only one word order may be possible), why
//   match: question, [word, partner], [word, partner], why
//   odd:   [the odd one, three others], why
//   hang:  word, hint
//   story: about, sentences in the CORRECT order, why

const SPOTS = [1, 2, 0, 2, 0, 1, 0, 2, 1];
const ORDERS = [[1, 0, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0]];

function build(mainSkill, items) {
  let lists = 0, stories = 0, spots = 0;
  const place = ([right, ...rest]) => { rest.splice(SPOTS[lists++ % SPOTS.length], 0, right); return rest; };
  return items.map(([type, ...a]) => {
    const skill = mainSkill;
    switch (type) {
      case "mc": return { type: "multiple_choice", skill: a[3] || skill, question: a[0], options: place(a[1]), answer: a[1][0], explanation: a[2] };
      case "tf": return { type: "true_false", skill: a[3] || skill, question: `'${a[0]}' is a correct sentence.`, answer: a[1] ? "True" : "False", explanation: a[2] };
      case "rule": return { type: "true_false", skill: a[3] || skill, question: a[0], answer: a[1] ? "True" : "False", explanation: a[2] };
      case "err": return { type: "error_spotter", skill: a[4] || skill, question: "Find the mistake:", sentence: a[0], errorWord: a[1], answer: a[2], explanation: a[3] };
      case "spot": return { type: "spot_sentence", skill: a[4] || skill, question: "Which sentence has a grammar mistake?", options: spots++ % 2 ? [a[0], a[2]] : [a[2], a[0]], answer: a[0], fix: a[1], explanation: a[3] };
      case "words": return { type: "rearrange", skill: a[2] || skill, question: "Rearrange into a correct sentence:", words: a[0].split(" "), answer: a[0], explanation: a[1] };
      case "match": return { type: "word_match", skill, question: a[0], pairs: [a[1], a[2]].map(([word, meaning]) => ({ word, meaning })), answer: "match_all_correct", explanation: a[3] };
      case "odd": return { type: "odd_one_out", skill, question: "Which word does not belong?", options: place(a[0]), answer: a[0][0], explanation: a[1] };
      case "hang": return { type: "hangman", skill, word: a[0], hint: a[1], explanation: `The word was “${a[0]}”.` };
      case "story": {
        // order[n] = which card comes n-th
        const order = ORDERS[stories++ % ORDERS.length], sentences = [];
        order.forEach((card, n) => { sentences[card] = a[1][n]; });
        return { type: "story_builder", skill, question: `Order these sentences about ${a[0]}:`, sentences, correctOrder: order, answer: order.join(","), explanation: a[2] };
      }
      default: throw new Error(`Unknown question type: ${type}`);
    }
  });
}

// ─── Subject–verb agreement ──────────────────────────────────────────────────
const agreement = build("agreement", [
  ["mc", "Complete: My brother ___ in a bakery.", ["works", "work", "working"], "'My brother' = he, so add -s: 'he works'."],
  ["mc", "Complete: Everyone in my class ___ coffee.", ["loves", "love", "are loving"], "'Everyone' is singular in grammar, so the verb needs -s: 'everyone loves'."],
  ["mc", "Complete: The keys to the car ___ on the kitchen bench.", ["are", "is", "was"], "The subject is 'keys', not 'car'. 'Keys' is plural, so use 'are'."],
  ["mc", "Complete: The news ___ very good today.", ["is", "are", "were"], "'News' ends in -s, but it is singular: 'the news is'."],
  ["mc", "Complete: My sister and her husband ___ in Wollongong.", ["live", "lives", "is living"], "Two people joined with 'and' = they, so use 'live'."],
  ["mc", "Complete: ___ your neighbour have a dog?", ["Does", "Do", "Is"], "'Your neighbour' = he or she, so use 'does': 'Does your neighbour have…?'"],
  ["mc", "Complete: Each student ___ a name badge.", ["has", "have", "are having"], "'Each' + singular noun takes a singular verb: 'each student has'."],
  ["mc", "Complete: There ___ two spiders in the shower!", ["are", "is", "was"], "'Two spiders' is plural, so use 'there are'."],
  ["mc", "Complete: These scissors ___ sharp enough.", ["aren't", "isn't", "doesn't"], "'Scissors' is always plural, so use 'are' or 'aren't'."],
  ["mc", "Complete: One of my friends ___ in New Zealand.", ["lives", "live", "are living"], "The subject is 'one', so the verb is singular: 'one of my friends lives'."],
  ["mc", "Complete: My uncle ___ like spicy food.", ["doesn't", "don't", "isn't"], "'My uncle' = he, so use 'doesn't' + base verb."],
  ["mc", "Complete: People in this street ___ very friendly.", ["are", "is", "was"], "'People' is plural, so use 'are'."],
  ["mc", "Complete: Twenty dollars ___ a lot for a sandwich.", ["is", "are", "were"], "We think of an amount of money as one thing, so use 'is'."],
  ["mc", "Complete: Nobody ___ the answer.", ["knows", "know", "are knowing"], "'Nobody' is singular in grammar, so the verb needs -s: 'nobody knows'."],

  ["tf", "She go to the gym every Monday.", false, "Add -es after 'she': 'She goes to the gym every Monday.'"],
  ["tf", "Everybody was happy with the result.", true, "'Everybody' is singular in grammar, so 'was' is correct."],
  ["tf", "The children was very noisy.", false, "'Children' is plural: 'The children were very noisy.'"],
  ["tf", "The box of chocolates is on the table.", true, "The subject is 'box', not 'chocolates', so 'is' is correct."],
  ["tf", "My glasses is in the fridge again.", false, "'Glasses' is plural: 'My glasses are in the fridge again.'"],
  ["tf", "Maths is my favourite subject.", true, "'Maths' ends in -s, but it is singular, so 'is' is correct."],
  ["tf", "Does she works on Saturdays?", false, "After 'does', use the base verb: 'Does she work on Saturdays?'"],
  ["tf", "Both of my cats sleep all day.", true, "'Both' means two, so the verb is plural: 'both sleep'."],
  ["tf", "One of the lifts are broken.", false, "The subject is 'one': 'One of the lifts is broken.'"],
  ["tf", "The people next door have a trampoline.", true, "'People' is plural, so 'have' is correct."],
  ["tf", "There is six eggs in the bowl.", false, "'Six eggs' is plural: 'There are six eggs in the bowl.'"],
  ["rule", "In the present simple, we add -s to the verb after 'they'.", false, "We add -s after he, she and it: 'she works'. After 'they', there is no -s: 'they work'."],
  ["rule", "'Someone', 'everyone' and 'nobody' take a singular verb.", true, "For example: 'Someone is at the door' and 'Everyone knows him'."],
  ["rule", "We use 'was' with 'we' and 'they'.", false, "Use 'were' with we, you and they. Use 'was' with I, he, she and it."],

  ["err", "She have two jobs and three noisy parrots.", "have", "has", "Use 'has' with 'she': 'She has two jobs.'"],
  ["err", "Everyone want a day off on Friday.", "want", "wants", "'Everyone' takes a singular verb: 'Everyone wants a day off.'"],
  ["err", "He don't eat meat, but he loves cheese.", "don't", "doesn't", "Use 'doesn't' with 'he': 'He doesn't eat meat.'"],
  ["err", "They was late because the bus broke down.", "was", "were", "Use 'were' with 'they': 'They were late.'"],
  ["err", "The news about the storm are worrying.", "are", "is", "'News' is singular: 'The news about the storm is worrying.'"],
  ["err", "Both of my sisters lives near the beach.", "lives", "live", "'Both' means two people, so there is no -s: 'Both of my sisters live…'"],
  ["err", "One of my colleagues sing very loudly at work.", "sing", "sings", "The subject is 'one', so add -s: 'One of my colleagues sings…'"],
  ["err", "There is several cafés near the station.", "is", "are", "'Several cafés' is plural, so use 'there are'."],
  ["err", "Do your mother speak English at home?", "Do", "Does", "'Your mother' = she, so start the question with 'Does'."],
  ["err", "These jeans doesn't fit me after the holidays.", "doesn't", "don't", "'These jeans' is plural, so use 'don't'."],
  ["err", "My dad and my uncle is terrible at karaoke.", "is", "are", "Two people joined with 'and' = they, so use 'are'."],
  ["err", "Nobody in my family like getting up early.", "like", "likes", "'Nobody' takes a singular verb: 'Nobody in my family likes…'"],

  ["spot", "My neighbour play the drums at midnight.", "My neighbour plays the drums at midnight.", "My cousins play football on Sundays.", "'My neighbour' = he or she, so add -s: 'plays'."],
  ["spot", "Every room have a heater.", "Every room has a heater.", "All the rooms have a window.", "'Every' + singular noun takes a singular verb: 'every room has'."],
  ["spot", "The police is outside the bank.", "The police are outside the bank.", "The manager is inside the bank.", "'Police' is always plural: 'the police are'."],
  ["spot", "Where do your son go to school?", "Where does your son go to school?", "Where do your parents live?", "'Your son' = he, so use 'does'."],
  ["spot", "The prices at that café is too high.", "The prices at that café are too high.", "The coffee at that café is excellent.", "The subject is 'prices', which is plural, so use 'are'."],
  ["spot", "Someone have eaten my lunch.", "Someone has eaten my lunch.", "They have already had lunch.", "'Someone' is singular in grammar, so use 'has'."],
  ["spot", "Ten kilometres are a long way to walk.", "Ten kilometres is a long way to walk.", "Ten people are coming to dinner.", "We think of a distance as one thing: 'ten kilometres is'."],
  ["spot", "He watch the same film every weekend.", "He watches the same film every weekend.", "We watch the news after dinner.", "After -ch, add -es with 'he': 'he watches'."],
  ["spot", "My trousers was too long.", "My trousers were too long.", "My shirt was too big.", "'Trousers' is always plural, so use 'were'."],
  ["spot", "It don't matter if you are late.", "It doesn't matter if you are late.", "They don't mind if you are late.", "Use 'doesn't' with 'it': 'it doesn't matter'."],

  ["words", "my sister teaches yoga to beginners", "'My sister' = she, so the verb takes -es: 'teaches'."],
  ["words", "everyone needs a good holiday", "'Everyone' takes a singular verb: 'needs'."],
  ["words", "where does your cousin work", "Question word + does + subject + base verb. No -s on 'work'."],
  ["words", "why doesn't he drink coffee", "Why + doesn't + subject + base verb. No -s on 'drink'."],
  ["words", "nobody knows the wifi password", "'Nobody' takes a singular verb: 'knows'."],
  ["words", "my parents live near the beach", "'My parents' = they, so there is no -s on 'live'."],
  ["words", "he always forgets my name", "Add -s after 'he': 'forgets'. 'Always' goes before the main verb."],
  ["words", "these shoes look too small", "'These shoes' = they, so there is no -s on 'look'."],
  ["words", "what time does the bank open", "What time + does + subject + base verb."],
  ["words", "she has a very loud laugh", "Use 'has' with 'she'."],

  ["match", "Match each subject to the right ending:", ["My phone", "is on the table."], ["My keys", "are on the table."], "One phone → is. More than one key → are."],
  ["match", "Match each subject to the right ending:", ["Everybody", "likes pizza."], ["Most people", "like pizza."], "'Everybody' is singular in grammar. 'People' is plural."],
  ["match", "Match each subject to the right verb:", ["She", "has"], ["They", "have"], "Use 'has' with he, she and it. Use 'have' with I, you, we and they."],
  ["match", "Match each subject to the right verb:", ["I", "was"], ["We", "were"], "Use 'was' with I, he, she and it. Use 'were' with you, we and they."],
  ["match", "Match each subject to the right ending:", ["The scissors", "are sharp."], ["The knife", "is sharp."], "'Scissors' is always plural."],
  ["match", "Match the two halves of each question:", ["Does your boss", "work on Fridays?"], ["Is your boss", "working today?"], "'Does' goes with the base verb. 'Is' goes with -ing."],
  ["match", "Match each subject to the right ending:", ["One of the lights", "doesn't work."], ["Two of the lights", "don't work."], "'One' is singular. 'Two' is plural."],
  ["match", "Match each subject to the right ending:", ["The news", "is on at six."], ["The shops", "are open until six."], "'News' is singular. 'Shops' is plural."],

  ["odd", ["they", "he", "she", "it"], "'They' takes a verb with no -s. The others take a verb with -s."],
  ["odd", ["do", "goes", "has", "works"], "'Do' goes with I, you, we and they. The others go with he, she and it."],
  ["odd", ["people", "everyone", "someone", "nobody"], "'People' takes a plural verb. The others take a singular verb."],
  ["odd", ["are", "is", "was", "has"], "'Are' is plural. The others go with he, she and it."],
  ["odd", ["scissors", "news", "maths", "gymnastics"], "'Scissors' takes a plural verb. The others end in -s, but they are singular."],
  ["odd", ["she", "we", "you", "they"], "'She' takes a verb with -s. The others do not."],
  ["odd", ["each", "both", "many", "several"], "'Each' goes with a singular noun and verb. The others are plural."],
  ["odd", ["child", "men", "women", "people"], "'Child' is singular. The others are plural."],

  ["hang", "everyone", "All the people. It takes a singular verb: '___ is here.'"],
  ["hang", "singular", "Only one, not plural"],
  ["hang", "plural", "More than one"],
  ["hang", "subject", "The person or thing that does the verb"],
  ["hang", "scissors", "You cut paper with these. The word is always plural."],
  ["hang", "watches", "The verb 'watch' after he, she or it"],
  ["hang", "nobody", "No people. It takes a singular verb: '___ knows.'"],
  ["hang", "children", "The plural of 'child'"],

  ["story", "Rita's morning", ["Rita gets up at six and makes a strong coffee.", "Then she catches the train to the city.", "When she arrives, everyone is already in the meeting."], "Get up → catch the train → arrive at work."],
  ["story", "a noisy parrot", ["My neighbours have a parrot called Trevor.", "Every morning, Trevor shouts 'Good morning!' at five o'clock.", "Now nobody in our street needs an alarm clock."], "Introduce the parrot → what it does → the result."],
  ["story", "a class party", ["Our class has a party at the end of every term.", "Before the party, each student cooks a dish from home.", "After we eat, there are never any leftovers."], "The party → cooking before it → after eating."],
  ["story", "lost glasses", ["Grandpa's glasses are missing again.", "Everybody in the family looks for them.", "Finally, someone notices that they are on his head."], "The problem → everybody looks → 'finally', the answer."],
]);

// ─── Countable and uncountable nouns ─────────────────────────────────────────
const countable = build("nouns", [
  ["mc", "Complete: Can you give me some ___?", ["advice", "advices", "an advice"], "'Advice' is uncountable: no plural -s, and no 'an'."],
  ["mc", "Complete: How ___ sugar do you want in your tea?", ["much", "many", "few"], "'Sugar' is uncountable, so use 'how much'."],
  ["mc", "Complete: How ___ eggs do we need for the cake?", ["many", "much", "little"], "'Eggs' is countable and plural, so use 'how many'."],
  ["mc", "Complete: We bought some new ___ for the lounge room.", ["furniture", "furnitures", "a furniture"], "'Furniture' is uncountable, so it has no plural."],
  ["mc", "Complete: There ___ too much traffic this morning.", ["was", "were", "are"], "'Traffic' is uncountable, so it takes a singular verb: 'was'."],
  ["mc", "Complete: I have a ___ friends in Darwin.", ["few", "little", "much"], "Use 'a few' with plural countable nouns: 'a few friends'."],
  ["mc", "Complete: There is only a ___ milk left.", ["little", "few", "many"], "Use 'a little' with uncountable nouns: 'a little milk'."],
  ["mc", "Which one is correct?", ["two slices of toast", "two toasts of slice", "two toast"], "'Toast' is uncountable, so we count the slices: 'two slices of toast'."],
  ["mc", "Complete: Can you give me ___ about the course?", ["some information", "an information", "some informations"], "'Information' is uncountable. Use 'some', not 'an', and no plural -s."],
  ["mc", "Complete: Excuse me, there is ___ in my soup!", ["a hair", "a hairs", "hairs"], "One single hair is countable: 'a hair'. The hair on your head is uncountable."],
  ["mc", "Complete: She doesn't have much ___ in sales.", ["experience", "experiences", "an experience"], "'Experience' (skills from work) is uncountable, so use it with 'much'."],
  ["mc", "Complete: There were ___ people at the pool today than yesterday.", ["fewer", "less", "little"], "Use 'fewer' with countable nouns and 'less' with uncountable nouns."],
  ["mc", "Complete: I have a lot of ___ tonight.", ["homework", "homeworks", "a homework"], "'Homework' is uncountable, so it has no plural."],
  ["mc", "Which question is correct?", ["How much luggage do you have?", "How many luggages do you have?", "How many luggage do you have?"], "'Luggage' is uncountable: 'how much luggage'. For countable, say 'how many bags'."],

  ["tf", "I need an advice about my visa form.", false, "'Advice' is uncountable: 'I need some advice' or 'a piece of advice'."],
  ["tf", "There isn't much rice left.", true, "'Rice' is uncountable, so 'much' and 'is' are correct."],
  ["tf", "We don't have many time.", false, "'Time' is uncountable here: 'We don't have much time.'"],
  ["tf", "She bought two loaves of bread.", true, "'Bread' is uncountable, but we can count loaves."],
  ["tf", "The money are on the table.", false, "'Money' is uncountable and takes a singular verb: 'The money is on the table.'"],
  ["tf", "We've been to Bali three times.", true, "'Time' is countable when it means 'how often': 'three times'."],
  ["tf", "He gave me some useful informations.", false, "'Information' has no plural: 'some useful information'."],
  ["tf", "I drank too much coffee this morning.", true, "'Coffee' is uncountable here, so 'too much' is correct."],
  ["tf", "My hair are too long.", false, "The hair on your head is uncountable: 'My hair is too long.'"],
  ["tf", "Could we have two coffees, please?", true, "In a café, 'two coffees' means 'two cups of coffee'. This is natural English."],
  ["tf", "There are a lot of rubbish in the park.", false, "'Rubbish' is uncountable: 'There is a lot of rubbish in the park.'"],
  ["rule", "We can use 'a lot of' with countable and uncountable nouns.", true, "For example: 'a lot of friends' and 'a lot of money'."],
  ["rule", "We use 'many' with uncountable nouns.", false, "Use 'many' with plural countable nouns and 'much' with uncountable nouns."],
  ["rule", "'A piece of' can help us count uncountable nouns.", true, "For example: 'a piece of advice', 'two pieces of furniture'."],

  ["err", "The teacher gave us too many homework this week.", "many", "much", "'Homework' is uncountable, so use 'much'."],
  ["err", "We need to buy new equipments for the kitchen.", "equipments", "equipment", "'Equipment' is uncountable, so it has no plural -s."],
  ["err", "How much people came to your barbecue?", "much", "many", "'People' is plural and countable, so use 'how many'."],
  ["err", "I have a few money in my wallet.", "few", "little", "'Money' is uncountable, so use 'a little'."],
  ["err", "This furniture are older than my grandmother.", "are", "is", "'Furniture' takes a singular verb: 'This furniture is…'"],
  ["err", "She has a lot of knowledges about plants.", "knowledges", "knowledge", "'Knowledge' is uncountable, so it has no plural -s."],
  ["err", "There weren't much chairs in the room.", "much", "many", "'Chairs' is plural and countable, so use 'many'."],
  ["err", "I heard an interesting news on the radio.", "an", "some", "'News' is uncountable, so use 'some', not 'an'."],
  ["err", "Would you like some breads with your soup?", "breads", "bread", "'Bread' is uncountable here, so it has no plural -s."],
  ["err", "Our luggages arrived two days after us.", "luggages", "luggage", "'Luggage' is uncountable, so it has no plural -s."],
  ["err", "Can I have a little biscuits with my tea?", "little", "few", "'Biscuits' is plural and countable, so use 'a few'."],
  ["err", "The traffic were terrible after the football match.", "were", "was", "'Traffic' is uncountable, so use the singular verb 'was'."],

  ["spot", "I have a lot of works to do today.", "I have a lot of work to do today.", "I have a lot of jobs to do today.", "'Work' is uncountable here. 'Job' is countable."],
  ["spot", "There are too much cars in the city.", "There are too many cars in the city.", "There is too much noise in the city.", "'Cars' is countable, so use 'too many'."],
  ["spot", "She gave me a good advice.", "She gave me some good advice.", "She gave me a good idea.", "'Advice' is uncountable. 'Idea' is countable."],
  ["spot", "How many money did you spend?", "How much money did you spend?", "How many dollars did you spend?", "'Money' is uncountable. 'Dollars' are countable."],
  ["spot", "The weather are lovely in autumn.", "The weather is lovely in autumn.", "The parks are lovely in autumn.", "'Weather' is uncountable, so use 'is'."],
  ["spot", "We only have a few petrol left.", "We only have a little petrol left.", "We only have a few minutes left.", "'Petrol' is uncountable, so use 'a little'."],
  ["spot", "I'd like a rice with my curry.", "I'd like some rice with my curry.", "I'd like an egg with my curry.", "'Rice' is uncountable, so use 'some', not 'a'."],
  ["spot", "He did three researches about sleep.", "He did three pieces of research about sleep.", "He read three articles about sleep.", "'Research' is uncountable, so count the 'pieces of research'."],
  ["spot", "Many luggage was left on the train.", "A lot of luggage was left on the train.", "Many bags were left on the train.", "'Luggage' is uncountable, so 'many' is not possible."],
  ["spot", "My brother eats too much chips.", "My brother eats too many chips.", "My brother eats too much chocolate.", "'Chips' is countable and plural, so use 'too many'."],

  ["words", "we wasted too much time", "'Time' is uncountable here: too much + time."],
  ["words", "how many cousins do you have", "How many + plural countable noun + question."],
  ["words", "how much money do you need", "How much + uncountable noun + question."],
  ["words", "she gave me a piece of advice", "'Advice' is uncountable, so we say 'a piece of advice'."],
  ["words", "he used too much salt", "Too much + uncountable noun."],
  ["words", "they bought some secondhand furniture", "'Furniture' is uncountable: some + furniture, no -s."],
  ["words", "I ate too many biscuits", "Too many + plural countable noun."],
  ["words", "we need a little help", "A little + uncountable noun."],
  ["words", "he made a few silly mistakes", "A few + plural countable noun."],
  ["words", "she wants a glass of water", "'Water' is uncountable, so we count the glass."],

  ["match", "Match each noun to its type:", ["information", "uncountable"], ["fact", "countable"], "We say 'some information', but 'two facts'."],
  ["match", "Match each question to the right noun:", ["How much", "luggage?"], ["How many", "suitcases?"], "'Luggage' is uncountable. 'Suitcases' is countable and plural."],
  ["match", "Match to make a phrase:", ["a loaf of", "bread"], ["a bar of", "chocolate"], "These phrases help us count uncountable nouns."],
  ["match", "Match to make a phrase:", ["a slice of", "cake"], ["a glass of", "water"], "Slice is for food that you cut. Glass is for drinks."],
  ["match", "Match to make a phrase:", ["a few", "minutes"], ["a little", "time"], "'A few' + countable plural. 'A little' + uncountable."],
  ["match", "Match the words with a similar meaning:", ["a job (countable)", "work (uncountable)"], ["a coin (countable)", "money (uncountable)"], "Some ideas have one countable word and one uncountable word."],
  ["match", "Match each phrase to its meaning:", ["a chicken", "a bird on a farm"], ["some chicken", "meat on your plate"], "Some nouns change meaning. 'A chicken' is the animal and 'some chicken' is the food."],
  ["match", "Match each phrase to its meaning:", ["a paper", "a newspaper"], ["some paper", "something to write on"], "'Paper' (the material) is uncountable. 'A paper' can mean a newspaper."],

  ["odd", ["furniture", "chair", "table", "lamp"], "'Furniture' is uncountable. The others are countable."],
  ["odd", ["banana", "rice", "bread", "butter"], "'Banana' is countable. The others are uncountable."],
  ["odd", ["suggestion", "advice", "information", "homework"], "'Suggestion' is countable. The others are uncountable."],
  ["odd", ["luggage", "suitcase", "backpack", "handbag"], "'Luggage' is uncountable. The others are countable."],
  ["odd", ["much", "many", "a few", "several"], "'Much' goes with uncountable nouns. The others go with countable nouns."],
  ["odd", ["money", "dollar", "coin", "wallet"], "'Money' is uncountable. The others are countable."],
  ["odd", ["traffic", "car", "bus", "truck"], "'Traffic' is uncountable. The others are countable."],
  ["odd", ["a slice of", "a cup of", "a glass of", "a bottle of"], "We use 'a slice of' for food like bread or cake. The others are for drinks."],

  ["hang", "furniture", "Tables, chairs, beds and sofas (uncountable)"],
  ["hang", "luggage", "The bags that you take on a trip (uncountable)"],
  ["hang", "advice", "What a good friend gives you when you have a problem (uncountable)"],
  ["hang", "homework", "Study that you do after class (uncountable)"],
  ["hang", "traffic", "Lots of cars on the road (uncountable)"],
  ["hang", "information", "Facts about something (uncountable)"],
  ["hang", "several", "More than two, but not a lot. Use it with countable nouns."],
  ["hang", "equipment", "The things that you need for a job or a sport (uncountable)"],

  ["story", "a big shop", ["I made a list with only a few things on it.", "At the supermarket, I saw lots of chocolate on special.", "When I got home, I had no milk, but I had ten bars of chocolate."], "Make a list → at the supermarket → get home."],
  ["story", "a new flat", ["When Lena moved in, she didn't have much furniture.", "Her neighbours heard about this and gave her some chairs and a table.", "To thank them, she invited everyone over for a slice of cake."], "Move in → the neighbours help → say thank you."],
  ["story", "airport trouble", ["We had too much luggage at the airport.", "The man at the desk said we had to pay for the extra bags.", "So I put on three jumpers and two coats and paid nothing."], "The problem → what the man said → 'so', the solution."],
  ["story", "making a cake", ["First, mix some flour, a little sugar and two eggs.", "Next, bake it for forty minutes.", "Finally, let it cool and cut a slice for the cook."], "First → next → finally."],
]);

// ─── Irregular verbs in the simple past ──────────────────────────────────────
const irregular = build("irregular", [
  ["mc", "Complete: We ___ to Byron Bay last summer.", ["went", "goed", "gone"], "The past of 'go' is 'went'."],
  ["mc", "Complete: She ___ a new phone yesterday.", ["bought", "buyed", "brought"], "The past of 'buy' is 'bought'. 'Brought' is the past of 'bring'."],
  ["mc", "Complete: Did you ___ the kangaroo?", ["see", "saw", "seen"], "After 'did', use the base verb: 'Did you see…?'", "past"],
  ["mc", "Complete: He ___ his umbrella on the bus.", ["left", "leaved", "lefted"], "The past of 'leave' is 'left'."],
  ["mc", "Complete: I ___ your message this morning.", ["got", "getted", "gotted"], "The past of 'get' is 'got'."],
  ["mc", "Complete: They ___ in a tent for three nights last week.", ["slept", "sleeped", "sleep"], "The past of 'sleep' is 'slept'."],
  ["mc", "Complete: We didn't ___ anything at the market.", ["buy", "bought", "buyed"], "After 'didn't', use the base verb: 'didn't buy'.", "past"],
  ["mc", "Complete: She ___ me a funny story about her cat.", ["told", "telled", "tolded"], "The past of 'tell' is 'told'."],
  ["mc", "Complete: I ___ my finger when I was cooking last night.", ["cut", "cutted", "cutten"], "'Cut' does not change: cut → cut."],
  ["mc", "Complete: He ___ the bus and arrived on time.", ["caught", "catched", "cought"], "The past of 'catch' is 'caught'."],
  ["mc", "Complete: My aunt ___ us English when we were young.", ["taught", "teached", "thought"], "The past of 'teach' is 'taught'. 'Thought' is the past of 'think'."],
  ["mc", "Complete: Who ___ the last biscuit?", ["ate", "eated", "eaten"], "The past of 'eat' is 'ate'."],
  ["mc", "Complete: The baby ___ asleep in five minutes.", ["fell", "felt", "falled"], "The past of 'fall' is 'fell'. 'Felt' is the past of 'feel'."],
  ["mc", "Complete: I ___ my keys, so I climbed in the window.", ["forgot", "forgetted", "forget"], "The past of 'forget' is 'forgot'."],

  ["tf", "I thinked about you yesterday.", false, "The past of 'think' is 'thought': 'I thought about you yesterday.'"],
  ["tf", "She wrote a long email to her boss.", true, "The past of 'write' is 'wrote'."],
  ["tf", "Did you went to the party?", false, "After 'did', use the base verb: 'Did you go to the party?'", "past"],
  ["tf", "He put the milk in the cupboard and the cereal in the fridge.", true, "'Put' does not change: put → put. The grammar is correct, but the milk is not happy."],
  ["tf", "We drived to Canberra last weekend.", false, "The past of 'drive' is 'drove': 'We drove to Canberra last weekend.'"],
  ["tf", "They sang all the way home.", true, "The past of 'sing' is 'sang'."],
  ["tf", "I didn't slept well last night.", false, "After 'didn't', use the base verb: 'I didn't sleep well.'", "past"],
  ["tf", "He paid for everyone's lunch.", true, "The past of 'pay' is 'paid'."],
  ["tf", "The dog runned across the road.", false, "The past of 'run' is 'ran': 'The dog ran across the road.'"],
  ["tf", "My team won the game on Saturday.", true, "The past of 'win' is 'won'."],
  ["tf", "She speaked to the manager yesterday.", false, "The past of 'speak' is 'spoke': 'She spoke to the manager.'"],
  ["rule", "'Read' has the same spelling in the present and the past.", true, "The spelling is the same, but the past sounds like 'red'."],
  ["rule", "All verbs in the simple past end in -ed.", false, "Regular verbs take -ed. Irregular verbs change: go → went, buy → bought."],
  ["rule", "'Brought' is the past of 'buy'.", false, "'Brought' is the past of 'bring'. The past of 'buy' is 'bought'."],

  ["err", "We eated far too much at the wedding.", "eated", "ate", "The past of 'eat' is 'ate'."],
  ["err", "She didn't came to class on Tuesday.", "came", "come", "After 'didn't', use the base verb: 'didn't come'.", "past"],
  ["err", "I breaked my favourite cup this morning.", "breaked", "broke", "The past of 'break' is 'broke'."],
  ["err", "He finded fifty dollars in his old coat.", "finded", "found", "The past of 'find' is 'found'."],
  ["err", "Did they took a taxi to the airport?", "took", "take", "After 'did', use the base verb: 'Did they take…?'", "past"],
  ["err", "The magpie flied straight at my helmet.", "flied", "flew", "The past of 'fly' is 'flew'."],
  ["err", "My phone falled into the toilet yesterday.", "falled", "fell", "The past of 'fall' is 'fell'."],
  ["err", "We swimmed in the sea before breakfast.", "swimmed", "swam", "The past of 'swim' is 'swam'."],
  ["err", "They builded a sandcastle with ten towers.", "builded", "built", "The past of 'build' is 'built'."],
  ["err", "I knowed the answer, but I was too shy.", "knowed", "knew", "The past of 'know' is 'knew'."],
  ["err", "She weared two different shoes to work yesterday.", "weared", "wore", "The past of 'wear' is 'wore'."],
  ["err", "He choosed the biggest piece of cake.", "choosed", "chose", "The past of 'choose' is 'chose'."],

  ["spot", "My grandmother gived me her old piano.", "My grandmother gave me her old piano.", "My grandfather made me a wooden chair.", "The past of 'give' is 'gave'."],
  ["spot", "I drinked three coffees before lunch.", "I drank three coffees before lunch.", "I ate two sandwiches before lunch.", "The past of 'drink' is 'drank'."],
  ["spot", "We didn't knew his name.", "We didn't know his name.", "We knew his brother very well.", "After 'didn't', use the base verb: 'didn't know'.", "past"],
  ["spot", "He selled his car last month.", "He sold his car last month.", "He told me about his new car.", "The past of 'sell' is 'sold'."],
  ["spot", "The film begun at seven o'clock.", "The film began at seven o'clock.", "The film finished at nine o'clock.", "The past of 'begin' is 'began'. 'Begun' is the past participle."],
  ["spot", "I hitted my head on the cupboard.", "I hit my head on the cupboard.", "I hurt my foot at the gym.", "'Hit' does not change: hit → hit."],
  ["spot", "Where did you met your wife?", "Where did you meet your wife?", "I met my husband at work.", "After 'did', use the base verb: 'did you meet'.", "past"],
  ["spot", "She bringed a guitar to the picnic.", "She brought a guitar to the picnic.", "She bought a guitar at the market.", "The past of 'bring' is 'brought'."],
  ["spot", "He done all the dishes last night.", "He did all the dishes last night.", "He made dinner last night.", "The past of 'do' is 'did'. 'Done' is the past participle."],
  ["spot", "They keeped the kitten.", "They kept the kitten.", "They found a kitten.", "The past of 'keep' is 'kept'."],

  ["words", "we caught the last train home", "'Caught' is the past of 'catch'."],
  ["words", "she lost her new sunglasses", "'Lost' is the past of 'lose'."],
  ["words", "what did you eat for breakfast", "Question word + did + subject + base verb."],
  ["words", "why didn't you tell me the truth", "Why + didn't + subject + base verb: 'didn't you tell'."],
  ["words", "my son drew a funny picture", "'Drew' is the past of 'draw'."],
  ["words", "they spent all their money on shoes", "'Spent' is the past of 'spend'."],
  ["words", "I sent my boss a funny photo", "'Sent' is the past of 'send'."],
  ["words", "where did they buy that car", "Question word + did + subject + base verb."],
  ["words", "she felt proud of her daughter", "'Felt' is the past of 'feel'."],
  ["words", "we saw a very big whale", "'Saw' is the past of 'see'."],

  ["match", "Match each verb to its simple past form:", ["buy", "bought"], ["bring", "brought"], "Be careful! 'Bring' has an r, and 'brought' has an r too."],
  ["match", "Match each verb to its simple past form:", ["feel", "felt"], ["fall", "fell"], "These two are easy to confuse: feel → felt, fall → fell."],
  ["match", "Match each verb to its simple past form:", ["teach", "taught"], ["think", "thought"], "Teach → taught (with 'au'). Think → thought (with 'ou')."],
  ["match", "Match each verb to its simple past form:", ["grow", "grew"], ["draw", "drew"], "Some verbs change to -ew: grow → grew, draw → drew."],
  ["match", "Match each verb to its simple past form:", ["send", "sent"], ["spend", "spent"], "Some verbs change -d to -t: send → sent, spend → spent."],
  ["match", "Match each verb to its simple past form:", ["ride", "rode"], ["read", "read"], "'Ride' changes to 'rode'. 'Read' keeps the same spelling."],
  ["match", "Match each verb to its simple past form:", ["lose", "lost"], ["leave", "left"], "Lose → lost. Leave → left."],
  ["match", "Match each verb to its simple past form:", ["wake", "woke"], ["wear", "wore"], "Wake → woke. Wear → wore."],

  ["odd", ["walked", "went", "saw", "took"], "'Walked' is regular. The others are irregular."],
  ["odd", ["kept", "bought", "brought", "thought"], "The others all end in -ought. 'Kept' does not."],
  ["odd", ["sat", "cut", "put", "hit"], "Sit → sat changes. 'Cut', 'put' and 'hit' stay the same in the past."],
  ["odd", ["wrote", "sang", "drank", "swam"], "Write → wrote changes to 'o'. The others change from 'i' to 'a'."],
  ["odd", ["gave", "spoke", "broke", "chose"], "The others have an 'o' sound in the past. 'Gave' does not."],
  ["odd", ["ate", "played", "cooked", "cleaned"], "'Ate' is irregular. The others are regular (-ed)."],
  ["odd", ["broke", "eat", "drive", "fly"], "'Broke' is a past form. The others are base verbs."],
  ["odd", ["knew", "make", "find", "sell"], "'Knew' is a past form. The others are base verbs."],

  ["hang", "thought", "The past of 'think'"],
  ["hang", "caught", "The past of 'catch'"],
  ["hang", "brought", "The past of 'bring'"],
  ["hang", "forgot", "The past of 'forget'"],
  ["hang", "stole", "The past of 'steal'"],
  ["hang", "chose", "The past of 'choose'"],
  ["hang", "understood", "The past of 'understand'"],
  ["hang", "built", "The past of 'build'"],

  ["story", "a cheeky seagull", ["We bought fish and chips and sat on the beach.", "Suddenly, a seagull flew down and stole a chip.", "After that, we ate the rest of our lunch in the car."], "Buy lunch → 'suddenly', the seagull → 'after that', the car."],
  ["story", "a singing lesson", ["At sixty-five, Gloria began singing lessons.", "She sang in the shower every day to practise.", "A year later, she won a prize and felt very proud."], "Begin lessons → practise → 'a year later', the prize."],
  ["story", "the wrong bus", ["I woke up late and ran to the bus stop.", "I got on the first bus and fell asleep.", "When I woke up again, I was at the beach, so I went for a swim."], "Wake up late → fall asleep on the bus → wake up again."],
  ["story", "a birthday cake", ["My husband made a cake for my birthday.", "Before the party, he left it on the kitchen table.", "When the guests came, the dog had cream on his nose."], "Make the cake → leave it on the table → the guests arrive."],
]);

export const GRAMMAR_BANK = {
  subject_verb_agreement: {
    label: "Subject–Verb Agreement",
    intro: {
      sections: [
        { heading: "He, she, it", form: "he / she / it + verb-s", examples: ["She works in a bank.", "It doesn't matter.", "Does he live here?"], use: "In the present simple, add -s or -es after he, she and it. After 'does' and 'doesn't', use the base verb." },
        { heading: "Words that look plural or singular", form: "everyone / nobody / each / the news + singular verb", examples: ["Everyone is here.", "The news is good.", "People are friendly."], use: "'Everyone', 'someone', 'nobody', 'each' and 'news' take a singular verb. 'People', 'police', 'scissors' and 'jeans' take a plural verb." },
        { heading: "Find the real subject", form: "subject + (extra words) + verb", examples: ["The box of chocolates is on the table.", "One of my friends lives in Perth."], use: "The verb matches the main noun, not the noun nearest to it." },
      ],
      tip: "Change the subject to he, she, it or they. 'My brother' = he → he works. 'My parents' = they → they work.",
    },
    questions: agreement,
  },
  countable_uncountable: {
    label: "Countable & Uncountable Nouns",
    intro: {
      sections: [
        { heading: "Countable nouns", form: "a / an / many / a few + noun", examples: ["I have an idea.", "How many eggs do we need?", "She has a few friends here."], use: "For things you can count. They have a singular and a plural: one egg, two eggs." },
        { heading: "Uncountable nouns", form: "some / much / a little + noun (no -s)", examples: ["I need some advice.", "How much money do you have?", "The furniture is new."], use: "For things you can't count. They have no plural and take a singular verb. Common ones: advice, information, furniture, luggage, homework, news, traffic." },
        { heading: "How to count them", form: "a piece of / a slice of / a cup of + noun", examples: ["a piece of advice", "two slices of toast", "a cup of tea"], use: "Use these phrases when you want to count an uncountable noun." },
      ],
      tip: "'Some' and 'a lot of' work with both types: some eggs, some milk, a lot of friends, a lot of time.",
    },
    questions: countable,
  },
  irregular_verbs: {
    label: "Simple Past: Irregular Verbs",
    intro: {
      sections: [
        { heading: "Positive sentences", form: "subject + irregular past form", examples: ["We went to the beach.", "She bought a new phone.", "I cut my finger."], use: "Irregular verbs don't take -ed. The form is the same for every person: I went, she went, they went." },
        { heading: "Negatives and questions", form: "didn't + base verb  ·  did + subject + base verb", examples: ["We didn't go to work.", "Did you see that?", "What did she buy?"], use: "'Did' already shows the past, so the main verb goes back to the base form." },
        { heading: "Learn them in groups", form: "verbs with the same pattern", examples: ["buy → bought, think → thought", "sing → sang, swim → swam", "cut → cut, put → put"], use: "Many irregular verbs follow a pattern, so it is easier to learn them together." },
      ],
      tip: "Use one past form only. 'Did you go?' is correct. 'Did you went?' has two past forms.",
    },
    questions: irregular,
  },
};
