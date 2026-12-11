// Daily Lead-Gen guide: a daily direct-to-seller marketing routine.
// Tokens like {company} fill from the "My details" form on this phone (stored locally, never in the repo).
BIBLE.extras({daily:{
 title:"Daily Lead-Gen",
 summary:"A 45 to 60 minute daily routine for finding motivated sellers on Facebook, Nextdoor and Craigslist, with ready-to-edit scripts.",
 tasks:[
  {id:"t1",name:"📘 Facebook: post to your business page",meta:"One post a day, rotate the type",mins:10,
   p:["Post one piece of content to your business Facebook page every day. Rotate through these types:"],
   hl:[["🏠","Mon, Wed, Fri: a \"we buy houses\" post. Local focus, cash offer, any condition."],["💡","Tue, Thu: an education post. A BRRRR tip, a market fact, or a home-selling myth."],["👀","Weekend: behind the scenes, a deal story, or a before and after."]],
   scripts:[{label:"Sample caption",text:"🏠 We buy houses in {city} and {county}: cash, fast, any condition. No repairs needed. No commissions. Just a fair offer. DM us or call or text {phone} to get your offer today. #WeBuyHouses #{cityTag}"}],
   tip:["💡","Make a simple branded graphic in Canva. Keep one look: same colors, same fonts. Five minutes with a template."]},
  {id:"t2",name:"📘 Facebook: post in 3 groups",meta:"Investor and local community groups",mins:10,
   p:["Post a similar \"we buy houses\" message in 3 Facebook groups a day. Rotate which groups so you do not get flagged as spam.","Groups to join and post in:"],
   hl:[["🔍","Search \"{city} Real Estate\", \"{county} homes for sale\", \"Sell my house fast {state}\", \"{state} real estate investors\"."],["🏘️","Join neighborhood groups too: your city community group, county neighbors, local HOA groups."]],
   scripts:[{label:"Group post template",text:"Hi neighbors! We're a local {city} investment company. We buy houses for cash in any condition: inherited, behind on payments, needs repairs, or you are just ready to move. No fees, no agents, fast closing. Text or call us: {phone}. {company}"}],
   tip:["⚠️","Do not post the exact same text in all 3 groups on the same day. Change a sentence or two. Facebook may hide identical posts."]},
  {id:"t3",name:"📘 Facebook: engage and reply",meta:"Comments, DMs and reactions",mins:5,
   p:["After posting, spend 5 minutes engaging. It tells the algorithm your content is active."],
   hl:[["💬","Reply to every comment on your posts, even just \"Thanks! Feel free to DM us anytime.\""],["👍","Like and comment on 3 to 5 posts in the groups you posted in."],["📩","Check and reply to any DMs in your page inbox."]],scripts:[]},
  {id:"t4",name:"🏡 Nextdoor: post once",meta:"Hyperlocal neighbor outreach",mins:7,
   p:["Nextdoor is neighborhood-based. Posts feel personal here, and people trust neighbors more than ads. Post once a day in your neighborhood, and in nearby neighborhoods if allowed."],
   hl:[["📌","Category: For Sale, Real Estate, or Local Deals."],["🔁","Nextdoor limits posting frequency. If you are blocked in one neighborhood, post in an adjacent one."]],
   scripts:[{label:"Nextdoor post",text:"Hey neighbors! We're a local {city} team and we buy houses in {county} for cash, in any condition. If you or anyone you know wants to sell quickly without repairs or showings, we'd love to help. No pressure, just a fair offer. Call or text us: {phone}. {company}"}],
   tip:["💡","If someone comments asking about buying versus renting, reply personally. These warm leads are neighbors who already trust you."]},
  {id:"t5",name:"🏡 Nextdoor: check and respond",meta:"Reply to comments and messages",mins:3,
   p:["Check your Nextdoor notifications and reply to any comments or messages. Speed matters. Respond the same day."],hl:[],
   scripts:[{label:"Reply script",text:"Hi [Name], thanks for reaching out! We'd be happy to chat about your property. We buy as-is, with no repairs and no showings. What's the best time to give you a quick call?"}]},
  {id:"t6",name:"📋 Craigslist: post one ad",meta:"We-buy-houses listing",mins:10,
   p:["Post one \"we buy houses\" ad on Craigslist daily. Ads expire after a set time, and a fresh post keeps you near the top."],
   hl:[["📍","Section: Real Estate, then real estate by owner or real estate services."],["📍","Location: {city}, {county}."]],
   scripts:[{label:"Ad title",text:"We Buy Houses {city}: Cash, Any Condition, Fast Close"},{label:"Ad body",text:"Are you looking to sell your house fast in {city} or {county}?\n\nWe are a local real estate investment company, {company}. We buy houses:\n- As-is, no repairs needed\n- Cash offer, no bank delays\n- Fast closing\n- No commissions, no fees\n- Any situation: inherited, divorce, behind on payments, fire damage, relocation\n\nCall or text: {phone}\n{website}\n\nWe treat every homeowner with respect. Let us make you a fair, no-obligation offer today.\n\n{name}, {company}"}],
   tip:["💡","Add 1 or 2 photos if you can. A house graphic from Canva works. Ads with images get more clicks."]},
  {id:"t7",name:"📋 Craigslist: check replies",meta:"Respond to any inquiries",mins:3,
   p:["Check your Craigslist account inbox for replies to your ads. Respond right away. These are warm leads."],hl:[],
   scripts:[{label:"Reply template",text:"Hi! Thanks for reaching out to {company}. We'd love to learn more about your property. Could you share the address and a little about the situation? We'll get you a cash offer with no obligation. You can also call or text us directly at {phone}. {name}"}]},
  {id:"t8",name:"📊 Log it: track your work",meta:"Note what you posted",mins:2,
   p:["Screenshot what you posted each day, or drop a quick note in your phone. It shows you what is working."],
   hl:[["📸","Screenshot your best post of the day."],["📝","Note the platform, the type of post, and any leads or responses."],["✅","Check off this list once done."]],scripts:[]}
 ],
 panels:{
  facebook:{icon:"📘",title:"Facebook strategy",sub:"Your business page and groups",cards:[
   {h:"🏠 \"We buy houses\" posts (Mon, Wed, Fri)",items:["Post on your business page with local hashtags","#WeBuyHouses #{cityTag} #CashHomebuyers","Use one branded Canva graphic style","Put your phone number in every post"]},
   {h:"💡 Education posts (Tue, Thu)",items:["Did you know? You can sell your house as-is.","3 reasons homeowners choose cash buyers over listing","What is probate and how does it affect selling a home?","Short, helpful, positions you as the expert"]},
   {h:"📸 Story and behind the scenes (weekends)",items:["Photo of a property walk-through (get permission)","Quick video: here is what we look for in a deal","Team intro post. Personal connection builds trust"]},
   {h:"📋 Groups to join",items:["Search: {city} real estate","Search: {county} homes for sale","Search: sell my house fast {state}","Search: {state} real estate investors","Search: {city} community buy sell trade"]}]},
  nextdoor:{icon:"🏡",title:"Nextdoor strategy",sub:"Hyperlocal neighbor trust",cards:[
   {h:"📌 How Nextdoor works",items:["You post in your own neighborhood first","You can reach nearby neighborhoods too","Posts feel personal: neighbors trust neighbors","Best for warm leads who know the area and want local buyers"]},
   {h:"✍️ What to post daily",items:["One \"we buy houses\" post in a friendly tone","Say you are local, not a corporation","Include your phone number","Category: For Sale, Real Estate, or Local Deals"]},
   {h:"🔁 When Nextdoor limits you",items:["If blocked in one neighborhood, wait 24 to 48 hours","Expand to neighboring areas in the app","Comment helpfully where people mention moving or selling","Search for the words: selling, moving, inherited house"]},
   {h:"🔍 Search for motivated sellers",items:["Daily: search \"selling my house\" in your feed","Reply with a kind, helpful message, no pressure","Hi! We buy houses locally and are happy to give a no-obligation offer if you're interested"]}]},
  craigslist:{icon:"📋",title:"Craigslist strategy",sub:"Daily ads, consistent lead flow",cards:[
   {h:"📍 Where to post",items:["craigslist.org, then your city","Section: real estate by owner","Also try: real estate services","Post once a day: a fresh post sits at the top of search"]},
   {h:"✅ What makes a good ad",items:["Clear title with location","Bullet points of benefits: as-is, no fees, fast close","A local story: family-owned, {county}","Phone number and website","1 or 2 photos"]},
   {h:"🔄 Rotating ad titles (vary daily)",items:["We Buy Houses {city}: Cash Offer in 24 Hours","Sell Your {county} Home Fast: No Repairs Needed","Cash Home Buyers {city}: Any Condition Welcome","Inherited a House? We Buy As-Is","Avoid Foreclosure: Sell Your Home Fast for Cash"]},
   {h:"⚠️ Rules to follow",items:["Do not post the exact same ad more than once per 48 hours","Change the title and tweak the body slightly each day","If flagged or removed, wait and repost with different wording","No ALL CAPS in the title: it looks spammy"]}]},
  weekly:{icon:"📅",title:"Weekly schedule",sub:"What to focus on each day",cards:[
   {h:"Monday: kick off the week",items:["Facebook page: we-buy-houses post with a graphic","Post in 3 Facebook groups","Nextdoor: fresh post","Craigslist: new ad","Check all replies and DMs"]},
   {h:"Tuesday: education day",items:["Facebook: a tip about selling as-is","Post in 3 different groups","Nextdoor: search \"selling\" and reply","Craigslist: new ad, different title"]},
   {h:"Wednesday: mid-week push",items:["Facebook page: we-buy-houses post","3 groups, rotate which ones","Nextdoor: post in adjacent neighborhoods","Craigslist: new ad"]},
   {h:"Thursday: story day",items:["Facebook: a general deal story","Post in 3 groups","Nextdoor: like and comment on neighbor posts","Craigslist: new ad"]},
   {h:"Friday: end-of-week visibility",items:["Facebook page: strong call to action","3 group posts","Nextdoor: final post of the week","Craigslist: post","Quick review: any leads to follow up?"]},
   {h:"Saturday: content day (30 min)",items:["Make 3 to 5 Canva graphics for next week","Facebook: behind the scenes or team post","Craigslist: keep it going","Optional: schedule next week's posts"]},
   {h:"Sunday: light day and prep",items:["Reply to weekend messages","Plan Monday's posts","Optional: one Craigslist ad"]}]}
 }}});
