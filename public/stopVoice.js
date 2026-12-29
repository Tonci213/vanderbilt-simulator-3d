// Original English scripts for stops without their own official YouVisit audio.
export const scripts={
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
export const recording=id=>Object.hasOwn(scripts,id)?'guide26/'+id+'.mp3':'';
export function tourAudio(stop,guide){
 const url=guide.exact&&stop.id==='vu'+(guide.entry.i+1)?guide.entry.link:'';
 return {url,src:url?'':recording(stop.id)}
}
