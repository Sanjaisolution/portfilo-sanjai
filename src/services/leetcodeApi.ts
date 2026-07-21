/**
 * leetcodeApi.ts — LeetCode Data Fetching Service
 *
 * Fetches public LeetCode profile data via a Netlify serverless function proxy.
 * The serverless function forwards requests to LeetCode's GraphQL API,
 * bypassing CORS restrictions that prevent direct browser requests.
 *
 * Data refresh: Cached for 10 minutes in the browser. The serverless function
 * does not add additional caching beyond LeetCode's own response caching.
 * LeetCode's data updates are near real-time for most statistics.
 *
 * No API keys or authentication required — all data is publicly available.
 */

export const LEETCODE_USERNAME = "Sanjai_8925";
export const LEETCODE_PROFILE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;

// ---- TYPE DEFINITIONS ----

export interface LeetCodeProfile {
  username: string;
  ranking: number;
  userAvatar: string;
  realName: string;
  aboutMe: string;
  countryName: string;
}

export interface SubmissionStat {
  difficulty: string;
  count: number;
  submissions: number;
}

export interface LeetCodeSolvedStats {
  allQuestionsCount: { difficulty: string; count: number }[];
  acSubmissionNum: SubmissionStat[];
  totalSubmissionNum: SubmissionStat[];
}

export interface LeetCodeContest {
  attendedContestsCount: number;
  rating: number;
  globalRanking: number;
  totalParticipants: number;
  topPercentage: number;
}

export interface LeetCodeCalendar {
  activeYears: number[];
  streak: number;
  totalActiveDays: number;
  submissionCalendar: string; // JSON string: { "timestamp": count }
}

export interface LeetCodeRecentSubmission {
  id: string;
  title: string;
  titleSlug: string;
  timestamp: string;
}

export interface LeetCodeLanguageStat {
  languageName: string;
  problemsSolved: number;
}

export interface LeetCodeSkillTag {
  tagName: string;
  tagSlug: string;
  problemsSolved: number;
}

export interface LeetCodeSkills {
  advanced: LeetCodeSkillTag[];
  intermediate: LeetCodeSkillTag[];
  fundamental: LeetCodeSkillTag[];
}

export interface LeetCodeData {
  profile: LeetCodeProfile | null;
  solvedStats: LeetCodeSolvedStats | null;
  contest: LeetCodeContest | null;
  calendar: LeetCodeCalendar | null;
  recentSubmissions: LeetCodeRecentSubmission[];
  languages: LeetCodeLanguageStat[];
  skills: LeetCodeSkills | null;
  fetchedAt: number;
}

// ---- CACHE ----
const CACHE_KEY = "leetcode_data_cache";
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

function getCachedData(): LeetCodeData | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const data: LeetCodeData = JSON.parse(cached);
    if (Date.now() - data.fetchedAt < CACHE_DURATION) {
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

function setCachedData(data: LeetCodeData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Storage full or unavailable
  }
}

// ---- GRAPHQL QUERIES ----

const QUERIES = {
  profile: {
    query: `query userPublicProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          ranking
          userAvatar
          realName
          aboutMe
          countryName
        }
      }
    }`,
    operationName: "userPublicProfile",
  },
  solvedStats: {
    query: `query userSessionProgress($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        submitStats {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
          totalSubmissionNum {
            difficulty
            count
            submissions
          }
        }
      }
    }`,
    operationName: "userSessionProgress",
  },
  contest: {
    query: `query userContestRankingInfo($username: String!) {
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        totalParticipants
        topPercentage
      }
    }`,
    operationName: "userContestRankingInfo",
  },
  calendar: {
    query: `query userProfileCalendar($username: String!, $year: Int) {
      matchedUser(username: $username) {
        userCalendar(year: $year) {
          activeYears
          streak
          totalActiveDays
          submissionCalendar
        }
      }
    }`,
    operationName: "userProfileCalendar",
  },
  recentSubmissions: {
    query: `query recentAcSubmissions($username: String!, $limit: Int!) {
      recentAcSubmissionList(username: $username, limit: $limit) {
        id
        title
        titleSlug
        timestamp
      }
    }`,
    operationName: "recentAcSubmissions",
  },
  languages: {
    query: `query languageStats($username: String!) {
      matchedUser(username: $username) {
        languageProblemCount {
          languageName
          problemsSolved
        }
      }
    }`,
    operationName: "languageStats",
  },
  skills: {
    query: `query skillStats($username: String!) {
      matchedUser(username: $username) {
        tagProblemCounts {
          advanced {
            tagName
            tagSlug
            problemsSolved
          }
          intermediate {
            tagName
            tagSlug
            problemsSolved
          }
          fundamental {
            tagName
            tagSlug
            problemsSolved
          }
        }
      }
    }`,
    operationName: "skillStats",
  },
};

// ---- FETCHER ----

// Primary: Netlify serverless function (production)
// Fallback: alfa-leetcode-api on Render (public proxy, handles CORS)
const ALFA_API_BASE = "https://alfa-leetcode-api.onrender.com";

async function graphqlFetch(
  queryKey: keyof typeof QUERIES,
  variables: Record<string, unknown>
): Promise<unknown> {
  const { query, operationName } = QUERIES[queryKey];

  // Try Netlify function first
  try {
    const response = await fetch("/.netlify/functions/leetcode-proxy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables, operationName }),
    });

    if (response.ok) {
      const json = await response.json();
      return json.data;
    }
  } catch {
    // Netlify function unavailable (local dev, single-file build, etc.)
  }

  // Fallback: try alfa-leetcode-api
  throw new Error("Netlify function unavailable");
}

// Fetch from the alfa-leetcode-api REST endpoints as a complete fallback
async function fetchFromAlfaApi(): Promise<LeetCodeData> {
  const data: LeetCodeData = {
    profile: null,
    solvedStats: null,
    contest: null,
    calendar: null,
    recentSubmissions: [],
    languages: [],
    skills: null,
    fetchedAt: Date.now(),
  };

  const endpoints = [
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/solved`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/contest`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/calendar`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/acSubmission?limit=15`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/language`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/skill`,
    `${ALFA_API_BASE}/${LEETCODE_USERNAME}/progress`,
  ];

  const results = await Promise.allSettled(
    endpoints.map((url) => fetch(url).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    }))
  );

  // Parse profile
  if (results[0].status === "fulfilled") {
    const d = results[0].value;
    if (d?.username) {
      data.profile = {
        username: d.username,
        ranking: d.ranking || 0,
        userAvatar: d.avatar || "",
        realName: d.name || "",
        aboutMe: d.about || "",
        countryName: d.country || "",
      };
    }
  }

  // Parse solved stats
  if (results[1].status === "fulfilled") {
    const d = results[1].value;
    if (d) {
      const easySolved = d.easySolved || 0;
      const mediumSolved = d.mediumSolved || 0;
      const hardSolved = d.hardSolved || 0;
      const totalSolved = d.solvedProblem || d.totalSolved || (easySolved + mediumSolved + hardSolved);
      const totalEasy = d.totalEasy || 0;
      const totalMedium = d.totalMedium || 0;
      const totalHard = d.totalHard || 0;
      const totalQuestions = d.totalQuestions || (totalEasy + totalMedium + totalHard);

      // Compute acceptance from the profile endpoint data if available
      const acceptedSubmissions = d.acceptedSubmission || d.totalAccepted || 0;
      const totalSubmissions = d.totalSubmission || d.totalSubmissions || 0;

      data.solvedStats = {
        allQuestionsCount: [
          { difficulty: "All", count: totalQuestions },
          { difficulty: "Easy", count: totalEasy },
          { difficulty: "Medium", count: totalMedium },
          { difficulty: "Hard", count: totalHard },
        ],
        acSubmissionNum: [
          { difficulty: "All", count: totalSolved, submissions: acceptedSubmissions },
          { difficulty: "Easy", count: easySolved, submissions: 0 },
          { difficulty: "Medium", count: mediumSolved, submissions: 0 },
          { difficulty: "Hard", count: hardSolved, submissions: 0 },
        ],
        totalSubmissionNum: [
          { difficulty: "All", count: 0, submissions: totalSubmissions },
        ],
      };
    }
  }

  // Parse contest
  if (results[2].status === "fulfilled") {
    const d = results[2].value;
    if (d) {
      data.contest = {
        attendedContestsCount: d.contestAttend || 0,
        rating: d.contestRating || 0,
        globalRanking: d.contestGlobalRanking || 0,
        totalParticipants: d.totalParticipants || 0,
        topPercentage: d.contestTopPercentage || 0,
      };
    }
  }

  // Parse calendar
  if (results[3].status === "fulfilled") {
    const d = results[3].value;
    if (d) {
      data.calendar = {
        activeYears: d.activeYears || [],
        streak: d.streak || 0,
        totalActiveDays: d.totalActiveDays || 0,
        submissionCalendar: typeof d.submissionCalendar === "string" ? d.submissionCalendar : JSON.stringify(d.submissionCalendar || {}),
      };
    }
  }

  // Parse recent submissions
  if (results[4].status === "fulfilled") {
    const d = results[4].value;
    if (d?.submission) {
      data.recentSubmissions = d.submission.map((s: Record<string, string>) => ({
        id: s.id || s.title || "",
        title: s.title || "",
        titleSlug: s.titleSlug || "",
        timestamp: s.timestamp || "0",
      }));
    } else if (Array.isArray(d)) {
      data.recentSubmissions = d.map((s: Record<string, string>) => ({
        id: s.id || s.title || "",
        title: s.title || "",
        titleSlug: s.titleSlug || "",
        timestamp: s.timestamp || "0",
      }));
    }
  }

  // Parse languages
  if (results[5].status === "fulfilled") {
    const d = results[5].value;
    if (d?.matchedUser?.languageProblemCount) {
      data.languages = d.matchedUser.languageProblemCount;
    } else if (Array.isArray(d)) {
      data.languages = d;
    } else if (d?.languageStats) {
      data.languages = d.languageStats;
    }
  }

  // Parse skills
  if (results[6].status === "fulfilled") {
    const d = results[6].value;
    if (d?.data?.matchedUser?.tagProblemCounts) {
      data.skills = d.data.matchedUser.tagProblemCounts;
    } else if (d?.matchedUser?.tagProblemCounts) {
      data.skills = d.matchedUser.tagProblemCounts;
    } else if (d?.advanced || d?.intermediate || d?.fundamental) {
      data.skills = {
        advanced: d.advanced || [],
        intermediate: d.intermediate || [],
        fundamental: d.fundamental || [],
      };
    }
  }

  // Parse progress endpoint (/progress) for additional question count data
  if (results[7]?.status === "fulfilled") {
    const d = results[7].value;
    // The progress endpoint may return numAcceptedQuestions, numFailedQuestions, numUntouchedQuestions
    // Use it to compute more accurate total counts per difficulty
    if (d?.numAcceptedQuestions && data.solvedStats) {
      for (const item of d.numAcceptedQuestions) {
        const diff = item.difficulty as string;
        const count = item.count as number;
        // Find and update the solved count if the solved endpoint was missing it
        const existing = data.solvedStats.acSubmissionNum.find((s) => s.difficulty === diff);
        if (existing && existing.count === 0 && count > 0) {
          existing.count = count;
        }
      }

      // Compute total questions from accepted + failed + untouched
      if (d.numUntouchedQuestions) {
        const allDifficulties = ["Easy", "Medium", "Hard"];
        for (const diff of allDifficulties) {
          const accepted = d.numAcceptedQuestions?.find((q: { difficulty: string; count: number }) => q.difficulty === diff)?.count || 0;
          const failed = d.numFailedQuestions?.find((q: { difficulty: string; count: number }) => q.difficulty === diff)?.count || 0;
          const untouched = d.numUntouchedQuestions?.find((q: { difficulty: string; count: number }) => q.difficulty === diff)?.count || 0;
          const total = accepted + failed + untouched;
          if (total > 0) {
            const existing = data.solvedStats.allQuestionsCount.find((s) => s.difficulty === diff);
            if (existing && (existing.count === 0 || existing.count < total)) {
              existing.count = total;
            }
          }
        }
        // Recompute "All" total
        const allEntry = data.solvedStats.allQuestionsCount.find((s) => s.difficulty === "All");
        const easyT = data.solvedStats.allQuestionsCount.find((s) => s.difficulty === "Easy")?.count || 0;
        const medT = data.solvedStats.allQuestionsCount.find((s) => s.difficulty === "Medium")?.count || 0;
        const hardT = data.solvedStats.allQuestionsCount.find((s) => s.difficulty === "Hard")?.count || 0;
        const computedTotal = easyT + medT + hardT;
        if (allEntry && computedTotal > allEntry.count) {
          allEntry.count = computedTotal;
        }
      }

      // Also update the "All" solved count
      const allSolved = data.solvedStats.acSubmissionNum.find((s) => s.difficulty === "All");
      if (allSolved) {
        const eS = data.solvedStats.acSubmissionNum.find((s) => s.difficulty === "Easy")?.count || 0;
        const mS = data.solvedStats.acSubmissionNum.find((s) => s.difficulty === "Medium")?.count || 0;
        const hS = data.solvedStats.acSubmissionNum.find((s) => s.difficulty === "Hard")?.count || 0;
        const computedSolved = eS + mS + hS;
        if (computedSolved > allSolved.count) {
          allSolved.count = computedSolved;
        }
      }
    }
  }

  // Also try to pull solved data from profile (endpoint 0) if /solved failed
  if (results[0].status === "fulfilled" && !data.solvedStats) {
    const d = results[0].value;
    if (d && (d.totalSolved || d.easySolved)) {
      const easySolved = d.easySolved || 0;
      const mediumSolved = d.mediumSolved || 0;
      const hardSolved = d.hardSolved || 0;
      const totalSolved = d.totalSolved || (easySolved + mediumSolved + hardSolved);
      const totalEasy = d.totalEasy || 0;
      const totalMedium = d.totalMedium || 0;
      const totalHard = d.totalHard || 0;
      const totalQuestions = d.totalQuestions || (totalEasy + totalMedium + totalHard);
      data.solvedStats = {
        allQuestionsCount: [
          { difficulty: "All", count: totalQuestions },
          { difficulty: "Easy", count: totalEasy },
          { difficulty: "Medium", count: totalMedium },
          { difficulty: "Hard", count: totalHard },
        ],
        acSubmissionNum: [
          { difficulty: "All", count: totalSolved, submissions: 0 },
          { difficulty: "Easy", count: easySolved, submissions: 0 },
          { difficulty: "Medium", count: mediumSolved, submissions: 0 },
          { difficulty: "Hard", count: hardSolved, submissions: 0 },
        ],
        totalSubmissionNum: [
          { difficulty: "All", count: 0, submissions: 0 },
        ],
      };
    }
  }

  return data;
}

// ---- MAIN FETCH FUNCTION ----

export async function fetchLeetCodeData(): Promise<LeetCodeData> {
  // Check cache first
  const cached = getCachedData();
  if (cached) return cached;

  // Try Netlify serverless function first (production)
  try {
    const data = await fetchViaNetlifyProxy();
    if (data.profile || data.solvedStats) {
      setCachedData(data);
      return data;
    }
  } catch {
    // Netlify function unavailable — fall through to REST API
  }

  // Fallback: alfa-leetcode-api REST endpoints (works everywhere, handles CORS)
  try {
    const data = await fetchFromAlfaApi();
    setCachedData(data);
    return data;
  } catch {
    // Both methods failed
    throw new Error("Unable to fetch LeetCode data");
  }
}

async function fetchViaNetlifyProxy(): Promise<LeetCodeData> {
  const data: LeetCodeData = {
    profile: null,
    solvedStats: null,
    contest: null,
    calendar: null,
    recentSubmissions: [],
    languages: [],
    skills: null,
    fetchedAt: Date.now(),
  };

  const results = await Promise.allSettled([
    graphqlFetch("profile", { username: LEETCODE_USERNAME }),
    graphqlFetch("solvedStats", { username: LEETCODE_USERNAME }),
    graphqlFetch("contest", { username: LEETCODE_USERNAME }),
    graphqlFetch("calendar", { username: LEETCODE_USERNAME, year: new Date().getFullYear() }),
    graphqlFetch("recentSubmissions", { username: LEETCODE_USERNAME, limit: 15 }),
    graphqlFetch("languages", { username: LEETCODE_USERNAME }),
    graphqlFetch("skills", { username: LEETCODE_USERNAME }),
  ]);

  // Parse profile
  if (results[0].status === "fulfilled") {
    const d = results[0].value as { matchedUser?: { username: string; profile: Omit<LeetCodeProfile, 'username'> } };
    if (d?.matchedUser) {
      data.profile = {
        username: d.matchedUser.username,
        ranking: d.matchedUser.profile.ranking,
        userAvatar: d.matchedUser.profile.userAvatar,
        realName: d.matchedUser.profile.realName,
        aboutMe: d.matchedUser.profile.aboutMe,
        countryName: d.matchedUser.profile.countryName,
      };
    }
  }

  // Parse solved stats
  if (results[1].status === "fulfilled") {
    const d = results[1].value as {
      allQuestionsCount?: { difficulty: string; count: number }[];
      matchedUser?: { submitStats: { acSubmissionNum: SubmissionStat[]; totalSubmissionNum: SubmissionStat[] } };
    };
    if (d?.matchedUser?.submitStats) {
      data.solvedStats = {
        allQuestionsCount: d.allQuestionsCount || [],
        acSubmissionNum: d.matchedUser.submitStats.acSubmissionNum,
        totalSubmissionNum: d.matchedUser.submitStats.totalSubmissionNum,
      };
    }
  }

  // Parse contest
  if (results[2].status === "fulfilled") {
    const d = results[2].value as { userContestRanking?: LeetCodeContest };
    if (d?.userContestRanking) {
      data.contest = d.userContestRanking;
    }
  }

  // Parse calendar
  if (results[3].status === "fulfilled") {
    const d = results[3].value as { matchedUser?: { userCalendar: LeetCodeCalendar } };
    if (d?.matchedUser?.userCalendar) {
      data.calendar = d.matchedUser.userCalendar;
    }
  }

  // Parse recent submissions
  if (results[4].status === "fulfilled") {
    const d = results[4].value as { recentAcSubmissionList?: LeetCodeRecentSubmission[] };
    if (d?.recentAcSubmissionList) {
      data.recentSubmissions = d.recentAcSubmissionList;
    }
  }

  // Parse languages
  if (results[5].status === "fulfilled") {
    const d = results[5].value as { matchedUser?: { languageProblemCount: LeetCodeLanguageStat[] } };
    if (d?.matchedUser?.languageProblemCount) {
      data.languages = d.matchedUser.languageProblemCount;
    }
  }

  // Parse skills
  if (results[6].status === "fulfilled") {
    const d = results[6].value as { matchedUser?: { tagProblemCounts: LeetCodeSkills } };
    if (d?.matchedUser?.tagProblemCounts) {
      data.skills = d.matchedUser.tagProblemCounts;
    }
  }

  return data;
}
