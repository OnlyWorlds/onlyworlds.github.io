/**
 * ask.mjs: fetch, asked again when the server did not answer. GitHub's file server answers 503 for single
 * files, another one each time, from some of the machines the workflows run on, so a check that reads many
 * files needs every one of them asked again, not the whole check once more.
 *
 * ask(url, options): up to four tries, 1, 3 and 6 seconds apart (ASK_WAIT multiplies them, 0 in a test), on
 * a 5xx or no answer at all. The last answer or error is the caller's, who still says that it could not look.
 */
export async function ask(url, options = {}) {
  const wait = Number(process.env.ASK_WAIT ?? 1) * 1000;
  for (const pause of [1, 3, 6, null]) {
    let answer, error;
    try { answer = await fetch(url, { ...options, signal: AbortSignal.timeout(20000) }); } catch (e) { error = e; }
    if (answer && answer.status < 500) return answer;
    if (pause === null) { if (error) throw error; return answer; }
    await answer?.body?.cancel();
    await new Promise((ok) => setTimeout(ok, pause * wait));
  }
}
