import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice, formatShortDate } from '@/lib/format';
import type { PricePoint } from '@/types/models';

type Props = {
  points: PricePoint[];
  height?: number;
};

const PAD_Y = 8;
const DOT = 4;

/**
 * Themed price line with a soft area fill. Dashed lines mark the period's
 * high and low (labeled on the right); start and end dates sit underneath.
 * Green when the price fell or held over the period, red when it rose.
 */
export function LineChart({ points, height = 180 }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  if (points.length < 2) {
    return (
      <View style={[styles.empty, { height }]}>
        <ThemedText type="small" themeColor="textSecondary">
          Not enough price history yet.
        </ThemedText>
      </View>
    );
  }

  const prices = points.map((p) => p.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const first = prices[0];
  const last = prices[prices.length - 1];
  const color = last > first ? theme.priceUp : theme.priceDown;
  const isFlat = high === low;

  // Leave room for the end dot on the right edge.
  const plotW = Math.max(0, width - DOT);
  const plotH = height - PAD_Y * 2;
  const x = (i: number) => (i / (points.length - 1)) * plotW;
  const y = (price: number) =>
    isFlat ? PAD_Y + plotH / 2 : PAD_Y + (1 - (price - low) / (high - low)) * plotH;

  const line = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.price).toFixed(1)}`)
    .join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${height} L0,${height} Z`;

  const a11y = `Price chart from ${formatShortDate(points[0].date)} to ${formatShortDate(
    points[points.length - 1].date,
  )}. Low ${formatPrice(low)}, high ${formatPrice(high)}, now ${formatPrice(last)}.`;

  return (
    <View accessible accessibilityLabel={a11y} style={styles.container}>
      <View style={styles.plotRow}>
        <View style={styles.plot} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
          {width > 0 ? (
            <Svg width={width} height={height}>
              <Line
                x1={0}
                x2={width}
                y1={y(high)}
                y2={y(high)}
                stroke={theme.border}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              {!isFlat ? (
                <Line
                  x1={0}
                  x2={width}
                  y1={y(low)}
                  y2={y(low)}
                  stroke={theme.border}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              ) : null}
              <Path d={area} fill={color} fillOpacity={0.12} />
              <Path
                d={line}
                fill="none"
                stroke={color}
                strokeWidth={2.5}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <Circle cx={x(points.length - 1)} cy={y(last)} r={DOT} fill={color} />
            </Svg>
          ) : (
            <View style={{ height }} />
          )}
          <View style={styles.xLabels}>
            <ThemedText type="caption" themeColor="textSecondary">
              {formatShortDate(points[0].date)}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {formatShortDate(points[points.length - 1].date)}
            </ThemedText>
          </View>
        </View>
        <View style={[styles.yLabels, isFlat && styles.yLabelsFlat, { height }]}>
          <ThemedText type="caption" themeColor="textSecondary">
            {formatPrice(high)}
          </ThemedText>
          {!isFlat ? (
            <ThemedText type="caption" themeColor="textSecondary">
              {formatPrice(low)}
            </ThemedText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  plotRow: { flexDirection: 'row', gap: Spacing.two },
  plot: { flex: 1, gap: Spacing.one },
  yLabels: { justifyContent: 'space-between', paddingVertical: PAD_Y - 6 },
  yLabelsFlat: { justifyContent: 'center' },
  xLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  empty: { alignItems: 'center', justifyContent: 'center' },
});
