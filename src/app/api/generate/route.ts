import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { teamMembers, meetingType, meetingFrequency, timezone } = await req.json();
    if (!teamMembers?.trim()) {
      return NextResponse.json({ error: "Team member list is required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are an expert in team scheduling, calendar optimization, and distributed workforce management. Generate optimal meeting schedules considering timezones, working hours, and team dynamics.` },
        {
          role: "user",
          content: `Generate an optimal team meeting schedule based on:

**Team Members & Timezones:** ${teamMembers}
**Meeting Type:** ${meetingType || "Weekly team sync"}
**Meeting Frequency:** ${meetingFrequency || "Weekly"}
**Team Timezone Focus:** ${timezone || "Try to find a time that works for all"}

Generate a comprehensive scheduling report including:

## Team Availability Analysis
List each team member with:
- Timezone (UTC offset)
- Core working hours
- Preferred meeting windows
- Conflict indicators

## Optimal Meeting Times
Rank the top 3 time slots that maximize attendance and minimize disruption, with UTC times for each.

## Weekly Availability Heatmap (ASCII)
Create a text-based heatmap showing availability across the week.
H = High availability | M = Medium | L = Low | X = Not available

## Meeting Schedule Recommendation
- Recommended day(s)
- Recommended time (in each team member's local time)
- Meeting duration
- Recurrence pattern

## Conflict Analysis
- Timezones with most overlap
- Team members who will consistently need to join outside working hours
- Suggested accommodations

## Calendar Block Recommendations
What recurring calendar blocks should be created (e.g., "Core overlap hours: Tue/Thu 9-11am PT")?

## Timezone Converter Table
For the recommended time, show what time it is for each team member.

Format everything clearly with ### headers and ASCII tables.`,
        },
      ],
      max_tokens: 1300,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
