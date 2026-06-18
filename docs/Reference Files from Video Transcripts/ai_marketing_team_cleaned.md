# AI Marketing Team in Claude Code

> Cleaned from uploaded transcript/notes. Timestamps removed. Light wording cleanup only.

## Section 1

283 Comments Pinned by @graceleungyl @graceleungyl 4 weeks ago Download the “The AI Toolkit I Use Every Week” here https://clickhubspot.com/33a603 Join our "AI Growth Systems for Marketers" workshop series inside community https://community.graceleung.com/ Join my free newsletter to stay in loop, become an AI-native marketer https://www.graceleung.com/newsletter/ 9 Reply 3 replies @HaiTran-xt7rf 4 weeks ago The whole new era explained in one video, thank you. 41 Reply · 2 replies @brunotraverso9927 1 day ago Wow, what a masterclass and in just 18 minutes! Hats off to you, and thanks for such valuable content! Reply @sprintwithcarlos 3 weeks ago (edited) WIth Claude Pro you will probably hit the session limit with just two skills and you will hit the weekly usage limit with first round of agents working together as a team 26 Reply · 7 replies @stanpapadimitriou9594 3 weeks ago You should talk about how many tokens are used at various stages and which the cost of the monthly plan you use: 13 Reply · 1 reply @ramp2011 2 weeks ago Great video.

## Section 2

Enjoyed it. Without sharing the prompts used in the video, the impact this video has is limited. 8 Reply 1 reply @LofiCutie-c2h 8 hours ago (edited) Great video thank you Reply @digitalkrups519 1 day ago great , from Luxembourg i saw you Reply @sylvain1173 3 weeks ago Amazing video! What about doing one on: Build your AI sales team? 9 Reply · 1 reply @juliusguinto1785 3 weeks ago Hi Grace. Where can I find some of the prompts you used in this video? 2 Reply @samuelkidkujo6644 4 weeks ago straight to the point love this lady! Amazing content.. no bs just straight to the point. 7 Reply · 1 reply @ByBadreddine 4 weeks ago What's your VS Code theme?

## Section 3

5 Reply · 1 reply @tingyuliu3943 3 weeks ago Love it! The most comprehensive video over Claude code non-dev application so far, thanks Grace! 1 Reply · 1 reply @HazelGery-d9w 12 days ago Great breakdown of agent-driven marketing workflows! The challenge most teams face after building these systems is ensuring reliable execution and accuracy across tools—this is where platforms like Barie shine by combining deep research with verified outputs across your connected apps. Worth exploring how agentic platforms handle data consistency when scaling these workflows across multiple channels. Reply @LibinFan-wu6mm 3 days ago what theme is your vscode the color is so great!

## Section 4

Reply @ArnaudDesireKONNOMELI 3 weeks ago I can't believe this video is free amazing thanks 2 Reply · 1 reply @TNcFlipbook 3 weeks ago Effectively builds excitement for a comprehensive, step-by-step tutorial. 1 Reply · 1 reply @SudhaRamasubramaniam 3 days ago FYP Reply @shahar7405 6 days ago This video really nails the idea of having specialized AI agents. I tried a 'jack-of-all-trades' approach initially, and it just created more work. Switching to Deshiller helped me organize my agent roles better. Reply · 1 reply @NickRomanek 3 weeks ago the skills injection piece is where the output jumps. agents with context-specific instructions built in are a different tier from vanilla prompting 1 Reply · 1 reply What we’re covering today Claude keeps getting significantly more powerful and unstoppable, and I really mean it as a claude power user.

## Section 5

So what if you could turn Claude into a full AI marketing team that research, writes, analyze and design all working together? So in this video, I'll walk through step by step how to build this entire system from scratch, inside Claude Code, Even if you're not technical, let's go. To design your first AI marketing team in Claude, follow these four step. Design Your AI Marketing Team Step one, map your marketing function, what marketing tasks you actually do every week. Step two, turn each repeatable into a skill, ideally one skill per workflow. Step three, group similar skills into non-overlapping agent roles. So you have dedicated and focused agent that produce better work.

## Section 6

Step four, connect agents and skills as a team, set up your project, so Claude knows who is on a team and when to use agents versus skills. So today we are building exactly that for a travel brand called Go Travel, five Agents, 12 Skills. And we are using Claude Code to build a whole thing. Popular Ways to use Claude Code Of course, it might look different for your brand depending on your marketing focus, but same concept apply. For now there are three popular ways to use Claude Code. Claude Code desktop, where you just switch to Claude code from the tab, an IDE like VS code or cursor or a terminal, which gives you the full power. So for this video, I'll be using VS code so we can see the files and folders side by side.

## Section 7

So first download vs code and then on VS code go to extension, Install Claude Code (VS Code) search for Claude Code and install the one by Anthropic official. So once installed, click the Claude icon in your sidebar, log in with your Claude plan account. It will open your browser for login in and you'll be good to go. All right, so I already set up the brand folder called Go Travel. Project Folder Setup And inside you can see we have got folders for different departments like sales ops and marketing. So think of it like how a real business organized their work. But today we are focused on the marketing folder. So inside we'll set up two types of folder.

## Section 8

So one I call the system folders like context, SOP templates. Those are reusable by your AI agents. And then the working folders, like Ads, pages, presentations. So when your agents produce work, everything goes here. Now a really important step is we need to first load some context inside the context folder, like your brand voice guide, style guide, product offerings, marketing strategy. So your agents are pre equipped things about your brand and it will make the whole difference. So other useful file, like the templates or SOPs. By the way, this is what we're covering in our AI growth system for marketing program inside our community, where you'll get all the templates and we go much deeper.

## Section 9

So if you're interested, you can find the link below to join. Now open the project folder on VS Code. The very first step is to initial this project by creating the CLAUDE.md file. So this is basically the custom instructions for your entire project, and you can let Claude to scan your folder and draft it for you. And immediately, we have this CLAUDE.md file created, but note, we will keep updating this file. So it is not like a one off process. Now another thing is to install the official skill. So these are the prebuilt Skills by anthropic, so you can use right away for your project. So first type the slash command plugin. We are gonna first add the official skills GitHub repository marketplace, and then go back to plugin search for document skills and click install.

## Section 10

Now if you type the slash command and see all those skills, and that means you have successfully installed official skills pack. All right, let's build our first marketing team branded deck Build Skill 1: Branded Deck Skill skills that every marketer needs. And for this one, we'll use what I call the reference based method. So you give Claude examples or templates of what goods look like And it studies the patterns Now to build a great deck creation skill that really follows your branded template. You need two things. First is the branded deck template and a detailed understanding of how that template works. So inside the templates folder, we already have an existing deck template.

## Section 11

So this is the style that we want Claude to follow exactly. Then have Claude analyze this template first and to generate the analysis report. So it will come back with a really detailed analysis. Now we are ready to create our first skill. So we will ask it to extend the official PowerPoint creation skill and generate a new branded deck skill based on the template and analysis report. And immediately we have our first skill. So Claude creates a new folder, called "Skills", and underneath we have the branded deck skill containing the assets and references. Now, whenever we want to create on-branded slide decks, we can just give it some background information and let Claude to create.

## Section 12

So in this case, we wanted to create a campaign strategy deck for an upcoming summer campaign. So it will call the skill we just created and return a slide deck with 13 slide. And you can see it is following exactly the same brand presentation template we just see. Although some slides still need to fix like the margin, the charts, it is 90% done. And using this method, you can include all the templates as well. Perhaps one for strategy deck, one for client reporting, one for product launches, and Claude will follow exactly that. Now that you build your first skills, but there are so many other marketing use cases, you could turn into skills. So if you want more ideas on what to build next, then this resource I put together with HubSpot is exactly what you need.

## Section 13

It's called the AI toolkit I use every week. I made this because most of us are either juggling too many tools with no real system or stuck using one tool for everything. It covers my favorite use cases across popular AI tools like Claude, ChatGPT, Gemini, and Perplexity. Based on my personal experience working with these tools, and when I use one tool over the other For Claude, you'll see how I use it for things like strategy, brainstorming, data visualization, content repurposing, and honestly, any of these could become the next skill you build in your own setup. You can use them as a starting point, then adapt for your own market needs. So grab it for free in the description.

## Section 14

Thank HubSpot for partnering with me on this resource and for sponsoring this video. Build Skill 2: Social Creative Designer All right, so that was one way to create a skill using brand templates and references. Now, this time, we are going to create a skill that connects to an external MCP tool for image generation. We are going to create our social creative design skill. So first, set up your creative style library. Under the templates folder. Create a sub folder called social creatives and then include all those on branded templates. So these serve as visual inspiration for Claude and not the exact copy. Then we also have the style guide, so Claude knows what style are available and when to use them.

## Section 15

Now since the skill used the Nano Banana model to generate images. So we also need to set up the MCP connection first. The most reliable way I found in VS Code is to create a .mcp.json file in your project root folder. So simply this file tells Claude which external tools it can connect to for this project. We will add the Nano Banana MCP server with the Gemini API key. I will also include the GitHub repository link below so you can check it out. Then restart VS Code type slash command MCP. So you should see all your connected MCP servers for this project. So now we are ready to create a second skill. So this skill will design and create carousel or single social creative using the Nano Banana model.

## Section 16

So now it is scanning the style library we just create, and then pretty quickly we have our second skill created in the same skill folder. So now whenever we need some social creatives, we can just give it a simple prompt like this and let it generate. So like in this case, it is a five slide Instagram carousel and they are really nicely done. So following one of the style from the library, and not just copying the design, but just the vibe. And that is why setting up references matters so much for your skill output quality. Marketing Skills Library + Why moving beyond Skills? So using similar methods, we have created 12 marketing skills in our skill library.

## Section 17

But the more skills you pile into one conversation, the less focused Claude become. Just like one person trying to be your writer, analyst, and designer all at once. And that is when you need dedicated agents or what the official call the sub-agents. So agents are specialized team members with their own roles and tools, and then skills are the shared playbook your agents can use. So let's build, our first agent a data analysts. Build Agent 1: Data Analyst This is a great one to start with because it thinks completely different from the content skills we just built. So to create our first custom agent, we have to use the built-in agent command inside the Claude code terminal.

## Section 18

So first type slash agents, and then click continue in terminal. So where it will bring up the terminal view. So here, click Create New Agents. Then click for this project only, and let Claude to generate the Agent MD file for you. And then tells it about what you want this agent to do. So in this case, we want to create an agent called data analyst and what skill it should use and then pick the tools, the default model, color and agent memory, location. And then immediately we create our first agent for this project. And what it really does is you can see there is a new Agents folder. And underneath we see there is a data analyst Agent markdown file, and there is a file defining the agent's role, its skills, and a core responsibility.

## Section 19

Now let's say we have this campaign data set for this project, so it contains eight different types of data sets. Now, to use this agent, we can just use the @ tag and call this agent and ask it to create the campaign report and the performance dashboard that is ready to present. So this agent will call the campaign report and data Visualization skill. So for the campaign report, it looks quite comprehensive with all the channel performance breakdown summary and the analysis synthesized from all those dataset. As for the data dashboard, summarizing the top line metrics with key takeaways, charts and diagrams that visualize different channel performance.

## Section 20

Week on week revenue trend and everything is interactive where you can hover or select. So basically you can see this as a on-branded template. And let Claude to update this tracker whenever there's a new campaign data. And this will be an other huge time saver. So our data analyst agents thinks in numbers, charts, and patterns. Build Agent 2: Content Creator Now let's build another agent for content creation that thinks in stories and headlines. Again, use the slash command agents to trigger the terminal view and use this prompt to create this content creator agent. And so this agent, will produce marketing content across multiple formats and equip with the four content creation skills we just created.

## Section 21

And immediately we create this second agent. Now we can just tag this content creator agent in a chat. Ask it for a relevant task. So in this case we want a blog post for an upcoming campaign that will also link to a lead magnet. So Claude now delegate task to this agent, which it would call the blog writer skills for the blog creations that use the keyword research tool and then also use the lead magnet skills to generate the pdf guidebook so the blog post is following the structure we define with the table of content, bullet points and structure that is optimized for AI search. And here it even added the link to our lead magnet resource guide.

## Section 22

So this resource guide contain 11 pages designed in a brand color tone. So the design is intentionally simple to keep the focus on the content value, But you can always tweak the skills for your needs. So you can see how powerful Claude can be to create all kinds of marketing content that you need for your campaign. Agent Routing with CLAUDE.md So using similar methods, we can build three more agents, the market researcher, creative designer, and a campaign strategist. And each of them equip with their own set of skills we created earlier. But before running the AI marketing team, an important step is to update the CLAUDE.md file to add agent routing routes.

## Section 23

So Claude knows explicitly when to dedicate to this agent and it will make your system much more reliable. All right, this is exciting time as we are gonna give our marketing Team Orchestration team a complex task and see how they can work together on its own. For example, we are launching a new Japan Cherry Blossom season campaign, and we need a full marketing package from research campaign brief social posts of a landing page and ad creatives, since this is a complex task. So you can see Claude will decide which step it needs, the agents versus using skill only. So that is because we have add the rules in the CLAUDE.md file. So not every step requires the use of agent, like research and campaign that requires synthesizing an agent can be beneficial, but for content creation that is really executional and straightforward skill should be enough.

## Section 24

So first is it's calling a research tool for market research. And it moves on to campaign brief once finished and then generating images and building the landing page. And after like 10 minutes, it got all the deliverables ready. So first we got the market research. This is perfectly done, including the target audience we should target. And then it also translate to our campaign brief with more executional details like the messaging where it proposed the tagline, "Sakura like a Local", and then the social post for the campaign with all those trending conversation it have identified. And finally, the creative. So you can see they're all tied back to the same campaign theme, and particularly I like the last one.

## Section 25

Now for the offer landing page, it is also quite impressive. So this is done using the landing page builder skill. Everything is on the brand tone, aligned with a campaign theme, the images, style, all look professional with all important sections and call to action. So even for complex tasks like this Claude can keep all the deliverables connected. Notion Task Board for Team Collaboration Now we've built our first AI marketing team. We have seen them work together on complex campaigns, but in real world, you also need to work with your real teammates too. So let me show you how to set up a shared task board on Notion, where anyone on your team can drop a task and your AI agents can pick it up and get it done.

## Section 26

So here we have a simple Kanban board that tracks all the marketing tasks for the team. So each task we have a priority, the task title and details and all pending tasks with the status of "To-Do". And once they're done, they will be moved that to the complete status. Now, the magic happens when we let the Claude agents to pick up these tasks. By the way, shout out to David, a great marketer in my network who actually gave me this idea. So on Claude we can use this prompt to ask it to scan the pending task on this Notion board and assign an agent to do it and execute them according to priority. So like this case, it will pick up the Europe campaign launch task and then according to tools to execute the research and design the carousel posts.

## Section 27

So you can see Claude updated tasks to complete status once done and include all the output file paths. And we can double check all the results. So the research is being done successfully as well as the set of carousel posts with a total seven slide that are informed by the research findings, which is also nicely done. So that means now you can set up this task board, collaborate with the team, and let the AI agents to execute it. But we can take it even further. Remote Control Team You can actually talk to your AI team from your phone. So claude code now lets you connect your mobile device to your local running session, so you can send tasks to your AI team from the Claude mobile app anywhere, even when you're away from your desk.

## Section 28

And if you’re familiar with the Dispatch function from Claude Cowork, they are essentially the same thing. So for any conversation you want to connect remotely, we have to first activate the remote control. So type the slash command remote control in the chat and you will see it now says remote control connected and with a remote control link. So this is the link you will open in your mobile phone to chat with your agents, but don't share this link to anyone since it will give the full control of your session. So once you open it, you immediately connect with your local Claude code session and now we can communication with the team remotely. So for example, I can just type check the task board and it will trigger the skills I have already set up and grab any pending task on Notion and execute it as normal.

## Section 29

So basically everything you sent through your phone is immediately sync to your local Claude code session. So for this case, it has identified the new task about building a landing page for a new campaign and get it done. But the limitations for now is you can rely on this one single connected session for any task. So if the context become full, you can type clear conversation to clear the context where you can start the chat again. And whenever you want to disconnect, just click the three dots here and click archive. And all the works are just saved locally, even if you are away. So imagine you might have some urgent tasks. You want your AI agent team to execute for you.

## Section 30

It can be useful and it really feels like a 24 7 teammate that works for you and get the work done. So try this yourself and build your AI agent team. If you find this video helpful, please give a thumbs up. I really appreciate that. I also invite you to join our growth community. We are running the AI system for marketing program where we go much deeper from context, setup, research, workflow, all the way to building a complete system. You can find the link below to join. I hope to see you there and join all the AI native marketers. And before you go, also watch this video if you want to get started with Cloud Skill first for building your marketing team.

## Section 31

I'll see you next time.

