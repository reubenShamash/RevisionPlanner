import React, { useContext } from 'react';
import { Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText } from 'react-native-svg';
import { ThemeContext } from '../store/ThemeContext';
import { daysBetween } from '../utils/scheduler';

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRAPH_HEIGHT = 120;
const PAD_LEFT = 36;
const PAD_RIGHT = 12;
const PAD_TOP = 10;
const PAD_BOTTOM = 24;

function buildPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

interface Props {
  exam: { color: string; totalHours: number; examDate: string; sessions: { date: string; hoursLogged: number }[] };
  today: string;
  /** Total SVG width. Defaults to SCREEN_WIDTH - 64. */
  width?: number;
}

export default function ProgressGraph({ exam, today, width }: Props) {
  const { theme } = useContext(ThemeContext);
  const graphWidth = width ?? SCREEN_WIDTH - 64;
  const plotW = graphWidth - PAD_LEFT - PAD_RIGHT;
  const plotH = GRAPH_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const startDate = exam.sessions.length > 0
    ? exam.sessions.reduce((a, b) => (a.date < b.date ? a : b)).date
    : today;

  const totalDays = Math.max(1, daysBetween(startDate, exam.examDate));
  const daysFromStart = Math.max(0, daysBetween(startDate, today));

  const sortedSessions = [...exam.sessions].sort((a, b) => a.date.localeCompare(b.date));
  let cumulative = 0;
  const actualPoints: { x: number; y: number }[] = [{ x: PAD_LEFT, y: PAD_TOP + plotH }];

  for (const session of sortedSessions) {
    const d = daysBetween(startDate, session.date);
    if (d < 0) continue;
    cumulative += session.hoursLogged;
    const xRatio = Math.min(1, d / totalDays);
    const yRatio = Math.min(1, cumulative / exam.totalHours);
    actualPoints.push({
      x: PAD_LEFT + xRatio * plotW,
      y: PAD_TOP + plotH - yRatio * plotH,
    });
  }

  const todayRatio = Math.min(1, daysFromStart / totalDays);
  const todayX = PAD_LEFT + todayRatio * plotW;
  if (actualPoints[actualPoints.length - 1].x < todayX) {
    const lastY = actualPoints[actualPoints.length - 1].y;
    actualPoints.push({ x: todayX, y: lastY });
  }

  const idealPoints = [
    { x: PAD_LEFT, y: PAD_TOP + plotH },
    { x: PAD_LEFT + plotW, y: PAD_TOP },
  ];

  const lastActualPoint = actualPoints[actualPoints.length - 1];

  const labelCount = 3;
  const xLabels: { x: number; label: string }[] = [];
  for (let i = 0; i <= labelCount; i++) {
    const ratio = i / labelCount;
    const daysOffset = Math.round(ratio * totalDays);
    const labelDate = new Date(startDate);
    labelDate.setDate(labelDate.getDate() + daysOffset);
    xLabels.push({
      x: PAD_LEFT + ratio * plotW,
      label: `${labelDate.getDate()}/${labelDate.getMonth() + 1}`,
    });
  }

  return (
    <Svg width={graphWidth} height={GRAPH_HEIGHT}>
      <Line x1={PAD_LEFT} y1={PAD_TOP} x2={PAD_LEFT} y2={PAD_TOP + plotH} stroke={theme.border} strokeWidth={1} />
      <Line x1={PAD_LEFT} y1={PAD_TOP + plotH} x2={PAD_LEFT + plotW} y2={PAD_TOP + plotH} stroke={theme.border} strokeWidth={1} />

      {[0, 50, 100].map((pct) => (
        <SvgText
          key={pct}
          x={PAD_LEFT - 4}
          y={PAD_TOP + plotH - (pct / 100) * plotH + 4}
          fill={theme.muted}
          fontSize={9}
          textAnchor="end"
        >
          {pct}%
        </SvgText>
      ))}

      {xLabels.map((l, i) => (
        <SvgText key={i} x={l.x} y={PAD_TOP + plotH + 14} fill={theme.muted} fontSize={9} textAnchor="middle">
          {l.label}
        </SvgText>
      ))}

      <Path d={buildPath(idealPoints)} stroke={exam.color} strokeWidth={1.5} strokeDasharray="4 3" fill="none" opacity={0.5} />
      <Path d={buildPath(actualPoints)} stroke={exam.color} strokeWidth={2.5} fill="none" />
      <Circle cx={lastActualPoint.x} cy={lastActualPoint.y} r={4} fill={exam.color} />
      <Line x1={todayX} y1={PAD_TOP} x2={todayX} y2={PAD_TOP + plotH} stroke="#6366F1" strokeWidth={1} strokeDasharray="3 3" />
    </Svg>
  );
}
