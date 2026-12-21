import React from 'react';

import Animated, { runOnJS } from 'react-native-reanimated';
import type {
  GestureStateChangeEvent,
  LongPressGestureHandlerEventPayload,
} from 'react-native-gesture-handler';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { LineChartDimensionsContext } from './Chart';
import { StyleSheet } from 'react-native';
import { useLineChart } from './useLineChart';
import { getClosestPoint, getPointX } from './utils/getClosestPoint';
import { useEffect } from 'react';

export type LineChartCursorProps = {
  children: React.ReactNode;
  type: 'line' | 'crosshair';
  // Does not work on web due to how the Cursor operates on web
  snapToPoint?: boolean;
  at?: number;
  shouldCancelWhenOutside?: boolean;
  minDurationMs?: number;
  onActivated?: () => void;
  onEnded?: () => void;
  orientation?: 'horizontal' | 'vertical';
  persistOnEnd?: boolean;
};

export const CursorContext = React.createContext({ type: '' });

LineChartCursor.displayName = 'LineChartCursor';

export function LineChartCursor({
  children,
  snapToPoint,
  type,
  at,
  shouldCancelWhenOutside = false,
  persistOnEnd = false,
  minDurationMs = 0,
  onActivated,
  onEnded,
}: LineChartCursorProps) {
  const { pathWidth: width, parsedPath } = React.useContext(
    LineChartDimensionsContext
  );
  const { currentX, currentIndex, isActive, data, xDomain } = useLineChart();
  const xValues = React.useMemo(
    () => (data ?? []).map(({ timestamp }, i) => (xDomain ? timestamp : i)),
    [data, xDomain]
  );

  useEffect(() => {
    if (at !== undefined && parsedPath && xValues.length > 0) {
      const index = Math.min(Math.max(Math.round(at), 0), xValues.length - 1);
      currentIndex.value = index;
      currentX.value = getPointX(xValues, index, width, xDomain);
      isActive.value = true;
    }
  }, [
    at,
    currentIndex,
    currentX,
    isActive,
    parsedPath,
    width,
    xDomain,
    xValues,
  ]);

  const updatePosition = (xPosition: number) => {
    'worklet';
    if (parsedPath && xValues.length > 0) {
      const { index, x } = getClosestPoint(xValues, xPosition, width, xDomain);
      currentIndex.value = index;
      currentX.value = snapToPoint ? x : xPosition;
    }
  };

  const longPressGesture = Gesture.LongPress()
    .minDuration(minDurationMs ?? 0)
    .maxDistance(999999)
    .shouldCancelWhenOutside(shouldCancelWhenOutside)
    .onStart(
      (event: GestureStateChangeEvent<LongPressGestureHandlerEventPayload>) => {
        'worklet';
        if (parsedPath) {
          const xPosition = Math.max(0, event.x <= width ? event.x : width);
          isActive.value = true;
          updatePosition(xPosition);

          if (onActivated) {
            runOnJS(onActivated)();
          }
        }
      }
    )
    .onTouchesMove((event) => {
      'worklet';
      if (
        parsedPath &&
        isActive.value &&
        event.allTouches.length > 0 &&
        event.allTouches[0]
      ) {
        const touchX = event.allTouches[0].x;
        const xPosition = Math.max(0, touchX <= width ? touchX : width);
        updatePosition(xPosition);
      }
    })
    .onEnd(() => {
      'worklet';

      if (!persistOnEnd) {
        isActive.value = false;
        currentIndex.value = -1;
      }

      if (onEnded) {
        runOnJS(onEnded)();
      }
    });

  return (
    <CursorContext.Provider value={{ type }}>
      <GestureDetector gesture={longPressGesture}>
        <Animated.View style={StyleSheet.absoluteFill}>
          {children}
        </Animated.View>
      </GestureDetector>
    </CursorContext.Provider>
  );
}
