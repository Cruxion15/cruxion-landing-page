export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export interface Task { name: string; min: number }
const TASKS: Task[] = [{ name: "Two Sum", min: 20 }, { name: "Recall loops", min: 5 }, { name: "Wire an LED", min: 15 }, { name: "Valid Parentheses", min: 25 }, { name: "Fix a slip", min: 10 }], USUAL = [0, 1, 3, 4, 5];
/** Five tasks on their usual days. A day off pushes work to the nearest free day after it; what does not fit waits for next week. */
export function layWeek(off: number[]) {
  const plan: (Task | null)[] = Array(7).fill(null); let left = 0, from = 0;
  TASKS.forEach((t, i) => { let d = Math.max(USUAL[i], from); while (d < 7 && off.includes(d)) d++; if (d > 6) left++; else { plan[d] = t; from = d + 1; } });
  return { plan, left };
}
