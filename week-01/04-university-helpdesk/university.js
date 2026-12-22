import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fictional starter data from the assignment.
export const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

const TOPICS = universityInformation.map((i) => i.topic);

// Plain JavaScript lookup: case/space-insensitive exact topic match.
export function getUniversityInformation(topic) {
  const wanted = topic.trim().toLowerCase();
  const match = universityInformation.find((i) => i.topic === wanted);
  return match
    ? { found: true, topic: match.topic, information: match.information }
    : { found: false, topic: wanted, message: `No university information for "${wanted}". Available topics: ${TOPICS.join(", ")}.` };
}

export const universityTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`  [tool executed] get_university_information topic="${topic}" -> ${result.found ? "found" : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description: `Look up official university policy for ONE topic. Known topics: ${TOPICS.join(", ")}. Call once per topic when a question covers several topics.`,
    schema: z.object({
      topic: z.string().min(1).describe(`One topic keyword, e.g. ${TOPICS.join(", ")}`),
    }),
  },
);
