// js/20b-adaptive-data-formb.js
// Form B: Parallel diagnostic bank, matched difficulty to Form A.
// Same GE ladder, same question counts, zero topic overlap.
// Loaded after 20-adaptive-data.js. No backslash escapes.

var DB_DIAG_FORM_B = {
    reading_comp: [
        { id:"2_lower_b", name:"2nd (Lower)", ge:2.0, passage:"Tom wanted to build a birdhouse. He asked his dad for help. His dad showed him how to measure the wood. Tom used a saw to cut the pieces. He nailed them together carefully. When he finished, he painted it blue. Tom hung the birdhouse in the backyard. A robin moved in the next day.", questions:[
            { q:"16. What did Tom want to build?", opts:["a treehouse","a birdhouse","a doghouse"], ans:1 },
            { q:"17. What happened first?", opts:["Tom painted it blue","Tom asked his dad for help","A robin moved in"], ans:1 },
            { q:"18. Why did Tom ask his dad for help?", opts:["to learn how to measure and cut","to buy the paint","to hang it up"], ans:0 },
            { q:"19. To measure something means to...", opts:["paint it","find out how big it is","break it"], ans:1 },
            { q:"20. A good title for this story would be...", opts:["Tom Builds a Birdhouse","Painting the Backyard","A Robin Needs a Home"], ans:0 }]},
        { id:"2_upper_b", name:"2nd (Upper)", ge:2.5, passage:"Lily went to the beach with her family. She brought a bucket and a shovel. She started to dig a hole near the water. Her brother helped her make it deeper. Soon they found a shiny shell buried in the sand. Lily washed it in the waves. She put the shell in her bucket to take home.", questions:[
            { q:"21. Where was Lily?", opts:["at the park","at the beach","in her backyard"], ans:1 },
            { q:"22. What happened first?", opts:["Lily found a shell","Lily brought a bucket and shovel","Lily washed the shell"], ans:1 },
            { q:"23. What did Lily find in the sand?", opts:["a crab","a coin","a shell"], ans:2 },
            { q:"24. A shovel is something you use to...", opts:["dig","swim","climb"], ans:0 },
            { q:"25. A good title for this story would be...", opts:["A Day at the Beach","Lily Finds a Shell","Building Sand Castles"], ans:0 }]},
        { id:"3_lower_b", name:"3rd (Lower)", ge:3.0, passage:"Marcus planted sunflower seeds in his garden. He watered them every morning. After two weeks, tiny green shoots appeared. Marcus kept watering and pulling weeds. By summer, the sunflowers were taller than his father. Each flower had a big yellow face that followed the sun across the sky.", questions:[
            { q:"26. What did Marcus plant?", opts:["tomatoes","sunflowers","roses"], ans:1 },
            { q:"27. What happened first?", opts:["Tiny green shoots appeared","Marcus planted seeds","The flowers grew tall"], ans:1 },
            { q:"28. Why did Marcus pull weeds?", opts:["to help the sunflowers grow better","to make the garden look nice","because his father asked him to"], ans:0 },
            { q:"29. In this story, the word **shoots** means...", opts:["young plants just coming up","seeds in a packet","flowers that are blooming"], ans:0 },
            { q:"30. A good title for this story would be...", opts:["Marcus Grows Sunflowers","Weeding the Garden","Following the Sun"], ans:0 }]},
        { id:"3_upper_b", name:"3rd (Upper)", ge:3.5, passage:"Rosa is a librarian at the town library. She helps people find books they will enjoy. Some visitors need help with research for school. Others want stories to read for fun. Rosa also reads aloud to children every Saturday morning. She picks books with great pictures and exciting adventures.", questions:[
            { q:"31. Rosa works...", opts:["at a school","at a library","at a bookstore","at a museum"], ans:1 },
            { q:"32. Rosa helps people...", opts:["buy groceries","find books they will enjoy","fix their computers","learn to cook"], ans:1 },
            { q:"33. When does Rosa read to children?", opts:["every weekday","every Friday night","every Saturday morning","every Sunday afternoon"], ans:2 },
            { q:"34. In this story, the word **research** means...", opts:["looking for information on a topic","buying new books","writing stories"], ans:0 },
            { q:"35. This story is mostly about...", opts:["a librarian who helps people","children who like stories","books with great pictures"], ans:0 }]},
        { id:"4_b", name:"4th Grade", ge:4.0, passage:"Diego joined the school recycling club. Every week, he collected paper and plastic from classrooms. He sorted the materials into different bins. Diego also made posters to teach other students about recycling. By the end of the year, the school had recycled over two thousand pounds of waste.", questions:[
            { q:"36. Diego was...", opts:["the club president","a member of the recycling club","a teacher","not interested in recycling"], ans:1 },
            { q:"37. What happened last?", opts:["Diego joined the club","Diego made posters","The school recycled over two thousand pounds"], ans:2 },
            { q:"38. Diego made posters because...", opts:["he wanted to teach other students about recycling","his teacher told him to","he needed an art project","the bins were empty"], ans:0 },
            { q:"39. In this story, the word **sorted** means...", opts:["threw away","organized into groups","collected from classrooms","counted carefully"], ans:1 },
            { q:"40. The main idea of this story is that Diego...", opts:["liked making posters","helped his school recycle a lot of waste","collected paper and plastic","joined a club"], ans:1 }]},
        { id:"5_b", name:"5th Grade", ge:5.0, passage:"When Priya finished her science project, she realized she had made a mistake. Her experiment did not work the way she expected. Instead of starting over, she wrote about what went wrong and what she learned. Her teacher praised her honesty. Priya received the highest grade in the class for her thoughtful analysis.", questions:[
            { q:"41. What kind of project did Priya finish?", opts:["art","history","science","math"], ans:2 },
            { q:"42. Why was Priya worried?", opts:["She forgot to do it","Her experiment did not work as expected","She lost her materials","Her partner quit"], ans:1 },
            { q:"43. Priya received the highest grade because...", opts:["her experiment worked perfectly","she wrote thoughtfully about what went wrong and what she learned","she started over and tried again","her teacher liked her"], ans:1 },
            { q:"44. In this story, the word **analysis** means...", opts:["a careful look at something to understand it","a science experiment","a mistake in an experiment","a high grade"], ans:0 },
            { q:"45. The main idea of this story is that Priya...", opts:["made a mistake on her project","learned that being honest about mistakes can lead to success","received the highest grade","did not want to start over"], ans:1 }]},
        { id:"6_b", name:"6th Grade", ge:6.0, passage:"Kenji volunteers at the animal shelter every Saturday. He walks dogs, feeds cats, and cleans cages. The shelter is always full of animals looking for homes. Kenji takes photos of each animal and posts them online. Thanks to his efforts, thirty animals found new families last month alone.", questions:[
            { q:"46. What is Kenji's volunteer job?", opts:["He works at a pet store","He volunteers at an animal shelter","He trains service dogs","He is a veterinarian"], ans:1 },
            { q:"47. What happened first?", opts:["Thirty animals found homes","Kenji took photos of animals","Kenji started volunteering at the shelter"], ans:2 },
            { q:"48. The animals at the shelter are...", opts:["all sick","looking for homes","owned by the shelter staff","trained to do tricks"], ans:1 },
            { q:"49. The word **efforts** means...", opts:["hard work and attempts","photographs","animals","cages"], ans:0 },
            { q:"50. The best title for this story would be...", opts:["Kenji's Saturday Job","Helping Animals Find Homes","Thirty Animals in One Month","Working at the Shelter"], ans:1 }]},
        { id:"7_b", name:"7th Grade", ge:7.0, passage:"The community garden had been abandoned for five years. Weeds grew taller than the fences, and the soil was hard and dry. A group of neighbors decided to bring it back to life. They spent three weekends clearing debris, tilling the soil, and building new raised beds. By summer, the garden was producing vegetables for twenty families. The city awarded the group a community service prize.", questions:[
            { q:"51. The garden was abandoned because...", opts:["the city closed it","no one had tended it for five years","it was too expensive to maintain","a storm destroyed it"], ans:1 },
            { q:"52. Which happened first?", opts:["The garden produced vegetables","Neighbors cleared debris and tilled soil","The city awarded a prize","The garden was abandoned"], ans:3 },
            { q:"53. Why did the neighbors receive a prize?", opts:["They built new fences","They restored the garden and helped feed families","They donated money","They planted flowers"], ans:1 },
            { q:"54. In this article, the word **abandoned** means...", opts:["left unused and uncared for","destroyed completely","renewed and fixed","purchased recently"], ans:0 },
            { q:"55. The main idea of this article is...", opts:["why community gardens are important","how neighbors restored an abandoned garden and helped their community","why the city gives prizes","what vegetables grow best in summer"], ans:1 }]},
        { id:"8_b", name:"8th Grade", ge:8.0, passage:"The school board announced budget cuts that would eliminate the music program entirely. Students organized a petition and gathered over three thousand signatures. They presented data showing that music students scored higher on standardized tests and had better attendance. After reviewing the evidence, the board restored the program and found savings elsewhere. The students learned that civic engagement can create real change.", questions:[
            { q:"56. The school board planned to...", opts:["increase the music budget","eliminate the music program","hire more music teachers","build a new auditorium"], ans:1 },
            { q:"57. Students responded by...", opts:["quitting school","organizing a petition and gathering signatures","protesting outside the school","writing letters to newspapers"], ans:1 },
            { q:"58. What would happen last?", opts:["Students gathered signatures","The board reviewed evidence","The music program was eliminated","The board restored the program"], ans:3 },
            { q:"59. Data is to evidence as petition is to...", opts:["signatures","protest","budget","engagement"], ans:0 },
            { q:"60. The main idea of this article is...", opts:["music programs are expensive","students used evidence and civic action to save their music program","school boards always cut budgets","standardized tests are important"], ans:1 }]}
    ],
    math_comp: [
        { id:"1_b", name:"1st Grade", ge:1.0, questions:[
            { q:"3 + 4 =", opts:["6","7","8"], ans:1 },
            { q:"9 - 3 =", opts:["5","6","7"], ans:1 },
            { q:"12 + 5 =", opts:["16","17","18"], ans:1 },
            { q:"14 - 6 =", opts:["7","8","9"], ans:1 }]},
        { id:"2_b", name:"2nd Grade", ge:2.0, questions:[
            { q:"47 + 36 =", opts:["73","83","93"], ans:1 },
            { q:"82 - 54 =", opts:["28","38","48"], ans:0 },
            { q:"415 - 238 =", opts:["167","177","187"], ans:1 },
            { q:"284 + 537 =", opts:["721","821","921"], ans:1 }]},
        { id:"3_b", name:"3rd Grade", ge:3.0, questions:[
            { q:"67 + 84 + 392 =", opts:["443","543","643"], ans:1 },
            { q:"503 - 276 =", opts:["217","227","237"], ans:1 },
            { q:"7 × 8 =", opts:["54","56","58"], ans:1 },
            { q:"42 ÷ 6 =", opts:["6","7","8"], ans:1 }]},
        { id:"4_b", name:"4th Grade", ge:4.0, questions:[
            { q:"483 × 6 =", opts:["2,798","2,898","2,998"], ans:1 },
            { q:"725 ÷ 5 =", opts:["135","145","155"], ans:1 },
            { q:"2/5 + 1/5 =", opts:["3/10","3/5","2/5"], ans:1 },
            { q:"1/4 of 20 =", opts:["4","5","6"], ans:1 }]}
    ],
    math_wp: [
        { id:"1_b", name:"1st Grade", ge:1.0, questions:[
            { q:"Sara has 6 red apples. She has 4 green apples. How many apples does she have?", opts:["8 apples","10 apples","12 apples"], ans:1 },
            { q:"There are 12 fish in a tank. Three swim away. How many fish are left?", opts:["8 fish","9 fish","15 fish"], ans:1 }]},
        { id:"2_b", name:"2nd Grade", ge:2.0, questions:[
            { q:"Jen had 7 quarters in her jar. She found 4 more. She gave her sister 3. How many quarters does she have now?", opts:["6 quarters","8 quarters","10 quarters"], ans:1 },
            { q:"Ben reads 30 minutes each night. He has read 18 minutes tonight. How many more minutes does he need?", opts:["10 minutes","12 minutes","48 minutes"], ans:1 }]},
        { id:"3_b", name:"3rd Grade", ge:3.0, questions:[
            { q:"Lisa has $30.00. She wants to buy a book for $12.00 and a toy for $22.00. How much more money does she need?", opts:["$3.00","$4.00","$5.00"], ans:1 },
            { q:"Mark had $20.00. He bought 4 notebooks that cost $3.00 each. How much money did he have left?", opts:["$6.00","$7.00","$8.00"], ans:2 }]},
        { id:"4_b", name:"4th Grade", ge:4.0, questions:[
            { q:"Anna bought 4 shirts for $12.00 each. Then she bought shoes for $18.00. She had $10.00 left. How much money did she have before shopping?", opts:["$66.00","$76.00","$86.00"], ans:1 },
            { q:"The class split into 5 groups. Each group had 6 students. Three extra students joined as helpers. How many students total?", opts:["30 students","33 students","36 students"], ans:1 }]},
        { id:"5_b", name:"5th Grade", ge:5.0, questions:[
            { q:"It takes 60 minutes to get ready. One-third of this time is for breakfast. One-fourth is for getting dressed. How many minutes are left?", opts:["20 minutes","25 minutes","30 minutes"], ans:1 },
            { q:"Emma bought 4 pairs of socks and a hat. Total cost was $26.00. Socks cost $3.00 per pair. How much was the hat?", opts:["$12.00","$13.00","$14.00"], ans:3 }]},
        { id:"6_b", name:"6th Grade", ge:6.0, questions:[
            { q:"Alex paid $32.50 on a loan. Then he borrowed $15.00. He now owes $24.75. How much did he owe before the payment and new loan?", opts:["$42.25","$44.25","$46.25"], ans:0 },
            { q:"Zoe spent one-third of her money on lunch. Then she spent one-third of what was left on a drink. She has $12.00 left. How much did she spend total?", opts:["$18.00","$24.00","$30.00"], ans:1 }]},
        { id:"7_b", name:"7th Grade", ge:7.0, questions:[
            { q:"Sam wants to bowl 1 day each week for 10 weeks. He can buy a pass for $35.00 or pay $4.50 each time. How much will he save with the pass?", opts:["$8.00","$9.00","$10.00"], ans:3 },
            { q:"Each of 2,000 homes has at least 1 car. One-half have only 1 car. One-fourth have 2 cars. How many have 3 or more cars?", opts:["250 homes","500 homes","750 homes"], ans:2 }]},
        { id:"8_b", name:"8th Grade", ge:8.0, questions:[
            { q:"Maria paid $2,000 down for her car. She now pays $385.25 for 48 months. How much will her car cost?", opts:["$18,492.00","$20,492.00","$22,492.00"], ans:2 },
            { q:"If your meal costs $14.80 and you add a 20% tip, what is the total?", opts:["$16.76","$17.76","$18.76"], ans:1 }]}
    ],
    reading_vocab: [
        { id:"1_b", name:"1st Grade", ge:1.0, questions:[
            { q:"Which word does not belong?", opts:["red","three","blue","green","pink"], ans:1 },
            { q:"Which word does not belong?", opts:["cat","dog","chair","bird","fish"], ans:2 }]},
        { id:"2_b", name:"2nd Grade", ge:2.0, questions:[
            { q:"Which word does not belong?", opts:["chair","head","hand","arm","foot"], ans:0 },
            { q:"Which word does not belong?", opts:["lake","pond","heart","river","ocean"], ans:2 }]},
        { id:"3_b", name:"3rd Grade", ge:3.0, questions:[
            { q:"Which word does not belong?", opts:["teacher","farmer","doctor","nurse","pencil"], ans:4 },
            { q:"Which word does not belong?", opts:["thunder","lightning","rain","whisper","storm"], ans:3 }]},
        { id:"4_b", name:"4th Grade", ge:4.0, questions:[
            { q:"Which word does not belong?", opts:["refuse","accept","agree","approve","consent"], ans:0 },
            { q:"Which word does not belong?", opts:["release","hold","grip","clutch","grasp"], ans:0 }]},
        { id:"5_b", name:"5th Grade", ge:5.0, questions:[
            { q:"Which word does not belong?", opts:["writer","author","poet","novelist","daughter"], ans:4 },
            { q:"Which word does not belong?", opts:["abundant","plentiful","scarce","ample","copious"], ans:2 }]},
        { id:"6_b", name:"6th Grade", ge:6.0, questions:[
            { q:"Which word does not belong?", opts:["bread","pasta","cereal","vitamin","rice"], ans:3 },
            { q:"Which word does not belong?", opts:["destroy","shelter","protect","defend","guard"], ans:0 }]},
        { id:"7_b", name:"7th Grade", ge:7.0, questions:[
            { q:"Which word does not belong?", opts:["stop","cease","halt","accelerate","pause"], ans:3 },
            { q:"Which word does not belong?", opts:["valley","obstacle","mountain","hill","plateau"], ans:1 }]},
        { id:"8_b", name:"8th Grade", ge:8.0, questions:[
            { q:"Which word does not belong?", opts:["biologist","architect","astronaut","navigator","amateur"], ans:4 },
            { q:"Which word does not belong?", opts:["advance","achieve","improve","letter","succeed"], ans:3 }]}
    ],
    listening_comp: [
        { id:"1_upper_b", name:"1st (Upper)", ge:1.5, audio:"audio/listening_1_upper_b.mp3", questions:[
            { q:"6. Where does Carlos live?", opts:["on a farm","in a small town","at the beach"], ans:1 },
            { q:"7. What does Carlos help with?", opts:["feeding the chickens","raking leaves","washing dishes"], ans:1 },
            { q:"8. Why does he get up early?", opts:["he has to catch the bus","there are many chores","he wants to play outside"], ans:1 },
            { q:"9. What is a town?", opts:["a small community with houses and stores","a big city with tall buildings","a place where only farmers live"], ans:0 },
            { q:"10. A good name for this story would be...", opts:["Carlos Helps in His Town","Carlos Goes to School","Carlos Plays with Friends"], ans:0 }]},
        { id:"2_lower_b", name:"2nd (Lower)", ge:2.0, audio:"audio/listening_2_lower_b.mp3", questions:[
            { q:"11. Why did Sam stay inside all afternoon?", opts:["because it was snowing and too cold","because he was tired","because he did not like his friends"], ans:0 },
            { q:"12. What happened after Sam's mom called him to the living room?", opts:["he saw a big cake","he ate dinner","he went to bed"], ans:0 },
            { q:"13. Why did Sam's family yell 'Happy Birthday!'?", opts:["it was his birthday party","they were playing a game","they were surprised"], ans:0 },
            { q:"14. What is a living room?", opts:["the room where families relax together","the room where people sleep","the room where people cook"], ans:0 },
            { q:"15. A good name for this story would be...", opts:["Sam's Birthday Surprise","Sam Plays in the Snow","Sam's Tired Day"], ans:0 }]},
        { id:"2_upper_b", name:"2nd (Upper)", ge:2.5, audio:"audio/listening_2_upper_b.mp3", questions:[
            { q:"16. How did Maya try to cross the creek?", opts:["by walking on stepping stones","by swimming","by jumping over"], ans:0 },
            { q:"17. What happened when Maya stepped on the stones?", opts:["she made it across","she slipped and got wet","she turned back"], ans:1 },
            { q:"18. What happened after Maya got out of the water?", opts:["she ran home","she dried off in the sun","she called for help"], ans:1 },
            { q:"19. What is a creek?", opts:["a small stream of water","a big river","a lake"], ans:0 },
            { q:"20. A good name for this story would be...", opts:["Maya Crosses the Creek","Maya Goes Swimming","Maya Plays Outside"], ans:0 }]},
        { id:"3_lower_b", name:"3rd (Lower)", ge:3.0, audio:"audio/listening_3_lower_b.mp3", questions:[
            { q:"21. What does Jason want to do?", opts:["join the soccer team","be the team captain","quit playing sports"], ans:0 },
            { q:"22. Why is Jason in a difficult spot?", opts:["his uncle is the coach and treats everyone fairly","he does not like soccer","his uncle will not let him play"], ans:0 },
            { q:"23. Who decides when Jason can play?", opts:["the assistant coach","Jason's uncle","Jason himself"], ans:1 },
            { q:"24. What does difficult mean?", opts:["hard or not easy","simple or easy","fun and exciting"], ans:0 },
            { q:"25. A good name for this story would be...", opts:["Uncle Won't Show Favoritism","Jason Plays Soccer","The Team Captain"], ans:0 }]},
        { id:"3_upper_b", name:"3rd (Upper)", ge:3.5, audio:"audio/listening_3_upper_b.mp3", questions:[
            { q:"26. What was on the front porch?", opts:["a 'Welcome' mat","a package","a new bike"], ans:1 },
            { q:"27. How did Emma feel?", opts:["excited and curious","sad and lonely","angry and frustrated"], ans:0 },
            { q:"28. What did Emma wonder about?", opts:["who sent the package","what was inside","when it arrived"], ans:1 },
            { q:"29. What does curious mean?", opts:["wanting to know more","feeling tired","being scared"], ans:0 },
            { q:"30. A good name for this story would be...", opts:["Emma Gets a Surprise Package","Emma Loves Her House","The Front Porch"], ans:0 }]},
        { id:"4_b", name:"4th Grade", ge:4.0, audio:"audio/listening_4_b.mp3", questions:[
            { q:"31. Where was Jamal?", opts:["on a bus","in a car","on a train"], ans:2 },
            { q:"32. Why did the conductor ask passengers to stay seated?", opts:["the train was about to stop","there was a delay","it was time for lunch"], ans:0 },
            { q:"33. What were two things Jamal enjoyed about the trip?", opts:["the scenery and the smooth ride","the food was bad and the train was bumpy","he was scared and tired"], ans:0 },
            { q:"34. What does scenery mean?", opts:["the view outside","the train tracks","the other passengers"], ans:0 },
            { q:"35. A good name for this story would be...", opts:["Jamal's Train Ride","Jamal Goes to School","Jamal Eats Lunch"], ans:0 }]},
        { id:"5_b", name:"5th Grade", ge:5.0, audio:"audio/listening_5_b.mp3", questions:[
            { q:"36. What instrument did Nicole enjoy playing last year?", opts:["the violin","the drums","the flute"], ans:2 },
            { q:"37. How does Nicole feel about the flute this year?", opts:["bored and ready for something new","excited and happy","tired and sleepy"], ans:0 },
            { q:"38. What does Nicole want to do so she can take drum lessons?", opts:["earn some money","ask for a loan","sell her flute"], ans:0 },
            { q:"39. What does perspective mean?", opts:["a way of looking at something","a type of song","a musical instrument"], ans:0 },
            { q:"40. What is the main idea of this story?", opts:["Nicole wants to try a new instrument","Nicole loves the flute","Nicole's parents are musicians"], ans:0 }]},
        { id:"6_b", name:"6th Grade", ge:6.0, audio:"audio/listening_6_b.mp3", questions:[
            { q:"41. Where was the guide taking the group?", opts:["on a nature walk through the forest","to the beach","to the mountains"], ans:0 },
            { q:"42. Why should hikers wear sturdy shoes?", opts:["to protect feet from rocks and roots","to stay warm","to look professional"], ans:0 },
            { q:"43. Why should hikers bring water?", opts:["to stay hydrated on the trail","to wash their hands","to feed the animals"], ans:0 },
            { q:"44. What does prepared mean?", opts:["ready and equipped","that you are new","that you are scared"], ans:0 },
            { q:"45. What is the main idea of this story?", opts:["how to get ready for a forest hike","how to cook outside","how to find trails"], ans:0 }]},
        { id:"7_b", name:"7th Grade", ge:7.0, audio:"audio/listening_7_b.mp3", questions:[
            { q:"46. How long will the bike rides be?", opts:["five miles and fifteen miles","ten miles and twenty-five miles","two miles and four miles"], ans:1 },
            { q:"47. Who can join the bike rides?", opts:["all community members ages ten and up who are healthy","only police officers","only children"], ans:0 },
            { q:"48. Why are people asked to participate?", opts:["to support the police department's fitness program","to win a prize","to get free food"], ans:0 },
            { q:"49. What does organize mean?", opts:["to plan and arrange an event","to watch something","to compete in something"], ans:0 },
            { q:"50. What is the main idea of this article?", opts:["to announce the Police Department's Community Bike Rides","to advertise a bike shop","to promote a school event"], ans:0 }]},
        { id:"8_b", name:"8th Grade", ge:8.0, audio:"audio/listening_8_b.mp3", questions:[
            { q:"51. Why are plans and ticket sales happening?", opts:["there is a school play","there is a basketball game","there is a concert"], ans:0 },
            { q:"52. What group will provide music for the actors?", opts:["the school band","a rock group","a jazz ensemble"], ans:0 },
            { q:"53. How will ticket money be used?", opts:["to buy supplies for the animal shelter","to pay the actors","to buy new costumes"], ans:0 },
            { q:"54. What does revenue mean?", opts:["money earned from sales","the people who attend","the tickets themselves"], ans:0 },
            { q:"55. What is the main idea of this article?", opts:["students are putting on a play to raise money for the animal shelter","the school is closing","the band is breaking up"], ans:0 }]},
        { id:"9_b", name:"9th Grade", ge:9.0, audio:"audio/listening_9_b.mp3", questions:[
            { q:"56. In what two ways has adding more crossing guards helped?", opts:["fewer accidents near schools and kids feel safer walking","more people are jaywalking and accidents increased","guards are tired and parents are upset"], ans:0 },
            { q:"57. Where were the new guards assigned to work?", opts:["near schools where parents had asked for help","at the library","at the high school parking lot"], ans:0 },
            { q:"58. Why did the principal think drivers were more careful?", opts:["drivers noticed the new guards and slowed down","the speed limit changed","the roads were closed"], ans:0 },
            { q:"59. What does pedestrians mean?", opts:["people walking on foot","people driving cars","police officers"], ans:0 },
            { q:"60. What is the main idea of this story?", opts:["the principal believes adding crossing guards has improved safety in two ways","the city is running out of money","parents are unhappy with schools"], ans:0 }]}
    ],
    listening_vocab: []
};

function scrambleDiagFormB() {
    var keys = Object.keys(DB_DIAG_FORM_B);
    for (var k = 0; k < keys.length; k++) {
        var levels = DB_DIAG_FORM_B[keys[k]];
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
scrambleDiagFormB();
