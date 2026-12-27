/** Cumulative stars by day from GitHub's weekly buckets (`week` is the Unix time of that week's Sunday). */
export function starHistoryFromWeeks(weeks) {
  const history = {};
  let count = 0;
  for (const { week, days } of [...weeks].sort((a, b) => a.week - b.week)) {
    days.forEach((stars, day) => {
      if (!stars) return;
      count += stars;
      history[new Date((week + day * 86_400) * 1000).toISOString().slice(0, 10)] = count;
    });
  }
  return history;
}
