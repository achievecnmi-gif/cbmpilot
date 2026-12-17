// js/20-adaptive-data.js
// Cloud port of the offline ReadPilot question bank (Form A).
// Identical content to the verified assessment.html DB, plus the runtime Scramble Pass.
// Loaded before 21-adaptive-diagnostic.js. No backslash escapes in this file.

var DB_DIAG = {
    reading_comp: [
        { id:"2_lower", name:"2nd (Lower)", ge:2.0, passage:"Lin had been saving her pennies. She wanted to buy a balloon she had seen in the store. Lin counted her pennies one by one. She had eight pennies. She needed five more pennies to buy the balloon. She put her right hand into her pocket. She laughed. There in her right pocket were five more pennies. Now she could go to the store and buy the balloon.", questions:[
            { q:"16. What did Lin want to buy?", opts:["a green frog","a balloon","a pocket"], ans:1 },
            { q:"17. What happened first?", opts:["Lin laughed","Lin counted her pennies","Lin put her hand into her pocket"], ans:1 },
            { q:"18. Why did Lin put her hand into her pocket?", opts:["to find more pennies","to warm her hand","to pay for something"], ans:0 },
            { q:"19. To buy something means to...", opts:["laugh about something","count something","pay for something"], ans:2 },
            { q:"20. A good title for this story would be...", opts:["Pennies to Buy a Balloon","Counting Frogs One by One","A Balloon in the Pocket"], ans:0 }]},
        { id:"2_upper", name:"2nd (Upper)", ge:2.5, passage:"When Jed was walking in the woods, he heard a strange noise. He was afraid because he thought it might be a bear. Jed heard the noise again. Then he saw the animal that made the noise. It was not a bear. It was a squirrel jumping from tree to tree. The squirrel was shaking the branches. The shaking caused the nuts to fall and make a noise.", questions:[
            { q:"21. Where was Jed?", opts:["in town","in the woods","at home"], ans:1 },
            { q:"22. What happened first?", opts:["Jed saw a squirrel","Jed heard a strange noise","Jed thought it might be a bear"], ans:1 },
            { q:"23. What did Jed think made the noise?", opts:["a bird","a cat","a bear"], ans:2 },
            { q:"24. A noise is something you can...", opts:["hear","see","eat"], ans:0 },
            { q:"25. A good title for this story would be...", opts:["Noise in the Woods","Jed Finds a Bear","Squirrels Can Jump from Tree to Tree"], ans:0 }]},
        { id:"3_lower", name:"3rd (Lower)", ge:3.0, passage:"As Colin approached the lake, he felt lucky. Maybe he would catch twice as many fish today as he did Monday. He cast his line into the lake. His hook dropped beneath the surface of the water. He waited about two minutes. Then he began pulling on his line. He knew something heavy was on his line. Colin lifted out an old boot filled with mud.", questions:[
            { q:"26. Colin was fishing in a...", opts:["river","lake","mud hole"], ans:1 },
            { q:"27. What happened first?", opts:["An old boot appeared out of the water","Colin waited about two minutes","Colin's hook disappeared into the water"], ans:2 },
            { q:"28. Colin knew there was something heavy on his line because...", opts:["he felt lucky","his line was hard to pull","he was very good at catching fish"], ans:1 },
            { q:"29. In this story, the word **cast** means...", opts:["to feel lucky and go fishing","to throw or fling","to pull or flip"], ans:1 },
            { q:"30. A good title for this story would be...", opts:["Fishing in the Lake","My Lucky Day","The Fishing Boot"], ans:0 }]},
        { id:"3_upper", name:"3rd (Upper)", ge:3.5, passage:"Ana Cruz is a doctor. She works in an animal hospital. She treats several kinds of animals. Some might need shots and medicine. Some of the animals Dr. Cruz sees are not sick. She likes to keep them from getting sick. The zoo manager often calls Dr. Cruz to come to the zoo to treat the animals. At the zoo, she might treat lions and tigers.", questions:[
            { q:"31. Dr. Cruz works...", opts:["at a large school","in a pet store","in a big hospital that treats sick people","in an animal hospital"], ans:3 },
            { q:"32. Dr. Cruz treats...", opts:["children","animals","medicine","other doctors"], ans:1 },
            { q:"33. When Dr. Cruz works at the zoo, she...", opts:["takes care of lions and other animals","paints the animal cages","feeds peanuts to the monkeys","sells tickets"], ans:0 },
            { q:"34. In this story, the word **treat** means...", opts:["to feel lucky and go fishing","to care for the sick","to throw or fling","to pull or flip"], ans:1 },
            { q:"35. This story is mostly about...", opts:["Fishing in the Lake","My Lucky Day","an animal doctor"], ans:2 }]},
        { id:"4", name:"4th Grade", ge:4.0, passage:"Alissa entered the race for beginning runners. She ran every day to develop her strength. She increased her speed and muscles. She felt prepared as she positioned herself on the starting line. When she heard the signal, she ran as quickly as she could. Alissa grinned as she sped across the finish line. She knew she hadn't won, but she was sure she had done her best.", questions:[
            { q:"36. Alissa was...", opts:["a winner","a beginner","always grinning","not prepared for the race"], ans:1 },
            { q:"37. What happened last?", opts:["Alissa positioned herself on the starting line","Alissa decided to enter the race","Alissa grinned as she crossed the finish line","Alissa developed her strength and speed"], ans:2 },
            { q:"38. Alissa ran every day because...", opts:["she wanted to be prepared to do her best","her coach told her to","she was a beginning runner","she knew she would be the winner"], ans:0 },
            { q:"39. In this story, the word **positioned** means...", opts:["practiced","got ready or got in place","developed strength and speed","crossed the finish line"], ans:1 },
            { q:"40. The main idea of this story is that Alissa...", opts:["did not win","increased her strength and muscles","positioned herself on the starting line","entered a race"], ans:3 }]},
        { id:"5", name:"5th Grade", ge:5.0, passage:"As Meg began her math project, she was interrupted by the telephone. Maria was calling to invite her to see a play that evening. When Meg glanced at her watch, she knew she had a tough choice to make. She explained her situation. She expressed her gratitude to Maria for calling her. Having to miss the play was a disappointment. But Meg felt good about her choice.", questions:[
            { q:"41. What kind of project was Meg working on?", opts:["science","math","history","art"], ans:1 },
            { q:"42. Why was Meg's work interrupted?", opts:["She went to the play","Her watch stopped","She received a telephone call","It was time for dinner"], ans:2 },
            { q:"43. Meg had a tough choice to make because...", opts:["she would have to express gratitude to Maria","she wanted to go to the play but needed to finish her math project","the telephone kept interrupting her work","she wanted to feel good about the choice she made"], ans:1 },
            { q:"44. In this story, the word **gratitude** means...", opts:["thanks","disappointment","positive","interrupt"], ans:0 },
            { q:"45. The main idea of this story is that Meg...", opts:["was having difficulty learning math","did not want to go to the play with Maria","made the right choice and felt good about it","and Maria never have time together"], ans:2 }]},
        { id:"6", name:"6th Grade", ge:6.0, passage:"Chang has an unusual job. He maintains the monument carved on Mount Rushmore. The massive monument is four faces of past presidents sculpted on the mountain. Chang does a great job repairing the cracks on these gigantic stone faces. If Chang feared heights, it would be hard to accomplish this task. Some repairs require that he be suspended from a rope three hundred feet above the ground.", questions:[
            { q:"46. What is Chang's job?", opts:["He is president of the United States","He carves faces on Mount Rushmore","He maintains the monument on Mount Rushmore","He is a mountain climber"], ans:2 },
            { q:"47. What happened first?", opts:["Chang had trouble accomplishing his task","Chang hung from a rope three hundred feet above the ground","Gigantic faces were carved on Mount Rushmore","Chang did a great job repairing the cracks"], ans:2 },
            { q:"48. The huge monument is...", opts:["at least three hundred feet high","sculpted faces of four past presidents","on Mount Rushmore","all of the above"], ans:3 },
            { q:"49. The word **massive** means...", opts:["made of granite","enormous","sculpted","none of the above"], ans:1 },
            { q:"50. The best title for this story would be...", opts:["A Gigantic Stone Face","Maintaining the Mount Rushmore Monument","Four Presidents","Chang Overcomes His Fear of Heights"], ans:1 }]},
        { id:"7", name:"7th Grade", ge:7.0, passage:"City motorists parked illegally at a 'Time Expired' meter were not cited this week. Some violators may have assumed the meter readers all went on a vacation. However, the real reason was the readers had exhausted their supply of ticket pads. You may have seen the readers writing. But they were not writing on ticket pads. They spent part of the week taking a survey of downtown parking needs. All will return to normal next week. Expect a citation if you let the 'Time Expired' sign pop up. A new supply of pink ticket pads arrived in the department today.", questions:[
            { q:"51. No parking tickets were written by the meter readers this week because...", opts:["the meter readers were on vacation","the meters needed to be repaired","the meter readers did not have ticket pads","the meter readers were surveying downtown parking needs"], ans:2 },
            { q:"52. Which happened first?", opts:["The meter readers were out of ticket pads","Downtown parking needs were surveyed","Motorists parked at 'Time Expired' meters were not ticketed","A new supply of ticket pads arrived"], ans:0 },
            { q:"53. Why can parking violators expect to be ticketed next week?", opts:["Meter readers have a new supply of ticket pads","The meters have been repaired","The survey of downtown parking needs has been completed","none of the above"], ans:0 },
            { q:"54. In this article, the word **illegally** means...", opts:["illness","forbidden by law","permitted by law","carelessly"], ans:1 },
            { q:"55. The main idea of this article is...", opts:["why meter readers will no longer write tickets","why illegal parking downtown has increased","downtown parking needs have been surveyed","what happened when meter readers ran out of ticket pads"], ans:3 }]},
        { id:"8", name:"8th Grade", ge:8.0, passage:"City Hall has been flooded with letters concerning dirty lots. City officials define dirty lots as those that are unkempt and covered with high weeds, brush, and dumped garbage. These sites present fire hazards and can harbor snakes and rats. City council recently passed a stricter dirty-lot ordinance, which allows city personnel to clean up these sites. Lot owners will be charged up to five hundred dollars for the service. Mayor Penny Malter said that lot owners will be given a thirty-day notice to clear their property. If an owner doesn't take action, the ordinance will be enforced.", questions:[
            { q:"56. City Hall has been flooded with...", opts:["water from a rainstorm","thirty-day notices to clean up dirty lots","letters concerning dirty lots","letters stating concern about the new ordinance"], ans:2 },
            { q:"57. A stricter ordinance was passed because...", opts:["owners were not paying the city for cleaning their lots","owners were not taking care of their property","owners were given a thirty-day notice","the ordinance was not being enforced"], ans:1 },
            { q:"58. What would happen last?", opts:["The owner will give a thirty-day notice","City personnel will clean the dirty lot","The owner will be charged for having city personnel clean the dirty lots","The ordinance will be enforced"], ans:3 },
            { q:"59. Employees is to personnel as laws is to...", opts:["hazards","administrators","property owners","ordinances"], ans:3 },
            { q:"60. The main idea of this article is...", opts:["dirty lots will be cleaned","dirty-lot owners promote passage of a stricter ordinance","all owners must pay to have their lots cleaned","flooding has become a hazard at City Hall"], ans:0 }]}
    ],
    math_comp: [
        { id:"1", name:"1st Grade", ge:1.0, questions:[
            { q:"4 + 1 =", opts:["3","5","6"], ans:1 },
            { q:"7 - 5 =", opts:["1","2","3"], ans:1 },
            { q:"13 + 4 =", opts:["16","17","18"], ans:1 },
            { q:"15 - 7 =", opts:["7","8","9"], ans:1 }]},
        { id:"2", name:"2nd Grade", ge:2.0, questions:[
            { q:"23 + 58 =", opts:["71","81","91"], ans:1 },
            { q:"63 - 47 =", opts:["16","26","36"], ans:0 },
            { q:"327 - 118 =", opts:["199","209","219"], ans:1 },
            { q:"327 + 492 =", opts:["719","819","919"], ans:1 }]},
        { id:"3", name:"3rd Grade", ge:3.0, questions:[
            { q:"83 + 62 + 451 =", opts:["496","596","696"], ans:1 },
            { q:"305 - 191 =", opts:["104","114","124"], ans:1 },
            { q:"8 × 6 =", opts:["42","48","54"], ans:1 },
            { q:"35 ÷ 7 =", opts:["4","5","6"], ans:1 }]},
        { id:"4", name:"4th Grade", ge:4.0, questions:[
            { q:"571 × 4 =", opts:["2,184","2,284","2,384"], ans:1 },
            { q:"569 ÷ 4 =", opts:["141 r 2","142 r 1","143"], ans:1 },
            { q:"3/8 + 1/4 =", opts:["4/12","5/8","1/2"], ans:1 },
            { q:"1/3 of 15 =", opts:["3","5","15"], ans:1 }]}
    ],
    math_wp: [
        { id:"1", name:"1st Grade", ge:1.0, questions:[
            { q:"Dan has 5 yellow cars. He has 3 red cars. How many cars does he have?", opts:["6 cars","8 cars","9 cars"], ans:1 },
            { q:"There are 9 birds in a tree. Five fly away. How many birds are left?", opts:["4 birds","5 birds","14 birds"], ans:0 }]},
        { id:"2", name:"2nd Grade", ge:2.0, questions:[
            { q:"Carl had 5 dimes in his pocket. He had 3 dimes in his hand. He gave May 2 dimes. How many dimes does he have left?", opts:["4 dimes","6 dimes","8 dimes"], ans:1 },
            { q:"Amy reads 25 minutes each day. She has read 14 minutes. How many more minutes does she need to read?", opts:["9 minutes","11 minutes","39 minutes"], ans:1 }]},
        { id:"3", name:"3rd Grade", ge:3.0, questions:[
            { q:"Sue has $25.00. She wants to buy a shirt that costs $14.00 and a gift that costs $15.00. How much more money does she need?", opts:["$3.00","$4.00","$5.00"], ans:1 },
            { q:"Tony had $17.00. He bought 3 baseball cards that cost $4.00 each. How much money did he have left?", opts:["$4.00","$5.00","$6.00"], ans:1 }]},
        { id:"4", name:"4th Grade", ge:4.0, questions:[
            { q:"Maria bought 3 T-shirts for $9.00 each. Then she bought a hairbrush for $4.50. She had $2.50 left. How much money did she have before she went shopping?", opts:["$32.00","$34.00","$36.00"], ans:1 },
            { q:"The class was divided into 4 teams. Each team had 5 players. The remaining class members—Ty, Keesha, and Sam—served as scorekeepers. How many students were in the class?", opts:["20 students","23 students","26 students"], ans:1 }]},
        { id:"5", name:"5th Grade", ge:5.0, questions:[
            { q:"It takes 40 minutes to get ready for school. One-half of this time is needed for eating breakfast. One-fourth of this time is needed for dressing. How many minutes are left for other things?", opts:["10 minutes","15 minutes","20 minutes"], ans:0 },
            { q:"Tom bought 3 pairs of socks and a shirt. The total cost was $21.00. The socks cost $2.50 for each pair. How much did the shirt cost?", opts:["$13.50","$14.50","$15.50"], ans:0 }]},
        { id:"6", name:"6th Grade", ge:6.0, questions:[
            { q:"Juan paid $25.75 on a loan. Then he borrowed $12.00. He now owes $19.80. How much did he owe before making the payment and borrowing the $12.00?", opts:["$33.55","$35.55","$37.55"], ans:0 },
            { q:"Nikki spent one-half of her money for a shirt. Then she spent one-half of what she had left on a gift. She has $7.00 left. How much money did she spend?", opts:["$21.00","$28.00","$35.00"], ans:0 }]},
        { id:"7", name:"7th Grade", ge:7.0, questions:[
            { q:"Jan wants to swim 1 day each week for 8 weeks. She can buy a season pass for $24.50 or pay $3.75 each time she swims. How much will she save by buying the season pass?", opts:["$5.50","$6.50","$7.50"], ans:0 },
            { q:"Each of 1,500 homes has at least 1 phone. One-half of the 1,500 homes have only 1 phone. Two-fifths have 2 phones. How many of the 1,500 homes have 3 or more phones?", opts:["150 homes","300 homes","450 homes"], ans:0 }]},
        { id:"8", name:"8th Grade", ge:8.0, questions:[
            { q:"Carl paid $1,500 cash as a down payment for his car. He now has to make payments of $424.50 for 36 months. How much will his car cost him?", opts:["$15,282.00","$16,782.00","$17,282.00"], ans:0 },
            { q:"If your dinner costs $11.60 and the restaurant adds a tip of 15%, what will the total cost be?", opts:["$13.34","$14.34","$15.34"], ans:0 }]}
    ],
    reading_vocab: [
        { id:"1", name:"1st Grade", ge:1.0, questions:[
            { q:"Which word does not belong?", opts:["white","five","yellow","blue","brown"], ans:1 },
            { q:"Which word does not belong?", opts:["dog","pig","book","cat","duck"], ans:2 }]},
        { id:"2", name:"2nd Grade", ge:2.0, questions:[
            { q:"Which word does not belong?", opts:["book","leg","foot","arm","hand"], ans:0 },
            { q:"Which word does not belong?", opts:["river","brook","heart","ocean","stream"], ans:2 }]},
        { id:"3", name:"3rd Grade", ge:3.0, questions:[
            { q:"Which word does not belong?", opts:["player","farmer","doctor","teacher","feather"], ans:4 },
            { q:"Which word does not belong?", opts:["rumble","howl","snow","groan","bang"], ans:2 }]},
        { id:"4", name:"4th Grade", ge:4.0, questions:[
            { q:"Which word does not belong?", opts:["reject","treat","encourage","support","comfort"], ans:0 },
            { q:"Which word does not belong?", opts:["anchor","release","clamp","fasten","attach"], ans:1 }]},
        { id:"5", name:"5th Grade", ge:5.0, questions:[
            { q:"Which word does not belong?", opts:["editor","author","minister","daughter","scientist"], ans:3 },
            { q:"Which word does not belong?", opts:["plentiful","abundant","shortage","fertile","fruitful"], ans:2 }]},
        { id:"6", name:"6th Grade", ge:6.0, questions:[
            { q:"Which word does not belong?", opts:["barbecue","biscuit","raisins","chemical","dough"], ans:3 },
            { q:"Which word does not belong?", opts:["conquer","shelter","protect","preserve","rescue"], ans:0 }]},
        { id:"7", name:"7th Grade", ge:7.0, questions:[
            { q:"Which word does not belong?", opts:["desist","cease","disengage","accelerate","discontinue"], ans:3 },
            { q:"Which word does not belong?", opts:["crater","obstacle","ravine","gorge","cavern"], ans:1 }]},
        { id:"8", name:"8th Grade", ge:8.0, questions:[
            { q:"Which word does not belong?", opts:["chemist","architect","astronaut","navigator","amateur"], ans:4 },
            { q:"Which word does not belong?", opts:["advance","achieve","enhance","letter","prosper"], ans:3 }]}
    ],
    listening_comp: [
        { id:"1_upper", name:"1st (Upper)", ge:1.5, audio:"audio/listening_1_upper.mp3", questions:[
            { q:"6. Where does Marta live?", opts:["on a farm","in a big city","at the beach"], ans:0 },
            { q:"7. What does Marta help with?", opts:["work on the farm","cooking dinner","cleaning the house"], ans:0 },
            { q:"8. Why does she get up early?", opts:["there is a lot of work","she has to go to school","she wants to watch the sunrise"], ans:0 },
            { q:"9. What is a farm?", opts:["a place where food is grown and animals live","a big building in the city","a store that sells toys"], ans:0 },
            { q:"10. A good name for this story would be...", opts:["Marta Helps on the Farm","Marta Goes to School","Marta Plays with Friends"], ans:0 }]},
        { id:"2_lower", name:"2nd (Lower)", ge:2.0, audio:"audio/listening_2_lower.mp3", questions:[
            { q:"11. Why did Lee play in his room all morning?", opts:["because it was raining and he was sad","because he was sick","because he didn't like his friends"], ans:0 },
            { q:"12. What happened after Lee's mother and father called him into the kitchen?", opts:["he saw all his friends","he ate dinner","he went to bed"], ans:0 },
            { q:"13. Why did Lee's friends yell 'Surprise!'?", opts:["it was a surprise birthday party","they were playing a game","they were scared"], ans:0 },
            { q:"14. What is a kitchen?", opts:["the room where people cook","the room where people sleep","the room where people watch TV"], ans:0 },
            { q:"15. A good name for this story would be...", opts:["Lee's Surprise Birthday Party","Lee Plays in the Rain","Lee's Sad Day"], ans:0 }]},
        { id:"2_upper", name:"2nd (Upper)", ge:2.5, audio:"audio/listening_2_upper.mp3", questions:[
            { q:"16. How did Jake try to get across the stream?", opts:["by jumping","by swimming","by walking on a bridge"], ans:0 },
            { q:"17. What happened when Jake tried to jump across the stream?", opts:["he fell into the stream","he made it across","he turned back"], ans:0 },
            { q:"18. What happened after Jake started to get up?", opts:["he slipped","he ran away","he called for help"], ans:0 },
            { q:"19. What is a stream?", opts:["a brook or small river","a big ocean","a mountain"], ans:0 },
            { q:"20. A good name for this story would be...", opts:["Jake Tries to Cross a Stream","Jake Goes Swimming","Jake Plays in the Woods"], ans:0 }]},
        { id:"3_lower", name:"3rd (Lower)", ge:3.0, audio:"audio/listening_3_lower.mp3", questions:[
            { q:"21. What does Mike want to do?", opts:["play on the football team","be the head coach","quit sports"], ans:0 },
            { q:"22. Why is Mike in a tough position?", opts:["his dad is the head coach and doesn't play favorites","he doesn't like football","his dad won't let him play"], ans:0 },
            { q:"23. Who will decide when Mike is ready to play on the team?", opts:["the assistant coach","Mike's dad","Mike himself"], ans:0 },
            { q:"24. What does assistant mean?", opts:["a helper or someone who assists","the main leader","a referee"], ans:0 },
            { q:"25. A good name for this story would be...", opts:["Dad Won't Favor Son","Mike Plays Football","The Head Coach"], ans:0 }]},
        { id:"3_upper", name:"3rd (Upper)", ge:3.5, audio:"audio/listening_3_upper.mp3", questions:[
            { q:"26. What had been placed on the lawn?", opts:["a 'For Sale' sign","a big tree","a new car"], ans:0 },
            { q:"27. How did Christy feel?", opts:["miserable and left out","happy and excited","angry and mad"], ans:0 },
            { q:"28. What did Christy wonder about?", opts:["her new school","her new house","her new friends' names"], ans:0 },
            { q:"29. What does glance mean?", opts:["a quick look","a long stare","a loud shout"], ans:0 },
            { q:"30. A good name for this story would be...", opts:["Christy Doesn't Want to Move","Christy Loves Her House","The Big Lawn"], ans:0 }]},
        { id:"4", name:"4th Grade", ge:4.0, audio:"audio/listening_4.mp3", questions:[
            { q:"31. Where was Maria?", opts:["on an airplane","in a car","on a train"], ans:0 },
            { q:"32. Why did the pilot ask the passengers to fasten their seat belts?", opts:["the plane was about to land","there was turbulence","it was time for lunch"], ans:0 },
            { q:"33. What were two reasons Maria was pleased with the flight?", opts:["she enjoyed lunch and the flight was smooth","the food was bad and the flight was bumpy","she was scared and tired"], ans:0 },
            { q:"34. What does runway mean?", opts:["where a plane lands","a road for cars","a path in the woods"], ans:0 },
            { q:"35. A good name for this story would be...", opts:["Maria's First Airplane Ride","Maria Goes to School","Maria Eats Lunch"], ans:0 }]},
        { id:"5", name:"5th Grade", ge:5.0, audio:"audio/listening_5.mp3", questions:[
            { q:"36. What instrument did Brian enjoy playing last year?", opts:["the piano","the trumpet","the guitar"], ans:0 },
            { q:"37. How does Brian feel about the piano this year?", opts:["bored and not interested","excited and happy","tired and sleepy"], ans:0 },
            { q:"38. What does Brian want to do so that he can take trumpet lessons?", opts:["earn some money","ask for a loan","sell his piano"], ans:0 },
            { q:"39. What does attitude mean?", opts:["a way of thinking about something","a type of song","a musical instrument"], ans:0 },
            { q:"40. What is the main idea of this story?", opts:["Brian wants to play a new instrument","Brian loves the piano","Brian's parents are rich"], ans:0 }]},
        { id:"6", name:"6th Grade", ge:6.0, audio:"audio/listening_6.mp3", questions:[
            { q:"41. Where was the leader taking the group?", opts:["on a journey or hike in the desert","to the beach","to the mountains"], ans:0 },
            { q:"42. Why should clothing cover most of the body for this desert hike?", opts:["to prevent skin from being exposed to the sun","to stay warm","to look professional"], ans:0 },
            { q:"43. Why should the clothing be light in color?", opts:["light colors reflect the sun's rays","dark colors look better","light colors are cheaper"], ans:0 },
            { q:"44. What does experienced mean?", opts:["that you have done something before","that you are new","that you are scared"], ans:0 },
            { q:"45. What is the main idea of this story?", opts:["how to dress properly for a hike in the desert","how to cook in the desert","how to find water in the desert"], ans:0 }]},
        { id:"7", name:"7th Grade", ge:7.0, audio:"audio/listening_7.mp3", questions:[
            { q:"46. How many miles will the footraces be?", opts:["three miles and six miles","five miles and ten miles","one mile and two miles"], ans:0 },
            { q:"47. Who is invited to participate in the races?", opts:["all citizens ages eight to eighty who are in good health","only firefighters","only children"], ans:0 },
            { q:"48. Why are people asked to come to the footraces?", opts:["to show their support for the fire department","to win a prize","to get free food"], ans:0 },
            { q:"49. What does sponsor mean?", opts:["the person or organization that plans and organizes an event","a person who watches","a person who competes"], ans:0 },
            { q:"50. What is the main idea of this article?", opts:["to give the details of the annual Firefighter's Footraces","to advertise a new store","to announce a school event"], ans:0 }]},
        { id:"8", name:"8th Grade", ge:8.0, audio:"audio/listening_8.mp3", questions:[
            { q:"51. Why are plans and ticket sales under way?", opts:["there's going to be a talent show","there's a football game","there's a concert"], ans:0 },
            { q:"52. What group will provide musical accompaniment for the performers?", opts:["the school orchestra","a rock band","a jazz group"], ans:0 },
            { q:"53. How will the money from ticket sales be used?", opts:["to purchase food and clothing for the homeless","to pay the performers","to buy new instruments"], ans:0 },
            { q:"54. What does the word proceeds mean?", opts:["money or profits from sales","the people who attend","the tickets themselves"], ans:0 },
            { q:"55. What is the main idea of this article?", opts:["high-school students want people to come to their talent show to earn money for the homeless","the school is closing","the orchestra is disbanding"], ans:0 }]},
        { id:"9", name:"9th Grade", ge:9.0, audio:"audio/listening_9.mp3", questions:[
            { q:"56. In what two ways has putting more officers on traffic patrol paid off?", opts:["traffic accidents have decreased and fines have added money to the city treasury","more people are speeding and accidents increased","officers are tired and citizens are angry"], ans:0 },
            { q:"57. Where had the officers working overtime been assigned to patrol?", opts:["where citizens had complained about speeders","at the library","at the high school"], ans:0 },
            { q:"58. Why did the police chief think violators had decreased their speed?", opts:["violators became aware there were more officers patrolling","the speed limit changed","the roads were closed"], ans:0 },
            { q:"59. What does violators mean?", opts:["people who break or do not obey the law","people who follow the law","police officers"], ans:0 },
            { q:"60. What is the main idea of this story?", opts:["the police chief thinks having more officers on patrol has paid off in two ways","the city is going bankrupt","citizens are unhappy with police"], ans:0 }]}
    ],
    listening_vocab: []
};

// SCRAMBLE PASS: shuffles every question's options once per page load and
// re-tracks the correct index so answer positions are never predictable.
// Guard: the correct position never repeats on two consecutive questions in a level.
function scrambleDiagDB() {
    var keys = Object.keys(DB_DIAG);
    for (var k = 0; k < keys.length; k++) {
        var levels = DB_DIAG[keys[k]];
        for (var i = 0; i < levels.length; i++) {
            var qs = levels[i].questions;
            var prevAns = -1;
            for (var j = 0; j < qs.length; j++) {
                var q = qs[j];
                var ci = q.ans;
                for (var a = q.opts.length - 1; a > 0; a--) {
                    var b = Math.floor(Math.random() * (a + 1));
                    var t = q.opts[a]; q.opts[a] = q.opts[b]; q.opts[b] = t;
                    if (ci === a) ci = b; else if (ci === b) ci = a;
                }
                var guard = 0;
                while (ci === prevAns && q.opts.length > 1 && guard < 6) {
                    var other = Math.floor(Math.random() * (q.opts.length - 1));
                    if (other >= ci) other++;
                    var t2 = q.opts[ci]; q.opts[ci] = q.opts[other]; q.opts[other] = t2;
                    ci = other;
                    guard++;
                }
                q.ans = ci;
                prevAns = ci;
            }
        }
    }
}
scrambleDiagDB();
