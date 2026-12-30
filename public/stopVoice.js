import {communityScript} from './communityStops.js';
import {guideId} from './campusChapters.js';
// Original English recordings for the in-game tour. Official panoramas stay separate.
export const scripts={
 ...communityScript,
 "vu1": "Look for the bronze statue on West End Avenue. That’s Cornelius Vanderbilt, welcoming visitors to campus since nineteen eighty-six.",
 "vu2": "Can you picture a gym class here? The Old Gym opened in eighteen eighty. Today, it’s where prospective students meet the admissions team.",
 "vu3": "Look across Alumni Lawn for the green umbrellas on the terrace. During Founders Walk, new students cross this very lawn.",
 "vu4": "See the old ginkgo by the entrance? The architects designed Ingram College around that tree. Students call this residence Bronson.",
 "vu5": "Look up at the clock tower on Kirkland Hall. In eighteen seventy-five, every classroom and lab at Vanderbilt fit inside this building.",
 "vu6": "Warren and Moore Colleges share the Kissam Center. Students meet here for lunch, then head to small seminars just a few steps away.",
 "vu7": "Here on Bishops Commons, look for a tree with a twisting trunk. It’s a catalpa, with heart-shaped leaves and little white flowers.",
 "vu8": "Welcome to Benson Hall, home to English and History. When the interior was renovated, builders used local materials and energy-efficient lighting.",
 "vu9": "Need a quiet place to read? Head up to the sixth floor of Central Library and look for the reading alcoves.",
 "vu10": "Stand on Magnolia Lawn and look down the long green space. Those rows of white oaks frame the path through the Peabody campus.",
 "vu11": "Under the dome of the Wyatt Center, you’ll find a grand circular room. And believe it or not, the basement once held a swimming pool.",
 "vu12": "Welcome to the Ingram Commons. First-year students live in ten houses here, each with a faculty member who lives alongside them.",
 "vu13": "Step into the Commons Center for a meal. Beyond the dining hall, you’ll find a café, a market, and places to study with friends.",
 "vu14": "Imagine hearing the Vanderbilt Orchestra right here at the Blair School of Music. Ingram Hall has seats for five hundred and forty-seven people.",
 "vu15": "What would you try first at the Recreation Center? There’s a climbing wall, a bowling alley, and a pool with sixteen lanes.",
 "vu16": "Inside the Engineering and Science Building, look for the workshop at the Wond’ry. Across the hall, windows offer a peek into a research clean room.",
 "vu17": "Look up in the atrium at Featheringill Hall. It rises through three floors, giving engineering students a place to meet between labs.",
 "vu18": "On game day, you can cheer for Vanderbilt football at FirstBank Stadium. Next door, Hawkins Field is home to the baseball team.",
 "vu19": "Notice anything unusual about Memorial Gym? The basketball court is raised, and the teams sit behind the baskets instead of along the sidelines.",
 "vu20": "That’s West End Tower beside Zeppos College. From the nineteenth floor, you can see all the way to downtown Nashville.",
 "vu21": "Picking up textbooks at the Vanderbilt Bookstore? Check the edition on your syllabus first. You might spot a Vanderbilt sweatshirt here, too.",
 "vu22": "At the Studio Arts Center, start with the Student Gallery on the first floor. Upstairs, Space two oh four hosts exhibitions of contemporary art.",
 "vu23": "Here’s the Student Life Center. You can meet with the Career Center about an internship, or attend an event in the Commodore Ballroom.",
 "vu24": "These shady paths are part of the West End neighborhood. Some of the ground you’re walking on was once used for parking.",
 "vu25": "Follow the covered walkway past the outdoor tables. You can meet friends for lunch at Rand, then catch a film at Sarratt Cinema.",
 "gate": "Welcome to the Old Gym entrance. Look to your right for Old Gym, and to your left for the towers of Ingram College.",
 "alumni": "This is Alumni Hall. Follow the broad stone staircase between the brick walls up to the terrace overlooking Alumni Lawn.",
 "wilson": "Where do your eyes go first? Here at Wilson Hall, psychology researchers can track exactly where you look.",
 "law": "Inside Vanderbilt Law School, the Massey Law Library has spaces to study together, and individual booths for a quieter afternoon.",
 "owen": "At the Owen Graduate School of Management, a courtyard and a café give students a place to catch up between classes.",
 "divinity": "Vanderbilt began teaching theology in eighteen seventy-five. That early department grew into the Divinity School you see here.",
 "benton": "This is Benton Chapel, Vanderbilt’s largest chapel. It welcomes worshippers from a variety of Christian traditions.",
 "furman": "Furman Hall opened for chemistry and pharmacy in nineteen oh seven. A later renovation gave the humanities a home here.",
 "neely": "Neely Auditorium used to be a chapel. Now it’s a theater where students can rearrange the seating for each show.",
 "bcc": "Since nineteen eighty-four, the Black Cultural Center has celebrated Black history and culture through programs and community events.",
 "buttrick": "Long before Asian Studies faculty had offices here, Vanderbilt planned Buttrick Hall for students studying biology.",
 "stevenson": "The Stevenson Center brings together mathematics, molecular biology, and chemistry. You’ll find a science library here, too.",
 "bridge": "The Peabody Bridge crosses Twenty-first Avenue South near Edgehill Avenue. It opened in two thousand two to connect the two sides of campus.",
 "usn": "Look across Edgehill Avenue from Magnolia Lawn. Those columns mark the historic entrance to University School of Nashville.",
 "curb": "At the Curb Center, you can bring a draft to the Writing Studio. Its main office is in suite one thirty.",
 "sgs": "The Susan Gray School shares One Magnolia Circle with the Vanderbilt Kennedy Center and the Department of Special Education.",
 "magnolia": "Here at One Magnolia Circle, researchers, educators, and students work under one roof, alongside the Susan Gray School.",
 "peabodylib": "When Peabody Library opened in nineteen nineteen, students, faculty, and staff helped move about forty-five thousand books into the building.",
 "mayborn": "Look for the limestone trim and the staircase at the Mayborn Building. This was once Peabody’s Industrial Arts Building.",
 "hank": "At Hank Ingram House, first-year students share rooms in pairs or groups of three, right here on the Commons.",
 "cohen": "Cohen Memorial Hall was a gift to Peabody College from a Nashville art collector in nineteen twenty-six.",
 "peabodyadmin": "Inside the Peabody Administration Building, the Office of Academic Services helps students from enrollment through graduation.",
 "wellness": "Feeling overwhelmed by deadlines? At the Center for Student Wellbeing, you can explore academic coaching and peer support.",
 "hawkins": "Welcome to Hawkins Field. This was the first park Vanderbilt built exclusively for its baseball team.",
 "fields": "Here’s a way to tell these two recreation fields apart. Field one is the one closest to Twenty-fifth Avenue South.",
 "soccer": "With the recreation center behind you, look across the grass for the goals. This is home turf for Vanderbilt soccer and lacrosse.",
 "track": "Follow the curve of the red oval. Vanderbilt’s outdoor track sits just west of the recreation center, along Natchez Trace.",
 "rothschild": "Rothschild College opened on West End Avenue in August of twenty twenty-two, with room for more than three hundred and thirty students.",
 "carmichael": "Carmichael College opened in August of twenty twenty-four, on the former site of Carmichael Towers. It also hosts conferences."
};
export function recording(key){
 const id=guideId(key);
 return Object.hasOwn(scripts,id)?'guide26/'+id+'.mp3':''
}
export function tourAudio(stop,guide){
 const id=guideId(stop);
 const url=guide.exact&&id.startsWith('vu')&&id===guide.entry.id?guide.entry.link:'';
 return {url,src:recording(id)}
}
