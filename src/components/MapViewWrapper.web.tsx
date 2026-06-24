// Web stub — react-native-maps does not support web.
// Provides no-op components that render nothing so the map screen
// degrades gracefully instead of crashing.

import React from "react";
import { StyleSheet, Text, View } from "react-native";

function MapViewStub(props: any) {
  return (
    <View style={[styles.container, props.style]}>
      <Text style={styles.text}>Map is unavailable on web</Text>
      {props.children}
    </View>
  );
}

// Allow ref forwarding (MapView is often used with useRef)
const MapView = React.forwardRef((props: any, ref: any) => (
  <MapViewStub {...props} ref={ref} />
));
MapView.displayName = "MapView";

export default MapView;

// Stub components for Circle, Marker, etc.
const Noop = (_props: any) => null;
export const Circle = Noop;
export const Marker = Noop;
export const Polygon = Noop;
export const Polyline = Noop;
export const Callout = Noop;
export const Overlay = Noop;
export const Heatmap = Noop;
export const Geojson = Noop;
export const PROVIDER_DEFAULT = null;
export const PROVIDER_GOOGLE = "google";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0D1B0E",
  },
  text: {
    color: "#6FAE75",
    fontSize: 16,
  },
});
