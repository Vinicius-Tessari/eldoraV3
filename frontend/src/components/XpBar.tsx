import { StatusBar } from "./StatusBar";

export function XpBar({ current, next }: { current: number; next: number }) {
  return <StatusBar label="Experiência" current={current} max={next} variant="xp" />;
}
