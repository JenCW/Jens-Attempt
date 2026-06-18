hapter 1: Claude Design + Claude Skills
0:00

Claude skills is one thing I wish every marketer knew about because once you build them Claude stop being a tool. You have to manage and start being a system.
0:08
8 seconds
So in this video, I'll show you how to set up your marketing skills stack to automate most of your marketing from the design process, the actual building, to creating your own Claude skills library.
0:18
18 seconds
Let's go The simplest way to think about your marketing skills is to group them into three types. Brand skills.
Chapter 2: Design Your Claude Skills Stack
0:26
26 seconds
Define your brand standard Function Skill, cover, what marketing tasks you do day to day, specialty skills. Handle the rules of your specific domain.
0:35
35 seconds
So first, look at your marketing week and reflect on the task you do repeatedly. And second, sort them into these three skill type. And third prioritize.
0:44
44 seconds
Almost every marketing task needs brand skills as a foundation. So build those first and then build your function or specialty skills next.
0:52
52 seconds
In this video, we are building a campaign workflow system with eight Claude skills as the sample to walk you through all three steps and we'll be using Claude code through the Claude desktop application.
Chapter 3: Project Setup
1:02
1 minute, 2 seconds
First, let's create the project folder.
1:04
1 minute, 4 seconds
So in this case, the brand is called Carely, so which is the healthcare SaaS brand. And inside we'll set up the context folder as well as other system folders.
1:13
1 minute, 13 seconds
And then we also have the campaign folder that store all the campaign outputs.
1:17
1 minute, 17 seconds
And so next is to make sure you load all the important brand context file inside this context folder. So like the brand context ICP marketing strategy.
1:26
1 minute, 26 seconds
And we will also prepare this CLAUDE.MD file that tells Claude how to navigate this project folder. Now open Claude desktop.
1:35
1 minute, 35 seconds
And click here to switch to Claude code.
1:37
1 minute, 37 seconds
And what I like about the new Claude code desktop is you can filter by different projects, so you can switch immediately and then we can just select the Carely project folder.
Chapter 4: Brand Voice Skill
1:46
1 minute, 46 seconds
So the first skills we build is the brand voice skills. And this is a skills that every marketers need. So ask it to create a brand voice skills according to the brand voice guide.
1:55
1 minute, 55 seconds
And then also create different examples to be used it as the skills assets. Note.
2:00
2 minutes
I also ask it to include the versioning as this will be useful in building our Claude skill library later in this video.
2:06
2 minutes, 6 seconds
And by the way, we just launched a core skill course inside the community where we go deeper and covering my four favorite ways to build your own custom skills.
2:15
2 minutes, 15 seconds
So if you're interested, you can find the link below to join. So back here it is now reading all the brand context and building the examples.
2:22
2 minutes, 22 seconds
And what I like is it also runs the evaluation to make sure this skills is high quality.
2:27
2 minutes, 27 seconds
And if we open the project using an IDE, like VS Code, we can actually see a new skill has been created under this skills folder.
2:35
2 minutes, 35 seconds
Now we have the brand voice skills, but that is not enough because we also need to teach Claude how the brand looks visually good news is we have Claude design tool,
Chapter 5: Extracting Your Design System with Claude Design
2:44
2 minutes, 44 seconds
which can help you set up your brand design system much more quickly and make it portable by building a reusable skills.
2:51
2 minutes, 51 seconds
Before we even start, I suggest you first ready some marketing assets, at least your marketing materials. So this will be useful for the extraction process.
2:59
2 minutes, 59 seconds
So here we have created this assets folder. Inside we already have this branded landing page. It contains the brand color palettes and the logos.
3:07
3 minutes, 7 seconds
And then go to Claude design tool. And by the way, I'll put the link below. So click design system, let's name it, Carely, which is the brand.
3:16
3 minutes, 16 seconds
And here you can click your GitHub repository so it can extract your design system. But we will skip this for now.
3:23
3 minutes, 23 seconds
Then here we can attach the project folder, which contains all the materials. And then we can also attach any logos or any additional marketing assets.
3:31
3 minutes, 31 seconds
And here I suggest pasting back the brand voice note. Here just to play safe and then continue to generate. Now this process would take at least 10 to 15 minutes long from my experience.
3:41
3 minutes, 41 seconds
So you really want to review all your materials before you click generate. And then here it will return you all the extracted brand colors, UI,
3:48
3 minutes, 48 seconds
mockups components, font types, logos. And you can carefully review them one by one and import any missing materials.
3:57
3 minutes, 57 seconds
So perhaps maybe for this marketing site mockup, I can see the tag line is now overlapping with the background color.
4:04
4 minutes, 4 seconds
So I can prompt and it will make the changes. And you can also navigate to the design files view. And here you can make more granular changes by using the editor.
4:13
4 minutes, 13 seconds
So you can select any elements and make changes. But I found changes are hard to revert, so don't overdo it.
Chapter 6: Brand Design System skill
4:21
4 minutes, 21 seconds
And this whole design system is actually an exportable Claude skills.
4:25
4 minutes, 25 seconds
So once you're satisfied, what I recommend is actually to export this design system skills to be used in your Claude code project.
4:33
4 minutes, 33 seconds
And this is what I found the biggest value from the Claude design tool.
4:36
4 minutes, 36 seconds
Now we can just open the project folder and drag the whole design system folder here because literally it is just a Claude skills and then paste back the versioning and maintenance control.
4:47
4 minutes, 47 seconds
And immediately, we installed this brand design skills into this project.
Chapter 7: Campaign Planning Skill
4:51
4 minutes, 51 seconds
So once we have this design system skills, we can continue to build all the skills on top that will be useful for your marketing tasks, which is the function skills, and particularly for the campaign workflow.
5:01
5 minutes, 1 second
The next thing you actually need is the campaign research and planning. So this skill will save you lots of time.
5:07
5 minutes, 7 seconds
First, use this prompt to ask it it, to create a campaign planning brief skill that will use the perplexity research tool for research and call
5:15
5 minutes, 15 seconds
the design system skill to build on branded slide deck and campaign brief empty file with our defined sections.
5:23
5 minutes, 23 seconds
And very quickly we have the second skill created and it is showing the step-by-step process and calling the design system skill for the slide deck building.
5:32
5 minutes, 32 seconds
Now let's ask it to create a campaign planning for this upcoming campaign with this timeline and budget.
5:38
5 minutes, 38 seconds
So it will start with Perplexity search and now it's synthesizing data and building the presentation.
5:44
5 minutes, 44 seconds
So you can see the deck is following the design system skill with the brand color and font.
5:48
5 minutes, 48 seconds
And what is particularly impressive is actually the story it presents from the KPI targets target persona, and even this funnel mapping, which is amazing.
5:57
5 minutes, 57 seconds
So you can clearly see how and where we are spending marketing budget and also the campaign roadmap and the last slide on accountable team with the next actions is absolutely perfect as well.
6:09
6 minutes, 9 seconds
Bonus. If you want an HTML style, really slick looking slide deck. You can also use the Claude design tool.
6:15
6 minutes, 15 seconds
So just create a new slide deck project, pick your design system, and then paste the campaign brief outline, and then it will create a deck for you even with the speaker notes.
6:25
6 minutes, 25 seconds
So you just build your Claude skills. And I know you're already thinking about what else you could automate.
Chapter 8: Carousel Design Skill
6:30
6 minutes, 30 seconds
And that's actually the hardest part for most marketers, not the building, but knowing which workflows are worth turning into a skill.
6:37
6 minutes, 37 seconds
And that's why I put together a free resource with HubSpot called AI Toolkit I use every week.
6:42
6 minutes, 42 seconds
It is the practical breakdown of how I use Claude ChatGPT, Gemini and Perplexity across different marketing tasks based on my own experience, including the exact prompts behind each use case.
6:51
6 minutes, 51 seconds
And for Claude specifically, you can see the actual prompts I used for things like strategy, brainstorming, data visualization, sentiment analysis.
6:59
6 minutes, 59 seconds
And my favorite part is the three question framework I personally use that tells you how I pick between these AI tools. So grab it for free in the description.
7:07
7 minutes, 7 seconds
Thank you HubSpot for partnering me on this resource and for sponsoring this video. All right. This time let's build something different.
7:13
7 minutes, 13 seconds
We can now base on this design system and build reusable marketing asset in place that you can use to create other marketing skills.
7:21
7 minutes, 21 seconds
And this is actually one of the best way I found to use the Claude design tool. This time let's build a carousel design skill.
7:27
7 minutes, 27 seconds
So first we will create a carousel post template using the Claude design tool. So we will pick prototype, name it, social carousel template, pick the design system,
7:37
7 minutes, 37 seconds
and high fidelity, meaning we want a polish mockup that we can actually use. And then Claude will ask you lots of clarifying question like color, direction,
7:48
7 minutes, 48 seconds
type treatment, tweak variations, and then it will start generating the mockups.
7:53
7 minutes, 53 seconds
Now it will come up with the carousel design with the three variations I have instructed.
7:57
7 minutes, 57 seconds
So they're all on brand looking, pretty professional, but the text is a little bit small.
8:03
8 minutes, 3 seconds
So I recommend just exporting this whole project and editing on Claude Code if you like the overall direction then making back and forth changes because otherwise I found Claude design will burn your token so fast.
8:15
8 minutes, 15 seconds
Then copy this exported carousel template folder inside your project folder templates which will be used by the carousel scale. We are going to create.
8:24
8 minutes, 24 seconds
So once the template is ready, we can now create a third skills. This skills will reference the carousel template.
8:30
8 minutes, 30 seconds
We just export and propose content angle and using the nano banana tool to generate a cover image. And finally, export each slide into an individual image.
8:40
8 minutes, 40 seconds
And pretty quickly we have this carousel design skill created.
8:43
8 minutes, 43 seconds
So now let's try the skills and ask it to read the campaign brief and generate the carousel.
8:48
8 minutes, 48 seconds
So it is calling the skills and then generating the cover image for the three variations. So here we have the three variations and each of these are looking good and decent.
8:57
8 minutes, 57 seconds
And just like the carousel template, we just see, and I like the cover image. Is using the same template we generate from the Claude design tool.
9:04
9 minutes, 4 seconds
And that's why it's much more important you get this template built right in the first place because then you can always control the final quality.
9:13
9 minutes, 13 seconds
So in this case, I think the text is still too much. if it's for educational type of carousel I think is fine.
9:19
9 minutes, 19 seconds
But for performance marketing perhaps, uh, shorter, punchy lines are better. But overall this is well executed.
9:26
9 minutes, 26 seconds
And you can see they're also being saved as individual images, which are ready to be published. So you get the idea, build your marketing assets template on Claude design,
9:36
9 minutes, 36 seconds
and then use that to build skills to further automate your workflow.
Chapter 9: Animated motion Skill
9:40
9 minutes, 40 seconds
So carousels are static, but what if the same skill style could generate motion as well? For a long time, I have been using Claude SVG motion graphics in some of my videos.
9:49
9 minutes, 49 seconds
Now, using the same principle, we can create the motion engine on Claude design tool and fill your own branded motion skills.
9:56
9 minutes, 56 seconds
Again, on Claude design, create a new prototype project called Animated Video, so make sure you pick your brand design system and then ask it to design animated videos for the, product launch.
10:08
10 minutes, 8 seconds
Or you can think about the scenario that you're going to use the most and then answer the question. And after some time here is the generated motion.
10:16
10 minutes, 16 seconds
So it is not too bad, although it's still not like a professional grade video, but for simple marketing storytelling or to be put on the landing page as an explainer.
10:26
10 minutes, 26 seconds
I think this is pretty good. So this animation will serve as a core engine as we build out the skills.
10:31
10 minutes, 31 seconds
Again, export this project and then copy this animated video folder under the templates folder, which will be used to create the motion scale.
10:40
10 minutes, 40 seconds
So go back to Claude Code. And this time we'll create a new skill called Carely Animated Video, which is used there to generate 30 seconds motion video in HTML format.
10:50
10 minutes, 50 seconds
It should always propose a storyboard before it generate, so every motion videos is different and distinct enough.
10:56
10 minutes, 56 seconds
Now we have a motion skill ready, so let's try to create an animated video for the same campaign we just did.
11:03
11 minutes, 3 seconds
So it is reading the campaign brief, generating the storyboard, and creating the video, and the process took almost 15 minutes.
11:10
11 minutes, 10 seconds
So this is pretty good and not too bad. And tell the story with the punchy lines.
11:15
11 minutes, 15 seconds
Just like the typical storytelling video and everything is using the same brand style look and feel, the design system so it doesn't feel off.
11:23
11 minutes, 23 seconds
And with this video, you can even embed it into your campaign landing page, so making it more engaging and interesting, and have the brand motion piece that explain your offer.
11:33
11 minutes, 33 seconds
So using similar approach, we have created seven marketing skills.
Chapter 10: Bonus: Campaign Manager Agent
11:37
11 minutes, 37 seconds
Of course, we can just settle here, but a big bonus to take this to the next level to further automate this is to create a campaign manager agent to orchestrate all these skills.
11:47
11 minutes, 47 seconds
Since Claude Code Desktop does not support the agent command.
11:51
11 minutes, 51 seconds
So we can first initiate a session and then click here to open a terminal view and then initiate Claude code and use agent command to create a campaign manager agent.
12:02
12 minutes, 2 seconds
So this agent will orchestrate the full campaign workflow and call different skills we just created.
12:07
12 minutes, 7 seconds
After creating the agent. Also update the Claude MD file to register this agent. So Claude will always know when to call this agent and the expected behavior.
Chapter 11: Orchestration between skills
12:17
12 minutes, 17 seconds
Now, let's say we are launching another campaign about a new product feature. So I intentionally give very little detail.
12:24
12 minutes, 24 seconds
So the campaign manager will now ask me question about the campaign, like the goal, budget, target audience, and then answer the details so it can start the research process and initiate the campaign brief.
12:36
12 minutes, 36 seconds
So first it is building the campaign planning deck.
12:39
12 minutes, 39 seconds
And you can see since it is spinning other agents, so it won't take up the context of the main agent window, and then it will move on to generate the assets once the campaign has been initiated with the campaign brief.
12:51
12 minutes, 51 seconds
A bonus tip is at any time.
12:53
12 minutes, 53 seconds
You can just click the task view and check what Claude is working on, which I found is useful.
12:58
12 minutes, 58 seconds
And so after almost 25 minutes, Claude came back all the deliverables for the campaign. So first the campaign brief.
13:05
13 minutes, 5 seconds
And personally, I like this deck more than one generated by Claude design. Is just more practical and you can just quickly edit the text.
13:13
13 minutes, 13 seconds
And what really impressed me is it give you a solid starting point as you plan out your marketing campaign with all the tactics plan,
13:20
13 minutes, 20 seconds
channel strategy, budget allocation, and then the campaign performance tracker is also excellent.
13:26
13 minutes, 26 seconds
So it already has the excel formula built-in for you and you can just use it to build the actual versus forecast planning for a campaign.
13:34
13 minutes, 34 seconds
So from channel performance, content performance to pipeline attribution.
13:38
13 minutes, 38 seconds
Now for the social carousel post, it's also well executed on brand and aligned with the campaign.
13:44
13 minutes, 44 seconds
And although I found two of the slide have some overflow issues, this is where we need to improve the skill. And this still save you lots of time.
13:51
13 minutes, 51 seconds
And then the animated videos also use the storyboard that matches the campaign theme with all the on-brand motion graphics.
13:59
13 minutes, 59 seconds
And finally the campaign landing page with the call to action, the embedded video we just see and everything is aligned, on brand with the brand design system.
14:09
14 minutes, 9 seconds
So now every time when you want to design a new campaign, you can just get the details to this campaign manager and everything will follow through.
Chapter 12: Create Your Skills Library
14:17
14 minutes, 17 seconds
So we just ran a full campaign from one brief, but right now this whole system only exists on the machine.
14:22
14 minutes, 22 seconds
So the next thing is to share this with the team by building a Claude skills library on Notion. And this is where a personal system become a team system.
14:31
14 minutes, 31 seconds
So here we have the skill library on Notion it stored a skill, name, description, category version, and the actual skill file.
14:39
14 minutes, 39 seconds
So remember the versioning we add to each skill earlier.
14:42
14 minutes, 42 seconds
So that is how Claude track the changes and keep the library on the latest version.
14:47
14 minutes, 47 seconds
So now we can first push and populate all the project level skills to this skill library. And now it is calling the skill library manager skill I built earlier.
14:57
14 minutes, 57 seconds
So it will first push a test entry and then continue with all the skills.
15:01
15 minutes, 1 second
And pretty quickly all the skills are being populated automatically with all the detail filled in, description, category.
15:09
15 minutes, 9 seconds
And it will even zip all the skills files. So you can just download it from the library.
15:14
15 minutes, 14 seconds
So now your team or clients can just browse through the full skill library, filtered by what they need and know what is available.
15:21
15 minutes, 21 seconds
And whenever your skills has been updated, you can ask Claude to sync the skill library and it will scan which skill needs to be pushed, so like in this case, a version two of the animated video skills is available.
15:33
15 minutes, 33 seconds
Now we can even take a step further to set up a schedule task using the routine feature on Claude code.
15:39
15 minutes, 39 seconds
So go to routines on the sidebar and create new routines on local. And then define your schedule, task, name, description, and instructions.
15:48
15 minutes, 48 seconds
So in this case, we want Claude to check if there are any new skills that haven't been published, and help us to push it to the skills library.
15:56
15 minutes, 56 seconds
And then pick auto-mode. So Claude will automatically approve lower risk action.
16:02
16 minutes, 2 seconds
And then select the same project folder and set it to run on every week at 9:00 AM. So now you don't need to manually upload skills to this library,
16:10
16 minutes, 10 seconds
and this is how you scale your Claude skills value further. ***** So start with one skills, get it working really well, then build the next one.
16:18
16 minutes, 18 seconds
That is how your real system grow. And if you enjoy this video, please give me a thumbs up. I really appreciate that. I also invite you to join our Growth community.
16:27
16 minutes, 27 seconds
Currently we are running the AI marketing system program where we go deeper from context setup to building AI agents, including the Claude skill course I mentioned.
16:36
16 minutes, 36 seconds
You can find the link below to join I hope to see you there.
16:38
16 minutes, 38 seconds
And before you go, also watch this two videos about Claude skills and how you can use it further for marketing. I'll see you next time.
