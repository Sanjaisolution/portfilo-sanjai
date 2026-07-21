/**
 * Netlify Serverless Function: LeetCode GraphQL Proxy
 *
 * This function proxies GraphQL requests to LeetCode's API,
 * bypassing CORS restrictions that prevent direct browser requests.
 *
 * - No authentication or API keys required
 * - All data fetched is publicly available on LeetCode profiles
 * - Rate limited by LeetCode's own server-side limits
 * - No secrets or environment variables needed
 */

export default async function handler(request: Request): Promise<Response> {
  // Only allow POST
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await request.json();
    const { query, variables, operationName } = body;

    if (!query) {
      return new Response(JSON.stringify({ error: "Missing query" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const leetcodeResponse = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Referer": "https://leetcode.com",
        "Origin": "https://leetcode.com",
      },
      body: JSON.stringify({ query, variables, operationName }),
    });

    if (!leetcodeResponse.ok) {
      return new Response(
        JSON.stringify({ error: `LeetCode API returned ${leetcodeResponse.status}` }),
        {
          status: leetcodeResponse.status,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const data = await leetcodeResponse.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300", // Cache for 5 minutes at CDN level
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export const config = {
  path: "/.netlify/functions/leetcode-proxy",
};
